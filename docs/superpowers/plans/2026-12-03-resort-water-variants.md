# Resort thermal-water variants Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Deliver the approved water block for Belokurikha, Katun and Sibir, matching their content columns and quiet site palettes.
**Architecture:** Keep Belokurikha unchanged as canonical markup, photos and carousel. Generate two standalone variants using scoped theme overrides and local assets, with their own treatment links and developer ZIPs. No production CMS changes.
**Tech Stack:** Buildless HTML/CSS/JS, Node builder and tests.
**Spec:** User request 2026-12-03: identical block; match columns and previously approved subdued palettes; existing approval to execute without further design questions.

## Global Constraints

- Preserve the four supplied photo bytes and order, approved paragraphs, three facts and portal arrows/dots.
- Preserve explicit attribution to sanatorium Belokurikha in the pool paragraph; do not silently claim its equipment belongs to Katun or Sibir.
- Belokurikha stays at 1200 px, blue #3ab5e9, Acrom. Katun matches the 1400 px content limit, approved #4f806d with pale green panels, Acrom. Sibir uses the live site's Onest font, #f55361 coral CTA, near-white pink panels and readable muted red emphasis.
- Sibir follows the live container's inner widths: 1296/1116/936/696 px, fluid below 768 px. Blocks always shrink to their host columns.
- White CTA text, no site header/footer, no dependencies on another variant after installation. Keep GitHub Pages as demo host.
- Treatment targets: https://www.katun-san.ru/treatment/preimushchestva.html and https://sibir-san.ru/profili-lecheniya-2/.

## Review Focus

- Generated HTML and ZIP cannot point to Belokurikha assets or treatment by mistake.
- Four photos and dots must remain identical in count/order and functional after generation.
- CSS must not leak into adjacent site sections; Sibir fonts must load without external services.
- 320 px viewport and host container constraints: no overflow or cut controls.
- Duplicate carousel script loads must retain the existing idempotent initialization.

### Task 1: Two themed handoffs and verified demos

**Files:** Create `tools/package-resort-water.cjs`, `tools/tests/resort-water.test.cjs`, `katun-water/`, `sibir-water/`. Do not modify the approved `belokurikha-water/`.
**Interfaces:** Builder consumes canonical block/CSS/JS/assets and each resort's `theme.css`/README, emits block.html/index.html/preview.html/water.css/water.js/assets/developer.zip per resort.

- [x] Add failing tests for new variant artifacts, local dependency closure and original image hashes/order.
- [x] Implement scoped themes, self-contained Onest font assets and deterministic source generation; document installation and existing Belokurikha attribution.
- [x] Build packages and run the complete Node suite. Restore only unrelated generated ZIP timestamps created by those tests.
- [x] Inspect desktop/mobile in browser, verify four dots, wrap and CTA destinations; compare measured column widths with live sites.
- [ ] Independent read-only review, commit exact task files, publish existing GitHub Pages and verify live demos and archives.

## Evidence and execution record

- Live checks: Belokurikha `.wrapper` max-width 1200; Katun `.content-container` max-width 1400; Sibir `.container` max-width 1320 with 12 px side padding, 1140 at current 1265 px viewport. Sibir CTA #f55361, font Onest. Existing approved Katun rooms use #4f806d.
- Original medical copy and original photo locations are retained, not re-attributed to other sanatoria. Only treatment CTA targets vary by host.
- Two artifact tests failed before builder existed, then passed. Full suite 45/45 green.
- Review caught wide viewport/narrow host overflow; reproduced with `tools/tests/fixtures/water-narrow-host.html`: 320 px host left two content columns and three facts, values overflowed card bounds. Added shared named container queries only to new variants. Extended ZIP checks to require every CSS font URL in archive.
- Post-fix browser check: both 320 px host fixtures now use one column and no child exceeds fact-card bounds. At a 1600 px viewport, Belokurikha is 1200 px, Katun 1400 px, Sibir 1296 px; Sibir measures 1116/936/696 px at 1280/1024/800 px viewports. Both new variants have no horizontal overflow at 320 px. Four-dot selection and last-to-first wrap pass. Full suite re-run: 45/45 green, no approved Belokurikha files changed.
