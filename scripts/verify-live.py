"""Check the same family URLs a reader requests, including each script's cache key."""
import argparse
import concurrent.futures
from pathlib import Path
import re
import subprocess
import time

SITE = "https://family.nixfred.com/"


def release_files(root):
    pages = {"index.html": "", "versions.html": "versions", "ella.html": "ella"}
    urls = dict(pages)
    for page in pages:
        for file, query in re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css))(\?v=[\w.-]+)?"',
                                      (root / page).read_text(encoding="utf-8")):
            if urls.setdefault(file, file + query) != file + query:
                raise ValueError(f"Conflicting URLs for {file}")
    for file in ("apple-touch-icon.png", "favicon-32.png", "nixfred-favicon.svg", "favicon.ico", "og-share.png"):
        urls[file] = file
    expected = {p.name for p in root.iterdir()}
    if set(urls) != expected:
        raise ValueError(f"Build and page references differ: {sorted(expected ^ set(urls))}")
    return {SITE + path: (root / file).read_bytes() for file, path in urls.items()}


def matches(item):
    url, gold = item
    response = subprocess.run(["curl", "-q", "-sS", "--max-time", "15", "--compressed",
                               "-w", "%{http_code}", url], stdout=subprocess.PIPE)
    return response.returncode == 0 and response.stdout == gold + b"200"


def verify(root, attempts):
    files = release_files(root)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for attempt in range(attempts):
            # Require all public URLs to match in the same pass.
            misses = [url for url, ok in zip(files, pool.map(matches, files.items())) if not ok]
            if not misses:
                print(f"All {len(files)} public files match at {SITE}")
                return
            print("Waiting for", ", ".join(misses), flush=True)
            if attempt + 1 < attempts:
                time.sleep(5)
    raise SystemExit("Production does not match this build.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--attempts", type=int, default=1)
    args = parser.parse_args()
    verify(args.dist, args.attempts)
