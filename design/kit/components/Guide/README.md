# Guide

One step of a guide: what to do, the detail, the button that does it, and the rules for it. Every guide uses it: the step by step
sheets, the gamemaster advice, the first session.

- `src/guidecard.js` turns each source into one record and draws it. Never write a guide's text or layout on a screen.
- Order, always: title and steps, what to do, this scene's numbers, the detail, the button, the page, the rules.
- Four sizes: the line (the step alone), the band (`k-guide`), every step (`k-guide-page`), every guide (`k-guide-index`).
- Blue means read. Only the button that does the step is a pill; "Next step" shows only when nothing on the screen moves the guide on.
- It never covers an open window.
