"""Sync the published GitHub main branch to the family's private Forgejo copy."""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

OWNER = "nixfred"
REPO = "family.nixfred.com"
SOURCE = f"https://github.com/{OWNER}/{REPO}.git"
RESOURCE = f"/repos/{OWNER}/{REPO}"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def api(base, token, endpoint, data=None, missing_ok=False):
    request = urllib.request.Request(
        base + "/api/v1" + endpoint,
        data=None if data is None else json.dumps(data).encode(),
        method="PATCH" if endpoint == RESOURCE and data is not None else None,
        headers={"Authorization": "token " + token, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.build_opener(NoRedirect).open(request, timeout=25) as response:
            body = response.read()
            return json.loads(body or b"{}") if response.headers.get_content_type() == "application/json" else {}
    except urllib.error.HTTPError as error:
        if error.code == 404 and missing_ok:
            return None
        sys.exit(f"Forgejo returned HTTP {error.code} for {endpoint}")
    except urllib.error.URLError as error:
        sys.exit(f"Forgejo unavailable: {error.reason}")


def git(*args):
    env = os.environ.copy()
    env.pop("FORGEJO_TOKEN", None)
    return subprocess.check_output(["git", *args], text=True, env=env).strip()


def check_mirror(host, token, repo):
    if repo.get("full_name") != OWNER + "/" + REPO or repo.get("private") is not True:
        sys.exit("Unexpected repository or visibility. No sync attempted.")
    if not repo.get("mirror"):
        return False
    if (repo.get("original_url") or "").removesuffix(".git") != SOURCE.removesuffix(".git"):
        sys.exit("Verify the existing mirror source before syncing.")
    interval = repo.get("mirror_interval") or ""
    if not re.search("[1-9]", interval):
        # A zero interval disables scheduled pulls. Leave an active interval alone.
        api(host, token, RESOURCE, {"mirror_interval": "10m"})
        interval = api(host, token, RESOURCE).get("mirror_interval") or ""
        if not re.search("[1-9]", interval):
            sys.exit("Forgejo did not confirm that scheduled pulls are enabled.")
    print("Forgejo private pull mirror interval: " + interval)
    return True


def sync():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--create", action="store_true", help="Create a private pull mirror if absent")
    parser.add_argument("--require-mirror", action="store_true", help="Never push to a non-mirror repository")
    args = parser.parse_args()
    host = os.environ.get("FORGEJO_URL", "").rstrip("/")
    token = os.environ.get("FORGEJO_TOKEN")
    url = urllib.parse.urlsplit(host)
    if not token or url.scheme != "https" or not url.hostname or url.username is not None or url.path or url.query or url.fragment:
        sys.exit("Configure FORGEJO_URL (HTTPS origin) and FORGEJO_TOKEN on a trusted, connected machine.")
    sha = git("rev-parse", "HEAD")
    if git("ls-remote", SOURCE, "refs/heads/main").split()[0] != sha:
        sys.exit("Publish or fetch GitHub main first. It must match HEAD.")
    if api(host, token, "/user")["login"].lower() != OWNER:
        sys.exit("Expected the family repository owner.")
    repo = api(host, token, RESOURCE, missing_ok=True)
    if repo is None:
        if not args.create:
            sys.exit("No accessible repository. Use --create to set up the private mirror.")
        repo = api(host, token, "/repos/migrate", {
            "clone_addr": SOURCE, "repo_owner": OWNER, "repo_name": REPO,
            "private": True, "mirror": True, "mirror_interval": "10m", "service": "git"
        })
    if check_mirror(host, token, repo):
        api(host, token, RESOURCE + "/mirror-sync", {})
    else:
        if args.require_mirror:
            sys.exit("An independent private repository already exists. Preserved it without any writes.")
        # An independent repository may already have collaborators. Never force it.
        if git("remote", "get-url", "--push", "forgejo") != f"{host}/{OWNER}/{REPO}.git":
            sys.exit("Set the forgejo remote to the matching HTTPS repository with Git credentials.")
        git("push", "forgejo", "HEAD:refs/heads/main")
    for _ in range(45):
        branch = api(host, token, RESOURCE + "/branches/main", missing_ok=True)
        if branch and branch["commit"]["id"] == sha:
            if git("ls-remote", SOURCE, "refs/heads/main").split()[0] != sha:
                sys.exit("GitHub main changed during verification. Update and recheck.")
            print("Forgejo main matches GitHub main at " + sha)
            return
        time.sleep(2)
    sys.exit("Forgejo does not yet report the expected commit.")


if __name__ == "__main__":
    sync()
