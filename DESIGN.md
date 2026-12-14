---
name: GradeTheGrader
description: Anonymous student reviews of Vanderbilt TAs, handed back like an exam book, with every grade written in pen and circled.
colors:
  ink-navy: "#122463"
  cover-navy: "#1a3080"
  shell-navy: "#081233"
  night-navy: "#0c1a45"
  muted-navy: "#4a63bd"
  pale-navy: "#c9d3f2"
  marker-gold: "#ffc72c"
  gold-hover: "#ffd966"
  gold-circle: "#f0b400"
  gold-wash: "#fff9e6"
  notebook-paper: "#fdfdfa"
  cream: "#fbf3df"
  cream-deep: "#f5e8c8"
  cream-line: "#e6d4a6"
  notebook-rule: "#789bdc"
  notebook-margin: "#e86e7d"
  white: "#ffffff"
  alert-red: "#cc3a2a"
typography:
  display:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "64px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.25
  hand:
    fontFamily: "Kalam, cursive"
    fontSize: "54px"
    fontWeight: 700
    lineHeight: 1.05
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.1em"
rounded:
  paper: "2px"
spacing:
  rule: "32px"
  row: "16px"
  panel: "20px"
  section: "64px"
components:
  button-gold:
    backgroundColor: "{colors.marker-gold}"
    textColor: "{colors.shell-navy}"
    typography: "{typography.body}"
    rounded: "{rounded.paper}"
    padding: "10px 16px"
  button-gold-hover:
    backgroundColor: "{colors.gold-hover}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.paper}"
    padding: "10px 14px"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.paper}"
    padding: "1px 6px"
  card:
    backgroundColor: "{colors.cream}"
    rounded: "{rounded.paper}"
  exam-cover:
    backgroundColor: "{colors.cover-navy}"
    rounded: "{rounded.paper}"
    padding: "24px"
---

# Design System: GradeTheGrader

## Overview
**Creative North Star: "The Exam Book"**

Every TA gets handed back an exam book. The site is a page of ruled notebook paper (light-blue rules every 32px, a red double margin line just left of the column, hole punches where the gutter is wide) with cream index cards laid on it. A TA's profile is a blue-book cover: a navy band with a cream label box where the name, department and courses are filled in by hand, and the grade written in pen and circled in gold marker. Under 3 reviews, an INCOMPLETE rubber stamp sits where the grade would be.

