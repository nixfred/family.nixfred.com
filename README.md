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

Pushes to `main` deploy the repository root to the existing `family-nixfred` Cloudflare Pages project. The repository requires these GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The workflow publishes only the allowlisted files in `dist/`. It saves an Actions artifact and compares every deployed file on `family.nixfred.com` against that build. A successful GitHub push alone cannot confirm publication.

## Required on every archive update

1. Update the site, evidence ledger and shared VERSION history together. Follow Grokbot’s current numbering and layout when available. The original build uses the first release in `versions.html` and `node scripts/build.mjs --sync` to update headers. Check the latest shared files before editing. Keep older entries in order.
2. Every published page must include the original NixNet SVG, ICO, 32 px PNG and Apple touch icon. Use the [locked brand files](https://github.com/nixfred/nixfredOS/tree/1612724bedc05bd140fe2692ed3b9b5233f611d3/brand) unchanged. The build checks the icon references and file hashes. Add new public pages to the build list.
3. Test mobile layouts and links. Push the standalone archive to GitHub main, synchronize Forgejo and verify the same commit on both. Check the Pages deployment, the version in the header at [family.nixfred.com](https://family.nixfred.com/) and the latest [history entry](https://family.nixfred.com/versions). Report each unverified destination separately.
4. Run `python3 scripts/sync-forgejo.py --create` on a trusted machine with access to Forgejo and GitHub. Set `FORGEJO_URL` to the HTTPS origin and supply `FORGEJO_TOKEN` via a secure environment binding. If the repository is absent, this provisions a private pull mirror that follows the public GitHub repo. For subsequent checks omit `--create`. An existing independent private repo is preserved and uses the matching HTTPS `forgejo` Git remote with its own credential helper. Do not commit credentials or private network details.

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
