---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/layout.tsx","app/ta/[id]/page.tsx","app/search/page.tsx"]
---

# Surface brief: GradeTheGrader site (replacement world, round 3)

Scope: whole site shell plus home, roster, TA profile, review form, auth, admin, static pages. Mode: operate. Audience: Vanderbilt students on phones checking the TA they were assigned. Job: know what to expect. Proof: grade, star equivalent and review count readable at a glance. Constraints: PRODUCT.md (navy and gold, letter grades with stars, 3-review threshold, anonymity). Owner pins: notebook-paper page (blue rules, red margin) with cream boxes for TAs; keep the navy top bar and footer; keep the category grade bars (F-to-A scale per category). Owner asked to drop the 8-bit / pixel cell look for something student and academic.

## Direction contract

THESIS: Every TA gets handed back an exam book: the profile is a blue-book cover filled in by hand, and the grade is written in pen and circled, the way students get their own work back. Refuses the review-site rounded-card grid and the previous pixel cells.

OWN-WORLD: Ruled notebook page (pinned) with cream index-card boxes. Blue-book navy (#1a3080 family) for the exam-book cover band and the shell bar; gold as the marker that circles grades and fills bars; navy ballpoint ink for handwriting. Source Serif 4 for printed headings (sentence case), Public Sans for prose and small printed form labels, Kalam for anything written by hand (grades, filled-in fields, short notes). Soft paper shadows, 2px corners.

STORY: A student lands on a printed headline with a handwritten answer, searches, sees the key of circled letters A to F with stars, opens their TA, sees the exam-book cover with the TA's name and courses written in and the grade circled in gold, reads category grades on the F-to-A bars, then reads what students said.

FIRST VIEWPORT: Navy header with a circled-G mark and serif wordmark. Home: serif headline "Your TA grades you all semester." on the ruled page, then "Here's how they did." handwritten in navy ink below it; search with one gold Look up button; right column a cream card listing A to F as circled pen letters with stars. TA profile: blue-book cover (navy band reading Examination book, cream label box with Name, Course, Department lines handwritten) and the circled grade in the label box's top right; under 3 reviews an INCOMPLETE rubber stamp sits there instead.

FORM: Direction roll, own grounded list position 5 (blue book exam booklet), assigned and chosen by the owner, seed:a85a6e61dd5b3ad4. Signature move: the pen circle draws itself around each grade on load (stroke draw, slight overshoot where the pen ends past its start); under 3 reviews an INCOMPLETE stamp lands instead. Raises from declined challengers: jet-age ticket wallet (state stamps itself onto the paper, nothing disappears: Incomplete is a stamp, not an empty box); emission-line rail (state carried by line form: an incomplete category bar is dashed, never just grey); Japanese high-density web (roster rows carry courses, review count and stars at once, no wasted row height).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

USER PIN (round 3b): owner found the hero's handwritten line with the gold underline AI-looking and the logo too basic. Hero is now the site's exam-book cover with the search as the Name line; logo is the crest (chosen by Claude after the owner said only the site logo should change, not the grade marks).

USER PIN (round 3c): owner found the serif headline generic and chose Zilla Slab for all printed headings and names.
