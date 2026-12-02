# ssuite-website
S.Suite public website at ssuite.org. Event registrations, payments, and portals remain on event.ssuite.org.

## Gallery import and publication safety

`gallery/exclusions.json` is the canonical explicit-removal registry. Every future import must consult it before adding a source photograph or any crop, thumbnail, recompressed copy or other derivative. Match stable source IDs, original filenames, source image URLs and content—not people. Never restore excluded frames simply because they remain in the external photographer's collection.

Import scripts can use `isExcludedPhoto(photo, policy)` from `scripts/validate-gallery-exclusions.mjs`. Run `node scripts/validate-gallery-exclusions.mjs` from the repository root before every gallery publication. It fails on excluded manifest entries, restored asset paths and known image bytes anywhere in the site. Re-encoded or newly cropped derivatives also require whole-frame/content review; byte checks cannot detect every transformation. The gallery applies the same registry at runtime as defense against a stale manifest.

Do not change unrelated assignments or remove merely similar neighboring frames. Retain prior deliberate removals, 30 photos per page, and the Gallery's `/gallery/` resource base.
