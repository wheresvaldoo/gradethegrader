---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/layout.tsx","app/ta/[id]/page.tsx","app/search/page.tsx"]
---

# Surface brief: GradeTheGrader site (replacement world)

Scope: whole site shell plus home, roster, TA profile, review form, auth, admin, static pages. Mode: operate (browse, compare, write). Audience: Vanderbilt students on phones in the first week of term, checking the TA they were assigned. Job: know what to expect. Proof: a TA's grade, its star equivalent, and the review count are readable in one glance. Constraints: PRODUCT.md (navy and gold, report-card feel, letter grades with stars, 3-review threshold, anonymity). Open decisions: the owner has not yet seen this direction; ran unattended, re-roll offered at handoff.

## Direction contract

THESIS: The grader gets graded, and the grade is earned like a varsity letter: a sewn chenille patch, not a red-pen circle. Refuses both the RateMyProfessors blue-card dashboard and the cream-paper report card with a serif and red pen.

OWN-WORLD: Varsity jacket. Navy wool-felt shell (header, profile banner) owns whole regions; heather-gray athletic knit ground (cool, never cream); gold chenille for grades and the one primary action; rib-knit cuff stripes (navy/gold/navy) as the only divider ornament. Graduate block letters for the wordmark, page titles and grade patches; Barlow for body; Barlow Condensed for labels and tabular figures. Ink is navy, never pure black. Square-cut felt corners, stitched dashed outlines.

STORY: A student types a course or name, sees each TA with a patch-letter grade and its star equivalent, opens a profile, reads category grades on one shared F to A scale and what students said, and decides what to expect. If they took the course, they write a review.

FIRST VIEWPORT: Navy felt header with gold block wordmark and nav, cuff stripe beneath. Home: Graduate headline over a large search field (primary action, gold "Look up" button) on the left; on the right a navy felt panel showing the grade-to-star key as a row of chenille patches A to F. Honor roll begins just under the fold on desktop.

FORM: Grounded candidate 6 of 7 (varsity letter / jacket), seed:87bce347b99b49d7. Signature move: every grade is a chenille letter patch (gold fuzz fill, white felt border, navy outer border); a grade not yet earned (under 3 reviews) is an empty dashed stitch outline reading "Incomplete". Raises: from the emission-line rail, one rail: every average, overall and per category, registers on the same F to A scale with letter ticks. From the boarding pass, every number is a tabular figure in a labeled segment. From the design annual, ink never pure black and one grid.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
