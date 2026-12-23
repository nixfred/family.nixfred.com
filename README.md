# Nix & Owen family archive

A standalone, privacy-conscious family-history site for `family.nixfred.com`.

This repository owns the complete site and its deployment. It is not a folder, subtree, or build artifact of `nixfred.com.v8`.

```bash
git clone https://github.com/nixfred/family.nixfred.com.git
cd family.nixfred.com
```

## Run locally

```bash
node scripts/build.mjs
python3 -m http.server 4173 --directory dist
```

Then open `http://localhost:4173`.

## Deployment

Codex and Grokbot both publish by pushing to this repository’s `main`. A merge to main works too. GitHub Actions builds the public files, checks the current commit, deploys to the existing `family-nixfred` Cloudflare Pages project and compares the public pages and assets with the build. A private Forgejo pull mirror follows GitHub main on its own schedule. Direct edits to a pull mirror are disabled.

### One-time connection from a trusted machine

Use a machine on the private network with Python 3.10+, Git, and GitHub CLI signed in to an account allowed to manage this repository’s Actions secrets and run workflows. Review the setup scripts in a fresh checkout of main before supplying credentials. From the repository root run

```bash
python3 scripts/connect-family.py
```

The script accepts the following settings through the environment or interactive prompts. Enter tokens only at hidden prompts or through a trusted secret manager. Never send tokens to another contributor, put them in chat, or save them in the checkout.

* `FORGEJO_URL` and `FORGEJO_TOKEN` stay on the trusted machine. Use the private HTTPS origin and a token for the repository owner with user read and repository write access. The script creates a private pull mirror if missing, requests a sync and compares the actual main commits. A new mirror requests a ten-minute interval. Existing active schedules are preserved. If an independent repository already exists the setup stops short of converting or overwriting it.
* `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` are the only two GitHub Actions secrets. Use a dedicated token with Cloudflare Pages Edit on the hosting account. Before saving missing values, the script checks the existing project, main branch and family domain. It keeps existing secrets unless the owner explicitly runs `--replace-cloudflare`. It then dispatches a fresh deploy on main and waits for the public check. There is no DNS change.

For independent setup or retries use `--forgejo` or `--cloudflare`. If both Cloudflare secrets are already configured in [repository settings](https://github.com/nixfred/family.nixfred.com/settings/secrets/actions), a contributor can also use [Run workflow on main](https://github.com/nixfred/family.nixfred.com/actions/workflows/deploy.yml).

### Check a release

```bash
git pull --ff-only origin main
node scripts/build.mjs
python3 -m unittest discover -s tests -b
python3 scripts/verify-live.py
```

The verifier checks the actual visitor URLs including script and stylesheet cache keys. A successful build alone cannot confirm publication. From the private network, compare `git ls-remote forgejo refs/heads/main` with `git rev-parse origin/main` after the pull interval, or use `python3 scripts/connect-family.py --forgejo` to request an immediate pull and verify both commits.

## Required on every archive update

1. Update the site, evidence ledger and shared VERSION history together. Follow Grokbot’s current numbering and layout when available. The original build uses the first release in `versions.html` and `node scripts/build.mjs --sync` to update headers. Check the latest shared files before editing. Keep older entries in order.
2. Every published page must include the original NixNet SVG, ICO, 32 px PNG and Apple touch icon. Use the [locked brand files](https://github.com/nixfred/nixfredOS/tree/1612724bedc05bd140fe2692ed3b9b5233f611d3/brand) unchanged. The build checks the icon references and file hashes. Add new public pages to the build list.
3. Test mobile layouts and links. Push the standalone archive to GitHub main, synchronize Forgejo and verify the same commit on both. Check the Pages deployment, the version in the header at [family.nixfred.com](https://family.nixfred.com/) and the latest [history entry](https://family.nixfred.com/versions). Report each unverified destination separately.
4. If Forgejo is an independent private repository, the owner can run `python3 scripts/sync-forgejo.py` on the private network for a one-time fast-forward push. This requires the matching HTTPS `forgejo` Git remote and its credential helper. It does not enable recurring pulls.

The responsive layout is checked at 320, 390, 768, and 1024 pixels. Phone and tablet layouts must not introduce document-level horizontal scrolling, and visible controls must retain at least a 44×44 pixel touch target.

## Collaboration

Grokbot leads the version number and VERSION section. Follow the format in the latest shared revision for each Codex update. Record what was added, changed, corrected or verified, with contributor credit and evidence links. Keep existing entries and distinguish publication from a successful local build. Avoid a second version counter or history.

For parallel research, use a short branch and prefix commits with `[Grokbot]` or `[Codex]` so contributions remain identifiable even under a shared account. The [research queue](VALIDATION.md#open-searches-for-grokbot-and-contributors) covers both branches. Check for changes from the other researcher before merging and reconcile the version entry with the latest history.

If the deployed homepage, `/versions` and `/favicon.ico` return identical HTML, the old homepage is being served as a fallback. Check the latest [standalone deployment](https://github.com/nixfred/family.nixfred.com/actions/workflows/deploy.yml). A contributor with authorized access can configure the two Actions secrets above in this repository, then rerun the latest build from main. Never put secret values in the repository, logs or chat.

Codex, Grokbot, and human contributors should pull with rebase before editing and immediately before pushing. Never force-push shared history. Every factual addition must also update `VALIDATION.md` and include the page's visible confidence metadata.

## Source policy

The archive draws on Ella’s recorded account, family testimony, federal census schedules, newspapers, court records and memorials. Publish only appropriate public information. Use the family-approved note and the personal details published in Ella’s memorial. Do not expose private contact or account information. Keep tentative kinship separate from established family groups.

See the open searches in [VALIDATION.md](VALIDATION.md) for the current Nix, Owen and Kelly research handoff.

Every genealogical, timeline, place, and source entry carries a visible confidence rating. See `VALIDATION.md` for the evidence ledger, rating rubric, known conflict, and contribution protocol. New material from any contributor—including Grokbot—should include a source URL or record, the exact supporting passage, and a proposed confidence rating before it is published as fact.
