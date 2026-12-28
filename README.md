# Did version B really win?

[![tests](https://github.com/Habibamezguich/ab-test-calculator/actions/workflows/tests.yml/badge.svg)](https://github.com/Habibamezguich/ab-test-calculator/actions/workflows/tests.yml)

**[Open the calculator](https://habibamezguich.github.io/ab-test-calculator/)**

Two pages never convert at exactly the same rate. This calculator says whether the difference in an A/B test is real or could be luck, in words a whole team can understand.

![The calculator answering: Yes, version B won](docs/preview.png)

## What it answers

- **After a test:** did A or B win, is it still open, or is it too early to say?
- **Before a test:** how many visitors do you need to notice the improvement you hope for, and how many days will that take?

"Copy a link to this result" gives you a link that opens on the same numbers, to share with your team.

## The method

- Two-sided z-test on two conversion rates. A winner is named below a 5% chance of seeing such a gap by luck.
- A 95% range for the real difference.
- No winner while a version has fewer than 10 conversions.
- A warning when the visitors are not split evenly (below a 0.1% chance for a half and half test).
- Visitors needed: 95% confidence and 80% power.

Checking every day and stopping at the first good result makes false winners more likely. Choose the number of visitors first.

## How it is made

Three small files, no installation: `logic.js` holds the rules, `page.js` the page and `tests/` the checks. Open `index.html` in a browser, or run the tests with `node --test`.

Personal project, built with Claude (AI-assisted development). The numbers shown at the start are invented.

## Licence

[MIT](LICENSE). The Schibsted Grotesk font has its own [Open Font Licence](https://openfontlicense.org).
