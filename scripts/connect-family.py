#!/usr/bin/env python3
"""One-time setup on the owner's trusted machine. Never put credentials on the command line."""
import argparse
import getpass
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib import error, request

REPO = "nixfred/family.nixfred.com"
SOURCE = f"https://github.com/{REPO}.git"
PROJECT = "family-nixfred"
DOMAIN = "family.nixfred.com"
ROOT = Path(__file__).resolve().parents[1]
ACCOUNT = "CLOUDFLARE_ACCOUNT_ID"
TOKEN = "CLOUDFLARE_API_TOKEN"


def command(*args, stdin=None, settings=None):
    # Limit which tools inherit which service credentials.
    env = os.environ.copy()
    for name in (TOKEN, ACCOUNT, "FORGEJO_TOKEN", "FORGEJO_URL", "GH_DEBUG"):
        env.pop(name, None)
    if args[0] != "gh":
        for name in ("GH_TOKEN", "GITHUB_TOKEN", "GH_ENTERPRISE_TOKEN", "GITHUB_ENTERPRISE_TOKEN"):
            env.pop(name, None)
    env.update(GH_HOST="github.com", GH_PROMPT_DISABLED="1", GIT_TERMINAL_PROMPT="0")
    env.update(settings or {})
    return subprocess.run(args, input=stdin, text=True, check=True, cwd=ROOT, env=env,
                          stdout=subprocess.PIPE).stdout.strip()


def ask(name, prompt, hidden=True):
    value = os.getenv(name, "").strip()
    if not value and sys.stdin.isatty():
        value = (getpass.getpass if hidden else input)(prompt + ": ").strip()
    if not value:
        raise RuntimeError(f"{name} is required on this machine.")
    return value


def checked_main():
    head = command("git", "rev-parse", "HEAD")
    remote = command("git", "ls-remote", SOURCE, "refs/heads/main").split()
    if not remote or head != remote[0]:
        raise RuntimeError("This checkout must be at the current standalone GitHub main commit.")
    if command("git", "status", "--porcelain", "--untracked-files=no"):
        raise RuntimeError("Use a clean checkout to configure the family site.")
    return head


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def validate_project(account, token):
    if not re.fullmatch("[a-fA-F0-9]{32}", account):
        raise RuntimeError("Use the 32-character Cloudflare account ID.")
    url = f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects/{PROJECT}"
    req = request.Request(url, headers={"Authorization": "Bearer " + token})
    try:
        with request.build_opener(NoRedirect).open(req, timeout=25) as reply:
            result = json.load(reply)
    except error.HTTPError as exc:
        raise RuntimeError(f"Cloudflare project check failed with HTTP {exc.code}. Check the account and Pages token.") from None
    project = result.get("result") or {}
    if not (result.get("success") and project.get("name") == PROJECT
            and project.get("production_branch") == "main" and DOMAIN in (project.get("domains") or [])):
        raise RuntimeError("The Pages project, production branch or family domain did not match. No secrets changed.")


def deploy(head):
    # Only accept a new workflow_dispatch on this commit. An old green run is not proof.
    def runs():
        return json.loads(command("gh", "api", f"repos/{REPO}/actions/workflows/deploy.yml/runs"
                                  f"?event=workflow_dispatch&branch=main&head_sha={head}&per_page=20",
                                  "--jq", "[.workflow_runs[].id]"))

    before = set(runs())
    if checked_main() != head:
        raise RuntimeError("Main changed during setup. Update this checkout before publishing.")
    command("gh", "workflow", "run", "deploy.yml", "--repo", REPO, "--ref", "main")
    for _ in range(30):
        fresh = [run for run in runs() if run not in before]
        if fresh:
            print(f"Checking https://github.com/{REPO}/actions/runs/{fresh[0]}", flush=True)
            command("gh", "run", "watch", str(fresh[0]), "--repo", REPO, "--exit-status")
            if checked_main() != head:
                raise RuntimeError("Main changed while publishing. Check the newest run.")
            print(f"Cloudflare and public file checks passed for {head}.")
            return
        time.sleep(2)
    raise RuntimeError("Could not confirm the new workflow run. Check the Actions tab.")


def cloudflare(head, replace):
    names = set(command("gh", "api", f"repos/{REPO}/actions/secrets?per_page=100", "--paginate",
                        "--jq", ".secrets[].name").splitlines())
    missing = {ACCOUNT, TOKEN} - names
    if missing or replace:
        account = ask(ACCOUNT, "Cloudflare account ID", hidden=False)
        token = ask(TOKEN, "Cloudflare API token with Pages Edit on the family account")
        validate_project(account, token)
        for name, value in ((ACCOUNT, account), (TOKEN, token)):
            if replace or name in missing:
                command("gh", "secret", "set", name, "--repo", REPO, stdin=value)
    deploy(head)


def forgejo():
    url = ask("FORGEJO_URL", "Private Forgejo HTTPS origin, without a repository path", hidden=False)
    token = ask("FORGEJO_TOKEN", "Private Forgejo token")
    print(command(sys.executable, "scripts/sync-forgejo.py", "--create", "--require-mirror",
                  settings={"FORGEJO_URL": url, "FORGEJO_TOKEN": token}))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--cloudflare", action="store_true", help="Configure and verify only Cloudflare")
    group.add_argument("--forgejo", action="store_true", help="Create/check only the private pull mirror")
    parser.add_argument("--replace-cloudflare", action="store_true", help="Replace the existing pair after validation")
    args = parser.parse_args()
    if args.replace_cloudflare and args.forgejo:
        parser.error("Choose a Cloudflare operation to replace credentials.")
    head = checked_main()
    print(f"Connecting {REPO} at {head}", flush=True)
    failed = []
    for name, enabled, setup in [
        ("Forgejo", not args.cloudflare, forgejo),
        ("Cloudflare", not args.forgejo, lambda: cloudflare(head, args.replace_cloudflare)),
    ]:
        if enabled:
            try:
                setup()
            except (OSError, RuntimeError, ValueError, subprocess.CalledProcessError) as exc:
                print(f"{name} setup failed: {exc}", file=sys.stderr)
                failed.append(name)
    if failed:
        sys.exit("Still unverified: " + ", ".join(failed))
    if checked_main() != head:
        sys.exit("A newer commit arrived. Verify the current main branch.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, RuntimeError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
