# Катунь и Сибирь: новогодние номера

## Approved scope

Adapt the previously approved four-card design, without redesigning its layout. Katun: green/sage. Sibir: soft red. Each demo uses its own official New Year content, rooms after all banquets and before stories. Production handoffs contain only block/CSS/fonts/photos/instructions; native site popups, no outbound booking link or pricing footnote. Work in the existing authorized GitHub checkout; preserve unrelated files.

## Verification evidence (27 November 2026)

Official catalogs were operated with Lite (2 days), 26 December 2026–8 January 2027, one adult and no children.

- Katun IDs 12138 / 12137 / 12139 / 12140: daily prices 8350 / 11900 / 9150 / 12050; all 15 m²; main/extra 2/0, 1/0, 2/0, 1/1. Existing photo URLs match their galleries.
- Sibir IDs 12267 / 12266 / 12187 / 2533: daily prices 8100 / 11700 / 11900 / 15800; area 15 / 15 / 15 / 30; main/extra 2/0, 1/1, 1/1, 1/3. All 3-star, not Katun's 4-star.
- Katun native popup uses js-theme-modal + main-modal. Sibir uses data-fancybox + data-src="#popup-5"; actual popup opened and closed without submitting.
- Both content sections cap at 1196 px. Sibir parent is responsive (1320 px at desktop, with internal gutters).

## Implementation sequence

1. Add failing handoff tests for Sibir verified offers, native popup, standalone ZIP, placement, and editor-safe facts structure in both variants.
2. Apply green/red themes scoped to each block. Use outer div + separate description lists for facts to avoid legacy CMS reparenting.
3. Generate Sibir demo from official content without live forms/scripts. Copy verified room photographs and local demo assets. Update Katun handoff and instructions.
4. Run all tests and inspect both variants at desktop/tablet/mobile widths. Verify images and demo dialogs; inspect source ZIP contents.
5. Request one fresh final review, address substantive findings, publish and verify deployed demos and ZIPs.

## Ledger

- Baseline: 26 tests pass; unrelated untracked files preserved.
- Research: complete, authoritative catalog and native popup UI checked.
- Implementation: complete. Both green/red handoffs rebuilt; Sibir official context cleaned of forms and tracking; editor-safe facts used.
- Verification: 30/30 tests; both variants visually inspected at 1440/768/390/320, no horizontal overflow, 3 facts in each row; all 8 demo buttons opened dialogs. Katun images byte-identical to current catalog downloads. Both ZIPs 9 files and byte-identical to source.
- Fresh read-only final review: no blockers; corrected two minor demo issues (CSS cache version and banquet telephone selector). Live CMS installation remains with developer, not changed here.
- Publication: ready to push through existing GitHub Pages workflow; check deployed pages and ZIP hashes after deployment.
