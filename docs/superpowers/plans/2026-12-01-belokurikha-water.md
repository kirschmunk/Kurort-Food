# Belokurikha thermal-water block Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved reusable water block and a demo in Belokurikha sanatorium styling.
**Architecture:** Buildless scoped HTML/CSS and a small progressively enhanced photo carousel. Standalone developer ZIP contains only the insertable block and its dependencies. Existing GitHub Pages project remains the demo host.
**Tech Stack:** HTML, CSS, vanilla JS, Node tests.
**Spec:** User screenshot and approval of the 1200 px, white/light-blue layout on 2026-12-01; no further design approvals requested.

## Global Constraints

- Keep the top information strip, two supplied paragraphs, three facts (34–42 °C / 100+ лет / 15+ элементов), and treatment CTA.
- Match sanatorium homepage: Acrom font, primary #009dd1, text #3d3940, 1200 px content width.
- Use actual official photographs; no invented photography or claims. Link CTA to https://www.belokurikha-san.ru/treatment.
- Namespace all block styles; use simple div/span facts to avoid earlier CMS definition-list problems.
- Do not alter production CMS or any existing demo. Keep unrelated worktree files untouched.

## Review Focus

- 320 px viewport: no horizontal overflow or clipped copy.
- Keyboard and touch: users can reach and operate carousel controls.
- No JavaScript: first photograph and all copy/CTA remain usable; controls hidden.
- Multiple instances / repeated init: no interference or duplicate listeners.
- Developer ZIP: all images/fonts local; source/demo use the identical block.

### Task 1: Component, demo and handoff

**Files:** `belokurikha-water/{block.html,water.css,water.js,index.html,README.md,assets/,tests/carousel.test.cjs}`; `tools/package-belokurikha-water.cjs`.
**Interfaces:** JS exports `createGallery(count, render)` for testing; browser initializes `[data-bk-water-gallery]`. Gallery provides `next()`, `prev()`; render receives current index. Static content is in `block.html`.

- [x] Write and run failing tests for initial slide, forward/backward wrap, independent instances and empty/single gallery.
- [x] Implement scoped responsive component and accessible carousel without autoplay.
- [x] Build site-framed demo, block-only preview and self-contained ZIP with installation instructions.
- [x] Run Node suite; inspect desktop, 768 px and 320 px in the in-app browser; verify controls, images and CTA.
- [ ] Review, commit only task files, publish to existing GitHub Pages, verify public URL.

## Execution record

- Existing repo reused per app instructions; feature branch created; baseline 32 tests pass.
- User approved immediate build without further design questions.
- Assets from official thermal-water page; first slide shows mineral pool with underwater equipment.
- 3 gallery tests failed before implementation; full suite now passes 35/35. ZIP integrity and image/font paths verified.
- Browser checks: 1200 px component at desktop, no page overflow at 320/768/1280, both images loaded after navigation, click and keyboard arrows change slides and status.
- Fresh review fixed small-text contrast (4.43/4.45 → 4.91/4.76) and allowed pinch zoom alongside vertical page scrolling. Verified computed styles after reload.
- Review ruling: retain `preview.html` in the archive because it shows only the standalone block, not the site/demo shell; instructions explicitly require inserting `block.html`. Potential confusion is addressed by that instruction.
- Deferred documentation polish: the repository rebuild command at the end of README is for repository checkout, not the standalone ZIP; installation instructions do not require it.
- Publication targets existing GitHub Pages demo only; production site/CMS unchanged.
