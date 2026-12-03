# Santa Photo — Easify option set

Product: **Santa Photo Sticker Sheet** (`santa-photo-sticker-sheet`, **Draft** since 2026-11-27, Product 10398442422528) · Variants: **Style** (Characters / Merry Christmas / Holiday card) × **Material** (4) · $24.99.
Written 2026-11-28 from the Special Day set (824979) and the Name & Photo set (767342) so the field types, file formats and wording match. The **internal name** of every field becomes the order property key that `intake.py` reads — type it exactly.
`intake.py` already reads these keys (2026-11-28): both photo fields → photos (any key that starts with `Your photos`), `Name` → `job.sticker_name`, `Extra sheets` → `job.extra_sheets`. The style comes from the SKU (`EVS-XMAS-PLAIN|MERRY|CARD-…` → `job.xmas.style`). The order board then opens the order the right way: Characters and Merry Christmas on **Composed** (Merry Christmas turns the ribbon on), Holiday card on **Christmas → 홀리데이 카드** with the name filled in.

> ⚠️ Before you start
> - The product is still **Draft**, so nothing here is visible to customers until it is published.
> - If you duplicate the Special Day set, change **Apply to** to *Santa Photo Sticker Sheet only* **first**, before editing fields. Otherwise Special Day shows two sets while you work.
> - Delete the Special Day text fields (Message, Top line, Bottom line) from the copy. Keep `Name`, but replace its condition (field 3).

## Set

| Setting | Value |
|---|---|
| Option set name | `Santa Photo — upload` |
| Apply to | Santa Photo Sticker Sheet only |

## Fields, top to bottom

### 1. Your photos — always shown

| Setting | Value |
|---|---|
| Type | File upload |
| Label | `Their photo` |
| Internal name | `Your photos` |
| Required | Yes |
| Files | min **1**, max **2** |
| Max file size | 100 MB |
| File extensions | `png,jpg,jpeg,heic,heif,tiff,tif` |
| Help text | `One clear, front-facing photo of their face. Add a second as a spare if you like — we use the one that cuts best.` |

### 2. Second person — always shown, optional

| Setting | Value |
|---|---|
| Type | File upload |
| Label | `Second person (optional)` |
| Internal name | `Your photos second person` |
| Required | No |
| Files | min **0**, max **2** |
| Max file size | 100 MB |
| File extensions | `png,jpg,jpeg,heic,heif,tiff,tif` |
| Help text | `Want two faces on the sheet? Add the second person here. Still one sheet, shared between them.` |

The internal name must **start with `Your photos`** — that is how intake recognises it as photos without a code change. The rest of the name is what tells the two people apart in the order.

### 3. Name — Holiday card only

| Setting | Value |
|---|---|
| Type | Text box |
| Label | `Name (optional)` |
| Internal name | `Name` |
| Required | No |
| Characters | min 0, max **10** |
| Letter case | None (keep *Harin*, not *HARIN*) |
| Exclude | Numbers, Special characters |
| Placeholder | `e.g. Harin` |
| Help text | `Printed on the card as With love, Harin. Leave it empty for a card without a name.` |
| Condition | Show when **Shopify Variant contains** `Holiday card` |

### 4. Extra sheets — always shown (same as Name & Photo and Special Day)

| Setting | Value |
|---|---|
| Type | Dropdown |
| Label / Internal name | `Extra sheets` / `Extra sheets` |
| Required | No |
| Choices | `No extra print` (default, +$0) · `Add 1 extra print` +$7 · `Add 2 extra print` +$14 … `Add 10 extra print` +$70 |
| Help text | `The same sheet again, $7 each.` |

### 5. Special instructions — always shown

| Setting | Value |
|---|---|
| Type | Text area |
| Label | `Special instructions (optional)` |
| Internal name | `special_instruction` |
| Required | No |
| Characters | max 500 |
| Help text | `Anything we should know — for two people, who should be Santa and who the elf.` |

## Why these limits

- **1–2 photos per person:** the sheet uses one face per person; the second upload is a spare in case the first can't be cut cleanly (same spare rule as Name & Photo).
- **Two people at most:** each face is dressed up by hand as four characters. Two people is eight composites per order; more than that does not fit the 2–5 business day promise.
- **Name 10:** the card prints *With love, Name* on one line; the script shrinks longer names (same limit as the Special Day name). Intake notes anything over 10 without changing it.
- **No name on Characters / Merry Christmas:** those sheets are photos only. If a name arrives with them (typed before switching style), intake clears it and leaves a note.

## Status

**Created 2026-11-28 as set `888383` `Santa Photo — upload`, saved as *Draft* (inactive)** — Claude via Chrome: duplicated Special Day 824979, switched the copy to Draft at once, set Apply to = Santa Photo only, deleted Message / Top line / Bottom line, duplicated the photo field for the second person, changed the Name condition to *Holiday card*. Live check right after: storefront still shows 3 active sets and Special Day uses 824979 only. **Still to do: switch the set to Active and save** (waiting for the owner's OK), then check on the storefront:
- the set is assigned to Santa Photo only (Name & Photo 767342, Custom 767314 and Special Day 824979 unchanged, `option_set_count` 4),
- the five fields, internal names, limits and the Name condition match this page,
- on the Draft preview, *Holiday card* shows Name and the other two styles hide it, and Add to cart stays blocked until a photo is uploaded.

Editor traps met before (Special Day, 2026-10-13):
- **Duplicate (list icon) creates the copy immediately, Active and applied to the same product** — there is no unsaved state. Open the copy, switch the status toggle to Draft and save first, then edit (2026-11-28).
- **Custom file extensions is a tag field.** Type one extension, press Enter, repeat. Pasting `png,jpg,…` shows the text but saves nothing.
- The condition source is called **Shopify Variant**, not "Variant".
- Choosing **Select all products** would put this set on every product — the newest set wins.

| Problem | Fix |
|---|---|
| Special Day shows two sets | The copy is still applied to Special Day — set **Apply to** to Santa Photo only |
| Name shows on every style | Its condition is missing — add *Shopify Variant contains Holiday card* |
| The order shows `File upload-1` instead of `Your photos` | The internal name was not changed — edit it (both photo fields) |
