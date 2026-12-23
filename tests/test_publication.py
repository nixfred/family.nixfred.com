import importlib.util
from pathlib import Path
import unittest
from unittest.mock import Mock, call, patch
import os
import sys
import json

ROOT = Path(__file__).resolve().parents[1]


def script(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / (name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


connect = script("connect-family")
forge = script("sync-forgejo")
live = script("verify-live")
HEAD = "a" * 40
HOST = "https://private.example"
MIRROR = {"full_name": connect.REPO, "private": True, "mirror": True,
          "mirror_interval": "10m0s", "original_url": connect.SOURCE}


class ForgejoTests(unittest.TestCase):
    def run_sync(self, responses):
        with (patch.object(forge, "api", side_effect=responses) as api,
              patch.object(forge, "git", side_effect=[HEAD, HEAD, HEAD]),
              patch.dict(os.environ, FORGEJO_URL=HOST, FORGEJO_TOKEN="test"),
              patch.object(sys, "argv", ["sync", "--create", "--require-mirror"])):
            forge.sync()
            return api.call_args_list

    def test_create_and_read_back(self):
        calls = self.run_sync([{"login": "nixfred"}, None, MIRROR, {}, {"commit": {"id": HEAD}}])
        self.assertEqual(calls[2], call(HOST, "test", "/repos/migrate", {
            "clone_addr": connect.SOURCE, "repo_owner": "nixfred", "repo_name": connect.DOMAIN,
            "service": "git", "private": True, "mirror": True, "mirror_interval": "10m"}))
        self.assertEqual(calls[3].args[2], forge.RESOURCE + "/mirror-sync")
        self.assertEqual(calls[4].args[2], forge.RESOURCE + "/branches/main")

    def test_existing_mirror_and_no_destructive_conversion(self):
        calls = self.run_sync([{"login": "nixfred"}, MIRROR, {}, {"commit": {"id": HEAD}}])
        self.assertEqual(len(calls), 4)
        for changed in ({"mirror": False}, {"private": False}, {"original_url": "https://example.org"},
                        {"full_name": "wrong/repo"}):
            with self.subTest(changed=changed), self.assertRaises(SystemExit):
                self.run_sync([{"login": "nixfred"}, {**MIRROR, **changed}])

    def test_enable_paused_pulls_and_read_back(self):
        with patch.object(forge, "api", side_effect=[{}, MIRROR]) as api:
            forge.check_mirror(HOST, "test", {**MIRROR, "mirror_interval": "0s"})
            self.assertEqual(api.call_args_list[0].args[-1], {"mirror_interval": "10m"})

    def test_divergent_main_does_not_pass(self):
        with patch.object(forge.time, "sleep"), self.assertRaisesRegex(SystemExit, "expected commit"):
            self.run_sync([{"login": "nixfred"}, MIRROR, {}] + [{"commit": {"id": "old"}}] * 45)


class CloudflareTests(unittest.TestCase):
    def test_wrong_project_is_rejected_before_secrets_are_set(self):
        with (patch.object(connect, "command", return_value="") as cli,
              patch.object(connect.request, "build_opener") as opener,
              patch.object(connect, "ask", side_effect=["0" * 32, "test"])):
            opener.return_value.open.return_value.__enter__.return_value.read.return_value = json.dumps({
                "success": True, "result": {"name": connect.PROJECT, "production_branch": "main",
                                             "domains": ["other.example"]}})
            with self.assertRaisesRegex(RuntimeError, "domain"):
                connect.cloudflare(HEAD, False)
            self.assertEqual(cli.call_count, 1)

    def test_only_missing_secret_over_stdin(self):
        with (patch.object(connect, "command", side_effect=[connect.ACCOUNT, ""]) as cli,
              patch.object(connect, "validate_project") as validate,
              patch.object(connect, "ask", side_effect=["0" * 32, "test-token"]),
              patch.object(connect, "deploy") as deploy):
            connect.cloudflare(HEAD, False)
            validate.assert_called_once_with("0" * 32, "test-token")
            self.assertEqual(cli.call_args_list[1], call("gh", "secret", "set", connect.TOKEN,
                                                         "--repo", connect.REPO, stdin="test-token"))
            deploy.assert_called_once_with(HEAD)

    def test_dispatch_follows_new_run_only(self):
        with (patch.object(connect, "command", side_effect=["[42]", "", "[43,42]", ""]) as cli,
              patch.object(connect, "checked_main", return_value=HEAD)):
            connect.deploy(HEAD)
            self.assertIn("head_sha=" + HEAD, cli.call_args_list[0].args[2])
            self.assertEqual(cli.call_args_list[-1],
                             call("gh", "run", "watch", "43", "--repo", connect.REPO, "--exit-status"))

    def test_main_changed(self):
        with (patch.object(connect, "command", return_value="[]") as cli,
              patch.object(connect, "checked_main", return_value="changed"),
              self.assertRaisesRegex(RuntimeError, "Main changed")):
            connect.deploy(HEAD)
        self.assertEqual(cli.call_count, 1)


class PublicationTests(unittest.TestCase):
    def test_files_are_compared_at_the_actual_public_urls(self):
        files = live.release_files(ROOT / "dist")
        self.assertEqual(len(files), 12)
        for path in ("", "versions", "ella", "favicon.ico", "og-share.png"):
            self.assertIn(live.SITE + path, files)
        self.assertTrue(any(url.startswith(live.SITE + "app.js?v=") for url in files))
        with patch.object(live.subprocess, "run") as curl:
            for response, expected in [(b"correct200", True), (b"stale200", False), (b"correct302", False)]:
                curl.return_value = Mock(stdout=response, returncode=0)
                self.assertEqual(live.matches((live.SITE, b"correct")), expected)
