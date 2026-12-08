# SDD ledger — plan: docs/superpowers/plans/2026-12-08-sehati-beads-01-fondasi-editor.md

Spec: docs/superpowers/specs/2026-12-07-sehati-beads-design.md
Branch: feat/rencana-1 (base main @ 0abd9f4, docs-only commit)
Ruling: repo did not exist; git init + docs commit on main, work on branch feat/rencana-1 in place (no worktree) — folder had no code, branch gives isolation — if wrong: cheap, branch can be moved to a worktree.

## Pre-flight scan

| Pair / Task | Produces → Consumes | Finding |
|---|---|---|
| T1 / T10 | page.tsx + page.test.tsx created → extended | ok |
| T2 → T3..T14 | catalog types, getCatalog, findBead, makeUid | ok |
| T3 → T4..T9 | test-utils strandOf/item, length fns | ok |
| T4 → T5, T6, T9 | buildBase, resizeBase, PATTERNS | ok |
| T5 → T6, T9, T12 | insertWordCentered, ERROR_TEXT, EditResult | ok |
| T6 → T9, T11 | makePartner, suggestDesigns | ok |
| T7 → T10, T11, T12, T13, T14 | BraceletView props onBeadTap/onGapTap/highlightUid | ok |
| T8 → T10, T14 | StitchArt kinds bow/divider | ok |
| T9 → T11..T14 | useBuilder, Action, CardChoice | ok |
| T10 / T12 / T13 | CollectionCard created T10, "sementara habis" label added T12, used T13 | ok (ordering consistent) |
| T11 → T13 | CordPicker | ok |
| T12 / T13 | editor page created T12, modified T13 (couple tabs) | ok |
| T1 self | create-next-app into `_app`: npm package names cannot start with "_"; flag `--no-turbopack` may not exist in latest | Ruling below |
| T2 self | Bead.mood required on hiasan too | ok — set any value |
| T3 self | expectations 165/168/171/174 vs 170±3 | ok |
| T4 self | pattern test values checked by hand (blok, gradasi, tengah) | ok |
| T5 self | placeHiasan refuse case: 17 ikan = 170 pas, +ikan = 180 | ok |
| T7, T8, T10 | jsdom lacks matchMedia (reduced-motion checks) | Ruling below |
| T13 self | Next 15+ dynamic route params are a Promise | Ruling below |

Ruling: T1 temp folder name `sehati-app` (not `_app`), package.json name set to `sehati-beads`; drop any create-next-app flag the installed version rejects — invalid npm name would abort scaffold — cost if wrong: none.
Ruling: first task that reads matchMedia adds a matchMedia stub to vitest.setup.ts (matches: false) — jsdom has no matchMedia — cost if wrong: tests miss reduced-motion branch only.
Ruling: T13 `/koleksi/[slug]/page.tsx` is a thin server wrapper awaiting params and rendering a client component; tests target the client component — RTL cannot render async server components — cost if wrong: small refactor.

