# VoltWay GRC

An interactive companion to a GRC (governance, risk and compliance) course project. VoltWay Egypt is a **fictional** electric car charging company, and the site turns its risk register and ISO/IEC 27001:2022 Statement of Applicability into something you can play with.

English and Arabic, on phones, tablets and large screens.

![The budget game](docs/screenshot.png)

## What is in it

| Page | What it does |
| --- | --- |
| **Budget** | Buy fixes with a limited budget, run the year and lower the loss. Has three difficulty levels and turns your choice into a letter to the board. |
| **Stories** | Three animated attacks, each played without protection and then with the project's controls in place. |
| **Breach** | Six decisions against a 72-hour reporting deadline. |
| **Controller** | Change controls and risks in a demo Google Sheet and see its figures update. Without a sheet, changes stay on the visitor's device. |
| **Details** | The company profile, 52 risks, 93 controls, readiness figures, and dates in the plan that contradict each other. |

## Run it

There is nothing to install or build. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Add `?lang=ar` or `?lang=en` to the address to open a specific language.

## Publish on GitHub Pages

1. Push the files to the `main` branch, with `index.html` at the top level.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Files

```text
index.html          page structure, in English
css/style.css       styles, device layouts and right-to-left rules
assets/scene.svg    background street scene
js/data.js          risks and controls from the project workbook
js/i18n/ar.js       Arabic text, keyed by the English text
js/common.js        language, formatting and shared helpers
js/project.js       the Details pages
js/router.js        page switching
js/game.js          budget game
js/breach.js        breach challenge
js/stories.js       animated stories
js/config.js        address of the demo sheet
js/control.js       the Controller page
google-sheet/       Apps Script for the demo sheet, with setup steps
js/main.js          start-up and the language button
```

To change text, edit the English in `index.html` or the matching `js` file, then update the same key in `js/i18n/ar.js`.

To change the game's prices, edit `FIXES` in `js/game.js`. The best answer is recalculated automatically.

## Connect the Controller to a sheet

Follow [google-sheet/README.md](google-sheet/README.md), then put the web app address in `js/config.js`. Always use a demo copy, because anyone who opens the site can change it.

## About the numbers

- Risks, scores, owners, dates and controls come from the project workbook dated 2 December 2026.
- In the budget game, the loss is impact in EGP × events per year, based on the project's scales. Fix prices and budgets are invented for the game.
- The stories and the breach challenge are fictional. The legal deadlines are as written in the project and need a lawyer's confirmation.

Built with plain HTML, CSS and JavaScript. Fonts are loaded from Google Fonts.
