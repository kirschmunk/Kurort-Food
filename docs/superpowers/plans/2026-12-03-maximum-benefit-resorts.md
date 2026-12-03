# Maximum benefit resort variants Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver three copies of the approved portal page with resort accents and matching column widths.
**Architecture:** Generate self-contained resort folders from the unchanged portal source. Scope styles to each variant; reuse carousel logic and all approved assets and copy.
**Tech Stack:** Buildless HTML/CSS/JavaScript, Node packaging, GitHub Pages.
**Spec:** Latest user request in this thread: same page; Belokurikha blue, Katun green, Sibir coral; check column widths. Existing approvals: #3ab5e9, #009e6a, #F55361; white button text; native booking popup; no template header/hero/catalog sections.

## Global Constraints

- Preserve portal content, Acrom fonts, images, supplied calendar, two carousels and full-width leisure gallery.
- Fit Belokurikha 1200px, Katun 1400px, Sibir usable container 1296/1116/936/696px; never exceed parent width.
- Native booking: Belokurikha/Katun `.js-theme-modal` + `data-modal-target="main-modal"`; Sibir Fancybox `#popup-5`, confirmed on existing promotion page.
- No live CMS changes, new forms, outgoing submissions or reservation redirects.
- Keep existing unrelated untracked files. Use current checkout and feature branch, existing GitHub Pages publishing workflow.

## Review Focus

- Narrow host columns inside a wide viewport: container-based mobile layout, no overflow.
- CSS leaking to host site: scope every style rule to the resort page.
- Missing archive assets: extract each ZIP and resolve HTML/CSS dependencies.
- Wrong popup/site: inspect all four CTA attributes in each generated fragment.
- Content drift: compare normalized text and calendar bytes to approved portal.

### Task 1: Generate and verify all three handoffs

**Files:** create `tools/package-maximum-benefit-resorts.cjs`, `tools/maximum-benefit-resort-responsive.css`, `tools/tests/maximum-benefit-resorts.test.cjs`, `maximum-benefit-{belokurikha,katun,sibir}/`.
**Interfaces:** `build(outputRoot)` consumes the approved `maximum-benefit-portal/` and produces each variant's demo, CMS fragment, styles, carousel JS, README, referenced assets and developer.zip.

- [ ] Write package regression test: call builder into temp directory, unzip each archive, assert dependency resolution, 4 correct native CTA targets, preserved content/calendar, no demo-only files in ZIP.
- [ ] Run `node --test tools/tests/maximum-benefit-resorts.test.cjs`; expect missing-builder assertion failure.
- [ ] Implement generator and scoped responsive/color overrides; preserve original portal files.
- [ ] Run targeted and full `node --test`; expect no failures.
- [ ] Browser-check all variants at desktop and 320px plus a 620px embedded host; verify full gallery width, accents, native CTA attributes, demo-only dialog and carousel controls.
- [ ] Commit exact task files; independent review; fix important findings if any.
- [ ] Publish on existing GitHub Pages, verify deployment and live assets, deliver three demo/source links.
