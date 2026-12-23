# Nix & Owen family archive

A standalone, privacy-conscious family-history site for `family.nixfred.com`.

This repository owns the complete site and its deployment. It is not a folder, subtree, or build artifact of `nixfred.com.v8`.

```bash
git clone https://github.com/nixfred/family.nixfred.com.git
cd family.nixfred.com
```

## Run locally

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Deployment

Pushes to `main` deploy the repository root to the existing `family-nixfred` Cloudflare Pages project. The repository requires these GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The workflow publishes only index.html, styles.css and app.js to the existing Pages project and verifies each file on `family.nixfred.com`. Keep private records out of this public repository.

The responsive layout is checked at 320, 390, 768, and 1024 pixels. Phone and tablet layouts must not introduce document-level horizontal scrolling, and visible controls must retain at least a 44×44 pixel touch target.

## Collaboration

Codex, Grokbot, and human contributors should pull with rebase before editing and immediately before pushing. Never force-push shared history. Every factual addition must also update `VALIDATION.md` and include the page's visible confidence metadata.

## Source policy

The archive draws on Ella’s recorded account, family testimony, federal census schedules, newspapers, court records and memorials. Publish only appropriate public information. For living relatives, omit exact birth dates and contact details. Keep tentative kinship separate from established family groups.

See the open searches in [VALIDATION.md](VALIDATION.md) for the current Nix, Owen and Kelly research handoff.

Every genealogical, timeline, place, and source entry carries a visible confidence rating. See `VALIDATION.md` for the evidence ledger, rating rubric, known conflict, and contribution protocol. New material from any contributor—including Grokbot—should include a source URL or record, the exact supporting passage, and a proposed confidence rating before it is published as fact.