## Tasks
Task 1: dispatched (base 0abd9f4, implementer sonnet)
Task 1: complete (commits 0abd9f4..148d6b3, review clean). ⚠️ build/LayoutProps resolved: report shows `npm run build` OK, controller ran `tsc --noEmit` exit 0. Minor parked for final: README boilerplate, duplicate body bg (globals.css vs bg-white).
Task 2: dispatched (base 148d6b3, implementer sonnet)
Task 2: implementer DONE_WITH_CONCERNS (observations only: placeholder SVG shapes, cord note wording) -> review
Task 2: complete (commits 148d6b3..61b6e58, review clean). ⚠️ huruf svg checked by controller: white rounded square + letter, 38 files. Minor parked: ornament SVGs are plain circles (placeholder); getCatalog returns shared mutable object.
Task 3: dispatched (base 61b6e58, implementer haiku)
Ruling: subagent commit trailers follow each subagent's own harness attribution (e.g. Haiku 5.5) — accurate authorship — cost if wrong: trailer cosmetic only.
Task 3: complete (commits 61b6e58..020beda, review clean). Minor: no toThrow test for unknown cord.
Ruling: real bead widths will be fractional (e.g. 2.5 mm), so Task 4 implementer adds a 1e-6 epsilon to the `pas` comparison in length.ts plus a fractional-width boundary test and an unknown-cord toThrow test — float flip at boundary would make resize loop oscillate — cost if wrong: trivial.
Task 4: dispatched (base 020beda, implementer sonnet)
Task 4: complete (commits 020beda..7699852, review clean).
Task 4: minor (deferred): 1e-6 fractional test uses binary-exact values (0.1x1700 test covers epsilon).
Task 4: minor (deferred): no test of buildBase hiasan relative positions.
Ruling: amend controller ruling 2 — resizeBase stops only on oscillation during single-bead steps; on the first kurang/lebih flip it switches to n=1 steps instead of stopping — reviewer showed first-flip stop can return non-pas when one more bead would reach pas (would wrongly disable "Lanjut") — carried into Task 5 dispatch (Task 5 depends on resizeBase). Cost if wrong: small.
Ruling: buildBase truncates usable beadIds to first 4 instead of producing undefined beadIds — reviewer Minor 2 is a latent crash reachable from UI — carried into Task 5 dispatch.
Task 5: dispatched (base 7699852, implementer sonnet)
Ruling (T5): letters = hiasan beads with matching `letter`; unavailable letter -> 'habis'; insertWordCentered puts first ceil(n/2) letters at array end; placeHiasan throws 'bukan hiasan: <id>' for dasar beads; atIndex clamped; moveItem toIndex is post-removal index, unknown uid -> unchanged — plan left these open — cost if wrong: small UI adjustments.
Task 5: complete (commits 7699852..b711278, review clean). ⚠️ resize single-step test discrimination: report states RED confirmed by stashing source (new tests fail without fix); catalog letters are uppercase (Task 2 data).
Task 5: minor (deferred): no immutability tests for insertWord/moveItem/removeItem; no forward-move index test; duplicate-letter beads edge case.
Task 6: dispatched (base b711278, implementer sonnet)
Ruling (T6): netral/warna lists exclude favorite, fall back to the other list, ids de-duplicated; invalid favorite -> first available dasar; makePartner ties by first appearance — plan's lists could repeat the favorite (e.g. favorite mutiara) — cost if wrong: different suggestion colors only.
Task 6: complete (commits b711278..26bc4c9, review clean). ⚠️ name+pas: covered by Task 5 insertWordCentered test (asserts pas).
Task 6: minor (deferred): suggest fallback tries same list before other list (duplicates with tiny catalogs); no empty-catalog test.
Task 7: dispatched (base 26bc4c9, implementer sonnet)
Ruling (T7): BraceletView = client comp, role=group aria-label "Pratinjau gelang"; plain <img> (eslint disable w/ reason); beads become buttons only with onBeadTap; gap buttons "Sisipkan di posisi N"; highlight = accent outline; GSAP scale-in only for new uids, skip first render and reduced motion; FNV-1a rotation hash — plan left UI details open — cost if wrong: cosmetic.
Task 7: review Needs fixes (2 Important).
Ruling (T7, plan-mandated gap 0..N): on a ring gap N coincides with gap 0, so render gap indices 0..N-1 only (inserting at 0 is the same visual spot); empty strand renders one gap index 0 at the bottom — spec 7.4 needs hiasan placement reachable by tap — cost if wrong: none.
Task 7: minor (deferred): gap hit boxes overlap neighbour beads (z-order/pointer-events); no focus-visible on bead buttons; missing tests for empty strand, highlightUid, GSAP skip logic; transform on wrapper not img (accepted).
Task 7: fix round 1/5 (2 addressed, 0 open — gap 0 reachability, GSAP stale transform; commits b73a6e3..c172bfb)
Task 7: complete (commits 26bc4c9..c172bfb, review clean after 1 fix round)
Task 8: dispatched (base c172bfb, implementer sonnet)
Ruling (T8): add sparkle(); dividerStitches returns {scroll, star} (two colors per spec 6); outline excludes knot points; StitchArt server-safe, CSS keyframes `stitch-in` with reduced-motion off, one path per stitch — plan signature Pt[] could not carry two colors — cost if wrong: trivial.
Task 8: review Needs fixes (1 Important: fillPolygon float drift at grid 4.6 breaks knot exclusion/dedupe).
Task 8: minor (deferred): geometry.ts<->shapes.ts circular re-export; IIFE destructuring in StitchArt hard to read; sampleCubic near-duplicate final point; no test that animate=false sets no delay.
Task 8: fix round 1/5 (1 addressed, 0 open — fillPolygon float drift; commits ed434a1..07d52bf)
Task 8: complete (commits c172bfb..07d52bf, review clean after 1 fix round)
Task 8: minor (deferred): shapes.ts outline exclusion drops only exact knot fill points, not near-boundary overlaps.
Task 9: dispatched (base 07d52bf, implementer sonnet)
Ruling (T9): no "selected item" state exists -> tapBase without atIndex appends + resizeBase; tapBase on hiasan index also appends + resizeBase; start resets history; makePartner/setActive no-op outside couple (setActive 1 needs strands[1]); setCord/setWrist/edits act on active strand, setCord/setWrist then resizeBase; export initialState (mode single, strands [], active 0, card {kind:'biasa'}, history []); persist partialize drops history+message and drops card.photoUrl when it starts with 'data:' (sessionStorage quota) — plan left these open — cost if wrong: small reducer tweaks.
Task 9: complete (commits 07d52bf..f990cd9, review clean). ⚠️ wrist-change-after-hiasan: covered at unit level by resize.test.ts:14,19 (reducer only delegates to resizeBase); ERROR_TEXT huruf-tidak-ada ends with ": " so missing-suffix join is fine.
Task 9: minor (deferred): stale message on no-op branches vs cleared on commit; partialize uses void-discards instead of explicit pick; tapBase tests don't assert append/pas after replace; no reducer-level wrist-after-hiasan test; no rehydration test.
Task 10: dispatched (base f990cd9, implementer sonnet)
Ruling (T10): CollectionCard = link to /koleksi/<slug> with BraceletView (size ~120), name (serif), description, price formatted IDR or "harga dikonfirmasi admin" when null; no habis label yet (Task 11 adds); DoorButton variant 'primary'|'outline' wrapping next/link; page stays server component (BraceletView already client); screenshot via local Chrome headless saved to sdd workspace, dev server stopped after — plan left card contents open — cost if wrong: cosmetic.
Task 10: complete (commits f990cd9..2517b53, review clean). ⚠️ tokens/visual: confirmed via screenshot task-10-home.png (controller viewed).
Task 10: minor (deferred): StitchArt decorative SVG should be aria-hidden (announced 3x on home); CollectionCard name as span not h3; getByText('Peony') fragile; hero hidden silently on empty catalog.
Task 11: dispatched (base 2517b53, implementer sonnet)
Ruling (T11): tali passes choice forward as query: navigate to next + (?|&) cord=<id>&wrist=<cm>; from=nol dispatches start (mode single, source nol) before navigating; bantu reads cord/wrist from query (missing/invalid -> redirect to /rakit/tali?next=/rakit/bantu); vibe Couple -> start mode 'couple', source bantu; "Lihat usulan" enabled once vibe+favorite chosen; client parts using useSearchParams wrapped in <Suspense> in page.tsx; CordPicker = controlled {value:{cordId?,wristCm?}, onChange}; how-to-measure sheet = dialog with 3 steps; /rakit/editor and /koleksi may 404 until Tasks 12-13 — plan left handoff between tali and bantu open — cost if wrong: route params tweak.
Task 11: complete (commits 2517b53..7d9abb4, review clean). ⚠️ RED not captured verbatim (import failure stated); long-name handling in suggestDesigns unverified.
Task 11: minor (deferred): CordPicker dialog lacks focus mgmt/Escape; BantuClient `shown` not reset on vibe/favorite change (stale suggestions started in wrong mode — triage at final review); Lanjut double-tap guard; couple test doesn't assert strand stored; name input no maxLength.
Task 12: dispatched (base 7d9abb4, implementer sonnet)
Ruling (T12): selection is local editor state (selectedUid) -> tapBase atIndex=index of selected dasar item; editor renders after mount (sessionStorage hydration, avoid SSR mismatch) and router.replace('/rakit') when strands empty; renders strands[active] only (couple tabs come in Task 13); move gap g -> toIndex = g - count(group items with index < g); Toast 3s via setTimeout then dismissMessage; manual 390x844 flow check replaced by an integration test of the full flow (Isi pola -> Ikan -> NARA -> Lanjut enabled) plus one static screenshot if feasible — headless Chrome cannot drive taps — cost if wrong: visual issues caught at final review/owner check.
Ruling (T12): accept 4th hiasan sub-filter 'Manik' — catalog has hiasan beads of category manik (mutiara-besar) unreachable via Huruf/Charm/Bentuk — cost if wrong: one chip removed.
Task 12: complete (commits 7d9abb4..4e2b76d, review clean). ⚠️ word seam: layoutRing starts index 0 at bottom (π/2) so seam-centered word sits centered at bottom — by design (Task 7); horizontal scroll unproven (no screenshot).
Task 12: minor (deferred): Sheet aria-modal w/o Escape/focus trap/restore; Toast live region mounted with text; stale selectedUid/menuUid/gapMode after undo/remove; editor test hard-asserts seam order; repeat error shortened display; Pindah/Hapus menu no Escape/outside tap.
Task 13: dispatched (base 4e2b76d, implementer sonnet)
Ruling (T13): couple mode propagates via `mode=couple` query: /couple doors -> /koleksi?remix=1&mode=couple, /rakit/tali?next=<enc /rakit/bantu?mode=couple>, /rakit/tali?next=/rakit/editor&from=nol&mode=couple; tali from=nol and koleksi detail start with mode couple when mode=couple; bantu with mode=couple preselects vibe Couple and forces mode couple; detail start = design strand then setCord/setWrist only if changed; buttons disabled if design has unavailable bead or chosen cord unavailable; shared availability helper extracted (CollectionCard reuses); [slug] uses generateStaticParams + notFound; editor couple: tabs Gelang 1/2 via setActive, missing strand 2 -> "Buat pasangannya" (makePartner), size icon opens Sheet with CordPicker dispatching setCord/setWrist on active strand, Lanjut needs every strand pas and (couple) strands.length===2 — plan left mode propagation open — cost if wrong: query param rename.
Ruling (T13): couple 'Beli apa adanya' dispatches makePartner after start (+setCord/setWrist) so /kartu receives 2 strands — spec couple option A: one card holds two bracelets; partner = color swap — cost if wrong: buyer can still remix. Accept size button in single mode; Gelang 2 tab aria-disabled with separate 'Buat pasangannya' button.
Task 13: complete (commits 4e2b76d..3eabab2, review clean; pre-review ruling fix 3eabab2)
Task 13: minor (deferred): CoupleTabs no arrow-key/roving tabindex; key={active} remounts EditorBody losing UI state; Beli leaves active=1 + extra history entry; no test for tali->bantu encoded next hand-off; bantu couple door + Kalem still couple (chips contradictory); couple test helper dispatches clear oddly.
Task 14: dispatched (base 3eabab2, implementer sonnet)
Ruling (T14): fitWithin rounds with Math.round; Selesai enabled for kartu biasa always, kartu foto only after a photo is set; /kartu and /siap hydrate-then-redirect to /rakit when strands empty (same pattern as editor); kartu biasa shows StitchArt bow in place of photo; replaced object URLs revoked; broken blob URL after reload -> CardPreview falls back to placeholder "Foto perlu diunggah ulang"; /siap = temporary summary (mode, tali, ukuran, jumlah manik, kartu) + CardPreview + link "Ubah desain" to editor + note that WhatsApp ordering comes next; manual upload check (Step 5) not drivable headless -> deferred to owner/final check, compressImage left untested per plan — cost if wrong: Plan 2 replaces upload anyway.
Task 14: review Needs fixes (2 Important: ring geometry inverted vs mockup; transparent PNG/WebP -> black JPEG bg).
Ruling (T14 geometry, brief self-contradictory): follow mockup alur-v1 step 4 proportions — photo top at 22/178 of card height, ring top at 56/178 of card height, ring diameter 96/126 of card width, so ring covers lower part of photo; hole stays at holeTopMm and a thin hanging cord line is drawn from hole to each ring top (couple: two lines converging at hole) — spec: bracelet shown hanging on card; mockup is the approved visual — card geometry offsets move into src/card/config.ts marked CONTOH — cost if wrong: owner tunes numbers in config.
Task 14: minor (deferred): quick double upload race (input not disabled while busy); placeholder says "diunggah ulang" before any upload; cropper shows dead blob after reload; pointer drag untested; cropper focus lacks arrow-key hint.
Task 14: fix round 1/5 (2 addressed, 1 new open — caption at photoTop+photoD+6 sits inside ring span, long text can collide with beads; commits 23be013..af85b42)
Ruling (T14 caption): caption goes below ring bottom (max ring bottom across strands + gap, clamped inside card), with CARD_LAYOUT value in config — cost if wrong: owner tunes config.
Task 14: fix round 2/5 (1 addressed, 0 open — caption below ring; commits af85b42..70b1803)
Task 14: complete (commits 3eabab2..70b1803, review clean after 2 fix rounds). ⚠️ manual Step 5 (real upload at 390x844, blob <1.5MB, white fill) deferred to owner check.
Task 14: minor (deferred): captionHeightMm 8 assumes one line — 24-char italic may wrap and clip; clamp branch untested; report's old "ring at holeTop+22" note is stale (fixed in af85b42).
All 14 tasks complete. Next: final whole-branch review.
Final review: With fixes (3 Critical: name renders reversed (CW layout vs seam rule), seam-word move scrambles, second word splits first; 9 Important; see final-fix-wave.md).
Ruling (final): fix wave = C1-C3, I4, I5, I7, I8, I9, I10, I11 + minors (start resets card, persist version+sanitize, root error.tsx, StitchArt aria-hidden, BraceletView decorative in CollectionCard, upload input disabled while busy) — one opus fixer — cost if wrong: rework visible in diff.
Ruling (final C1): reverse layoutRing direction (counter-clockwise on screen) rather than the seam rule; nara sample word moved to the seam — keeps Task 5 rule, fixes reading order — cost if wrong: layout tests rewritten.
Ruling (final C3): "Ketik nama" when a word already spans the seam replaces that word (sheet prefilled, button "Ganti"); words moved away from the seam are untouched, so two words remain possible — matches couple partner flow (spec 7.5) — cost if wrong: owner may prefer add-at-top.
Ruling (final I6 parked): pattern-preserving resize deferred to Plan 2 — algorithm change interacts with seam word and hiasan spacing; bracelet still valid and pas — cost if wrong: Peony at other sizes shows doublets until Plan 2.
Ruling (final I12): manual phone checks (390x844 thumb flow, real JPG upload <1.5MB, white fill) handed to owner — cannot drive taps/uploads headless — cost if wrong: visual bugs found later by owner.
Ruling (final I10): Bantu name that can't be used -> suggestions still shown without name plus visible note with the reason — cost if wrong: copy tweak.
Final fix wave: done (commits 70b1803..fb5558f, 213 tests). Concerns: I5 off-step rounding + undo per keystroke; C3 one-letter word not seam word; I4 tali not prefilled on return.
Final re-review: all findings addressed; 1 Important design consequence + minors.
Final: parked — I4 makes "Rakit dari nol" resume an existing nol design in the same tab session — Ruling: keep; silently losing work is worse than resuming, "Kosongkan" gives a fresh start — cost if wrong: add resume flag or clear on door tap in Plan 2.
Final: parked — C3 one-letter centred word not treated as seam word (typing adds second word) — Ruling: real, minor, defer to Plan 2 — cost if wrong: initials users see "AB".
Final: parked — I5 typing applies intermediate valid values (extra undo entries); Remix ignores Gelang 2 picker; pre-load crop clamp one-frame offset — Ruling: minor, defer.

## Koleksi foto (spec 7.2 rewrite, 2026-12-08)
- Commits 14a7283..5c6ebed plus review fix. Review (sonnet): spec ✅; 1 Important fixed (fixed cord sold out now makes the product "sementara habis"); brush hiasan test and banner overflow added.
- Ruling: home Koleksi follows the 2-per-row grid and lists the couple product — spec 7.2 line on the list layout — cheap to revert.
- Ruling: list card drops the description (spec lists photo, name, price, label) — description stays on the detail page.
- Parked (Minor): no test for an old persisted state with an unknown source.kind; DetailClient Pesan silently no-ops if wrist2 is cleared; no test for BraceletView px rounding.
