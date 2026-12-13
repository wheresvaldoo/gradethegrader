---
name: GradeTheGrader
description: Anonymous student reviews of Vanderbilt TAs, shown as varsity-letter grades.
colors:
  felt-navy: "#172440"
  ink-navy: "#111b31"
  deep-navy: "#0a1122"
  chenille-gold: "#e9b632"
  gold-hover: "#f0c95a"
  gold-deep: "#d29b16"
  stitch-thread: "#7d5a0c"
  felt-white: "#f7f8fb"
  heather: "#e8ebf0"
  heather-deep: "#dce0e8"
  muted-navy: "#3c4f78"
  alert-red: "#bd3326"
typography:
  display:
    fontFamily: "Graduate, Barlow Condensed, sans-serif"
    fontSize: "54px"
    fontWeight: 400
    lineHeight: 1.02
  headline:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    letterSpacing: "0.04em"
  title:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    letterSpacing: "0.03em"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  stitch: "6px"
spacing:
  row: "14px"
  panel: "20px"
  section: "56px"
components:
  button-gold:
    backgroundColor: "{colors.chenille-gold}"
    textColor: "{colors.deep-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-gold-hover:
    backgroundColor: "{colors.gold-hover}"
  button-primary:
    backgroundColor: "{colors.felt-navy}"
    textColor: "{colors.heather}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
  chip:
    textColor: "{colors.felt-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
---

# Design System: GradeTheGrader

## Overview
**Creative North Star: "The Varsity Jacket"**

The grader gets graded, and the grade is earned like a varsity letter. Every TA's grade is a sewn chenille patch: fuzzy gold body, white felt border, navy outer border, and a running stitch between them. A grade not yet earned (fewer than 3 reviews) is an empty dashed stitch outline reading "Inc.", where the patch will go.

The shell is the jacket: a navy wool-felt header and footer with rib-knit cuff stripes (navy and gold), over a cool heather-gray athletic-knit ground. Everything else is a plain, fast working site: standard search, selects, tables and buttons. The world lends type, palette and the patch, never the layout. It rejects the RateMyProfessors blue-card dashboard and the cream-paper report card with serif type and red pen.

**Key Characteristics:**
- Grades are patches, never plain text or a big number.
- Navy felt owns whole regions; gold is for grades and the one primary action.
- Square-cut corners everywhere except the stitched "Inc." outline.
- Every average sits on the same F to A rail.

## Colors
Committed navy and gold, on a cool heather ground; ink is navy, never pure black.

### Primary
- **Felt Navy** (#172440): header, footer, TA profile banner, the home grade key. Also the navy button.
- **Chenille Gold** (#e9b632): grade patches, star fills, the primary action ("Look up", "Grade this TA", "Sign up"), cuff stripes.

### Neutral
- **Heather** (#e8ebf0): page ground. Cool, never cream.
- **Ink Navy** (#111b31): body text and the patch's outer border.
- **Felt White** (#f7f8fb): the patch's inner border; panels use plain white.
- **Muted Navy** (#3c4f78): secondary text and labels.

### State
- **Alert Red** (#bd3326): errors and destructive admin actions only. Never decorative.

**The One Gold Action Rule.** A screen has one gold button. Other actions are navy, outlined, or links.

## Typography
**Display Font:** Graduate (collegiate block letters), for the wordmark, page titles, TA names on profiles, big numbers and the patch letters.
**Headline/Label Font:** Barlow Condensed, set in uppercase with tracking, for section titles, nav, buttons, table headers and chips.
**Body Font:** Barlow, with tabular figures on by default.

### Hierarchy
- **Display** (400, 38px mobile to 54px desktop, line-height 1.02): page titles, max 16ch.
- **Headline** (Barlow Condensed 700, 24px, uppercase, 0.04em): section titles ("Honor roll", "What students said").
- **Title** (Barlow Condensed 700, 20px, uppercase, 0.03em): TA names in roster rows, category names.
- **Body** (Barlow 400, 15px, 1.6, max 68ch): reviews and prose.
- **Label** (Barlow Condensed 600, 13px, uppercase, 0.08em): field labels, segment labels, chips. Never below 13px.

**The Labels Are Not Kickers Rule.** No small label above a heading. Labels name fields and segments, not headlines.

## Layout
Single centered column, max 1024px, 16px gutters. Home hero is a two-column grid (content plus a 320px felt grade key) that stacks on mobile. Lists (roster, reviews) are full-width white rows separated by hairlines, under a 3px navy top rule. Facts on the TA profile are labeled segments (Courses, Would take again, Reviews) that stack on mobile.

## Elevation & Depth
Flat. Depth comes from tone (navy felt against heather against white rows), not shadows. The one shadow is the mobile menu drop (0 12px 24px -12px, navy at 35%).

## Shapes
Square corners (0px) on buttons, inputs, panels, chips and rows, like cut felt. The only rounded shape is the dashed "Inc." stitch outline (6px). The cuff stripe (10px: navy 3, gold 2, navy 2, gold 2, navy) is the only divider ornament, used under the header, above the footer, and under the profile banner.

## Components
- **Grade Patch (signature).** SVG chenille letter in four layers: navy outer stroke (17), felt-white stroke (9), dashed thread stitch (#7d5a0c, 1.6, dash 3.2/2.4), gold fill with a fractal-noise fuzz filter. Pluses and minuses sit smaller at the upper right. Sizes: xs 28px, sm 40px, md 48px, lg 88px tall.
- **Incomplete Mark.** 2px dashed outline square with "Inc." in label type, shown instead of a patch below 3 reviews, next to the words "Incomplete" and "Not enough reviews yet".
- **Grade Rail.** 10px bar from F to A with tick gaps at D, C and B, a navy fill, and a gold marker with a navy ring. Every category average uses it.
- **Buttons.** Square, label type in uppercase. Gold for the main action, navy for secondary, outlined ghost, red for delete.
- **Roster Row.** White row: name in Title type, department, course chips, then the patch, stars and "4.7/5 · 4 reviews" on the right. Hover tints the row pale gold.
- **Review Entry.** Patch plus score in the left column; course chip, semester and age; per-category letters in Graduate; comment in body type; Helpful Yes/No toggles and Report.
- **House Rule banner.** Pale gold panel with a full gold border: "House rule — Keep reviews about teaching, not personal traits."

## Do's and Don'ts
### Do:
- **Do** show every grade as a patch with its stars and review count next to it.
- **Do** keep navy felt on whole regions (header, footer, profile banner, grade key).
- **Do** use the Grade Rail for any average shown alongside others.
- **Do** keep text 13px or larger, with tabular figures for numbers.

### Don't:
- **Don't** use cream or paper grounds, serif display type, or red-pen marks. That was the previous look.
- **Don't** put a small label or eyebrow above a heading.
- **Don't** use red for anything but errors and deletes.
- **Don't** round the corners of buttons, inputs or panels, or add a colored bar down one side of a box.
- **Don't** use Vanderbilt's logos or marks; the site is not affiliated.