Printed things are set in Zilla Slab (headings, names), a slab like a typed worksheet or a school notice, forms and prose in Public Sans, and anything written by a person in Kalam (grades, filled-in fields, the hero's answer line). Navy is the night mode: the same notebook, faint rules on navy. The pixel-cell look and the varsity look before it are retired.

**Key Characteristics:**
- Every grade is a handwritten letter circled in gold; none are plain type.
- The notebook rules are always visible on the page and stop at card edges.
- Printed versus handwritten is the type system's one distinction.
- Averages share one F to A bar, filled like a highlighter stroke.

## Colors
White ruled notebook paper with cream cards and navy ink by default; navy mode is the same notebook at night.

### Primary
- **Ink Navy** (#122463): handwriting, headings and body ink in notebook mode.
- **Cover Navy** (#1a3080): the exam-book cover band on the TA profile.
- **Marker Gold** (#ffc72c): the one primary action per screen, the grade circles, bar fills, the hero's underline.

### Neutral
- **Shell Navy** (#081233): header and footer in both modes.
- **Night Navy** (#0c1a45): page ground in navy mode.
- **Notebook Paper** (#fdfdfa): page ground under the rules.
- **Cream** (#fbf3df, deep #f5e8c8, line #e6d4a6): every box on the page (cards, roster rows, reviews, the exam label), its hover, its borders.
- **Notebook Rule** (light blue at ~38% alpha) and **Margin** (pink-red): page lines only, never on content.

### State
- **Alert Red** (#cc3a2a): errors and deletes only. The margin line is the only other red.

**The One Gold Action Rule.** Each screen has one gold button (Look up, Grade this TA, Log in, Turn in review).
**The Gold Circles, Navy Writes Rule.** Gold never carries text on light grounds: it circles, underlines and fills; the letter inside is navy ink.

## Typography
**Printed:** Zilla Slab, sentence case, 600 to 700. Chosen by the owner over Besley, Young Serif and Gloock because the previous serif read as generic. **Prose and labels:** Public Sans; labels are 12px bold caps with 0.1em tracking, like the printed words on a form. **Handwritten:** Kalam 400 to 700, for grades, filled-in fields and short notes only.

### Hierarchy
- **Display** (56px desktop, 36px phone): home headline, on the exam-book cover.
- **Hand display** (54px / 34px): the TA's name on the exam cover; the hero's answer line (56px / 38px).
- **Headline** (30px): section titles ("Honor roll", "What students said").
- **Title** (19 to 21px): roster names, category names.
- **Body** (15px, 1.6): prose and reviews; tabular numerals on.
- **Label** (12px caps): form labels, field labels on the cover, captions.

**The No Kicker Rule.** No small label above a heading. The cover's "Examination book" line sits under the label box, not above the name.

## Layout
Centered column, max 1024px, 16px gutters, over the full-bleed notebook page. Home hero: the site's own exam book. The navy cover carries the printed headline and intro; its cream label box holds the search as the handwritten Name line, with Try chips under it; a 340px cream card of the grade key sits beside it. Lists are stacks of cream rows in one bordered card. The TA profile is one card: cover band, two facts (would take again, reviews), category table, then the action strip.

## Elevation & Depth
One soft shadow: cards resting on paper (`0 1px 0` hairline plus a 3px-offset 8px blur at about 16%). No hard offset shadows. Navy mode drops shadows.

## Shapes
2px corners on cards, buttons, inputs and chips: paper, not plastic. Circles are hand-drawn loops that overshoot where they began.

## Components
- **Grade Mark (signature).** Kalam bold letter in navy ink (paper in navy mode) with a raised + or – modifier, inside a hand-drawn gold loop at a 5:4 box. The loop draws itself once on load (620ms; lists offset each row). Sizes: xs 24px, sm 36px, md 48px, lg 96px, xl 132px tall.
- **Incomplete Stamp.** A rotated, double-ruled rubber stamp reading INCOMPLETE (Inc. at small sizes) that lands once with a short press.
- **Grade Rail.** A ruled F to A track with quarter ticks; the average fills it as a gold marker stroke that grows from F. No average: the track is dashed and empty.
- **Exam Cover.** Navy band, cream label box with a thin inner rule, field rows (printed label, handwritten value on an underline), the circled grade at the right behind a dashed divider, and "Examination book" printed under the box.
- **Logo.** The crest: a navy shield ruled in gold, an open book with a gold-circled A on its right page, three gold stars; then the serif wordmark with an italic gold "the". The circle on the A draws once on load. The site logo only; grade marks are unchanged by it.
- **Buttons.** Gold primary (navy text), navy secondary, outline ghost; Public Sans 600, sentence case.
- **Roster Row.** Cream row: serif name, department, course chips; grade mark, stars and "4.7/5 · 4 reviews" at right; hover deepens the cream.
- **Review Entry.** Cream row with the circled grade and score at left, course chip and term, category letters written by hand, the comment, helpful votes, report.
- **House Rule banner.** Gold-bordered strip with a gold label tab.

## Do's and Don'ts
### Do:
- **Do** write every grade with the Grade Mark, with stars and the review count beside it.
- **Do** keep the notebook rules visible on the page and stop them at card edges.
- **Do** use the Grade Rail wherever averages are compared.
- **Do** keep handwriting for what a person would write; everything else is printed.
- **Do** honor reduced motion: circles, stamps and bars appear instantly.

### Don't:
- **Don't** set long text or controls in the handwriting face.
- **Don't** put gold text directly on white or cream.
- **Don't** use red except for errors, deletes and the margin line.
- **Don't** use hard offset shadows or rounded pill shapes.
- **Don't** use Vanderbilt's logos or marks; the site is not affiliated.
