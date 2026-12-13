---
name: GradeTheGrader
description: Anonymous student reviews of Vanderbilt TAs, with every grade built cell by cell, written on a page of notebook paper.
colors:
  blueprint-navy: "#0c1a45"
  deep-navy: "#081233"
  panel-navy: "#122463"
  grid-rule-navy: "#2a43a0"
  muted-navy: "#4a63bd"
  pale-navy: "#c9d3f2"
  cell-gold: "#ffc72c"
  gold-hover: "#ffd966"
  gold-press: "#f0b400"
  gold-wash: "#fff9e6"
  graph-paper: "#fdfdfa"
  paper-deep: "#f1f2f6"
  cream: "#fbf3df"
  cream-deep: "#f5e8c8"
  cream-line: "#e6d4a6"
  notebook-rule: "#789bdc"
  notebook-margin: "#e86e7d"
  white: "#ffffff"
  alert-red: "#cc3a2a"
typography:
  display:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "76px"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    letterSpacing: "0.02em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  label:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  none: "0px"
spacing:
  cell: "32px"
  row: "16px"
  panel: "20px"
  section: "64px"
components:
  button-gold:
    backgroundColor: "{colors.cell-gold}"
    textColor: "{colors.deep-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-gold-hover:
    backgroundColor: "{colors.gold-hover}"
  button-outline:
    textColor: "{colors.graph-paper}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  input:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.graph-paper}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  chip:
    textColor: "{colors.pale-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  module:
    backgroundColor: "{colors.blueprint-navy}"
    rounded: "{rounded.none}"
---

# Design System: GradeTheGrader

## Overview
**Creative North Star: "The Construction Grid"**

Grades are constructed, not printed. The whole site is written on a page of notebook paper (light-blue rules every 32px, a red double margin line just left of the column, hole punches where the gutter is wide), and every letter grade is built from gold cells on that grid, the way a grid-constructed type specimen proves its alphabet. On load, the cells assemble one at a time. A TA with fewer than 3 reviews keeps an empty dashed construction grid marked "Inc.": the grade isn't built yet.

Notebook paper is the default ground, with cream index-card boxes on it (TA rows, reviews, the TA profile, the grade key). Navy is the night mode: the same rules and margin, faint, on blueprint navy. Gold is the one accent plane: grade cells, stars, the primary action, and one diagonal stroke. Everything else is a standard, fast working site. The previous looks (cream report card with red pen, then varsity felt) are retired.

**Key Characteristics:**
- Every grade is cell-built; none are plain text.
- The notebook rules are always visible behind content; boxes are opaque cream cards, square, with a small hard offset shadow.
- One gold diagonal is the only off-grid mark.
- Averages fill whole cells on one shared F to A bar.

## Colors
White ruled notebook paper with cream cards and navy ink by default; navy mode is the same notebook at night, with gold cells.

### Primary
- **Blueprint Navy** (#0c1a45): default page ground; ink in paper mode.
- **Cell Gold** (#ffc72c): grade cells, stars, the primary button, the diagonal, highlighted headline line.

### Neutral
- **Deep Navy** (#081233): header, footer, inputs and side panels in navy mode.
- **Grid Rule Navy** (#2a43a0): module borders and row rules in navy mode.
- **Pale Navy** (#c9d3f2): secondary text on navy.
- **Notebook Paper** (#fdfdfa): default page ground under the rules; light ink in navy mode.
- **Cream** (#fbf3df, deep #f5e8c8, line #e6d4a6): every box on the notebook page (cards, rows, reviews), its hover and its borders.
- **Notebook Rule** (light blue, ~38% alpha) and **Margin** (pink-red): the page lines only, never on content.

### State
- **Alert Red** (#cc3a2a): errors and destructive admin actions only.

**The One Gold Action Rule.** Each screen has one gold button (Look up, Grade this TA, Log in, Turn in review). Other actions are outlined or links.

**The Gold Needs Navy Rule.** On white (paper mode), gold never carries text or shape alone: grade cells get a navy outline, and gold headlines sit as navy text on a gold block.

## Typography
**Display/Label Font:** Chakra Petch, a chamfered, grid-built face, always uppercase for headings, names, labels, buttons and figures.
**Body Font:** Public Sans, for prose and reviews, with tabular figures on.

### Hierarchy
- **Display** (Chakra Petch 700, 44px mobile to 76px desktop, line-height 0.92): home headline; TA names at 40 to 64px.
- **Headline** (700, 28px, uppercase): section titles.
- **Title** (700, 17 to 20px, uppercase, 0.02em): TA names in rows, category names.
- **Body** (Public Sans 400, 15px, 1.6, max 68ch).
- **Label** (600, 13px, uppercase, 0.08em): field and segment labels, chips. Minimum 12px.

**The No Kicker Rule.** No small label above a heading.

## Layout
Centered column, max 1024px, 16px gutters, over the full-bleed grid. Home hero is a bordered two-column module (headline, search) plus a 340px grade-key panel. Lists are bordered stacks of opaque rows; "Just graded" is a two-column cell grid with 1px gaps. TA profile facts are labeled segments in a row that stacks on mobile.

## Elevation & Depth
One flat offset only: cream cards carry a 2–3px hard navy shadow at ~6% so they read as cards laid on the page. No blurred shadows. Navy mode drops it.

## Shapes
All corners square (0px). Modules use 1px rules. The only diagonal is the gold slash: in primary buttons (as a small drawn stroke after the label), in the logo, and across the empty base of the home grade-key panel.

## Components
- **Grade Mark (signature).** SVG of a 5×7 cell letter (9×7 with a plus or minus at the upper right). Faint outlined construction cells, then gold filled cells that scale in one by one (340ms, 24ms stagger; a list offsets each row). Paper mode outlines each gold cell in navy. Sizes: sm 36px, md 48px, lg 96px, xl 132px tall.
- **Incomplete Mark.** The empty 5×7 grid in dashed outline with "INC." over it, plus "Incomplete / Not enough reviews yet".
- **Grade Rail.** 16 cells in four groups of four (F to A); the average fills whole cells in gold, with letter ticks on the last row.
- **Logo.** A cell-built gold G struck by the diagonal, and the wordmark "GRADE**THE**GRADER" with THE in gold.
- **Buttons.** Square, label type. Gold with a drawn slash for the main action; outlined for secondary; red for delete.
- **Roster Row.** Opaque row: name (Title), department, course chips; grade mark, stars and "4.7/5 · 4 reviews" on the right; hover lights the row (deeper cream in notebook mode, panel navy in navy mode).
- **Review Entry.** Grade mark and score on the left; course chip, semester, age; "Would take again" as a gold block; per-category letters in gold; Helpful Yes/No toggles that fill gold when chosen.
- **House Rule banner.** Gold-bordered strip with a gold "House rule" block label.

## Do's and Don'ts
### Do:
- **Do** build every grade with the Grade Mark, with stars and the review count beside it.
- **Do** keep the notebook rules visible on the page ground and stop them at card edges.
- **Do** use the Grade Rail wherever averages are compared.
- **Do** honor reduced motion: cells appear instantly when the user asks for less motion.

### Don't:
- **Don't** round corners or add shadows.
- **Don't** add a second diagonal or other angled ornament.
- **Don't** put gold text directly on white.
- **Don't** use red except for errors and deletes.
- **Don't** use Vanderbilt's logos or marks; the site is not affiliated.
