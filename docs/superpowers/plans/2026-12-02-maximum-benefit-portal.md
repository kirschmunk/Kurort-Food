# Maximum benefit portal implementation plan

> Execute inline with superpowers:executing-plans; user explicitly requested autonomous completion without questions.

**Goal:** Implement the Figma page «Сезон максимальной выгоды» for belokurikha.ru, with a published demo and an integration-only package.
**Architecture:** Scoped, responsive vanilla HTML/CSS/JS; local exported Figma photos; Acrom; 1196px portal content width. Demo-only header and contact dialog excluded from CMS fragment.
**Tech stack:** Existing static GitHub Pages repository, Node built-in test runner, no new dependencies.
**Spec:** User-provided Figma GfUElA9VhLynT31paM4HhU frame 1:34 and carousel frames 1:4 / 1:18; supplied calendar A4 - 3 (2).png linked from «особая программа».

## Global constraints

- Preserve approved Figma copy and photo slots; responsive flow instead of absolute page coordinates.
- First bonus: three upgrade illustrations. Activities: five supplied Figma photos. Buttons and keyboard/touch controls must work.
- Calendar must be the exact supplied file and open independently, without replacing the page.
- CTA uses portal's existing #popup_header via data-fancybox; demo has an explicitly labelled non-submitting contact preview.
- Header and bottom native widgets are context, not screenshot-based UI; use live links/current catalog data. Integration instructions retain native widgets and do not duplicate them.
- Hot-deals teaser uses 20%, confirmed by live portal on 2026-12-02 and earlier explicit user correction; all other offer terms stay as in Figma.
- Do not touch unrelated files. Reuse checkout on a dedicated branch; existing untracked files belong to user.

## Review focus

1. Relative asset paths continue to work after CMS relocation and in the ZIP.
2. No live submission or analytics is included in the demo; production CTA retains native popup behavior.
3. Hidden slides cannot retain interactive focus; independent galleries, wrapping, keyboard and touch.
4. Mobile layout has no horizontal overflow or clipped copy, images, labels and headings.
5. Supplied calendar stays byte-identical; Figma temporary URLs do not remain in published markup.

## Task 1: Implement, package and verify page

**Files:** maximum-benefit-portal/{index.html,page-content.html,styles.css,script.js,build.cjs,README.md,assets/,tests/page.test.cjs}; downloads/maximum-benefit-portal-source.zip.
**Interfaces:** index.html contains main.maximum-benefit-page; build extracts this to page-content.html and ZIP, copying only styles, script, assets and README. script exposes carousel state for Node tests and initializes scoped DOM in browser.

- [ ] Write failing tests for carousel state wrapping/independence and packaged assets/calendar integrity. Run `node --test maximum-benefit-portal/tests/page.test.cjs`. Expected: failures for missing implementation/build.
- [ ] Export photos, copy calendar/fonts; implement page, styles, carousel, demo header/contact preview; write short integration instructions and build.
- [ ] Run `node maximum-benefit-portal/build.cjs` and `node --test`. Expected: all tests pass, fragment excludes demo chrome/dialog, ZIP references resolve.
- [ ] View desktop/mobile and exercise both galleries, calendar, demo popup, real outbound links. Expected: no overflow or broken images, controls work.
- [ ] Commit scoped files; run task-done with `node --test`. Expected: green suite.
- [ ] Fresh whole-change review, fix important findings, publish to existing authorized GitHub Pages workflow, verify deployed demo and source links.
