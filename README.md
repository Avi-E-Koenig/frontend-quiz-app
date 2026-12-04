# Frontend Mentor - Frontend quiz app solution

This is a solution to the [Frontend quiz app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/frontend-quiz-app-BE7xkzXQnU). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Decisions the design left open](#decisions-the-design-left-open)
  - [What I learned](#what-i-learned)
  - [What tripped me up](#what-tripped-me-up)
  - [Known trade-offs](#known-trade-offs)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A quiz on HTML, CSS, JavaScript or Accessibility: ten questions, four answers each, feedback after every answer and a score at the end. It has a light and a dark theme.

### The challenge

Users should be able to:

- Select a quiz subject
- Select a single answer from each question from a choice of four
- See an error message when trying to submit an answer without making a selection
- See if they have made a correct or incorrect choice when they submit an answer
- Move on to the next question after seeing the question result
- See a completed state with the score after the final question
- Play again to choose another subject
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Navigate the entire app only using their keyboard
- **Bonus**: Change the app's theme between light and dark

### Screenshot

![Quiz app at desktop width: an Accessibility question answered wrongly, with the right answer marked](./screenshot.jpg)

<img src="./screenshot-mobile-dark.jpg" alt="The same question on a 375px phone in the dark theme" width="375">

### Links

- Solution URL: [Frontend quiz app on Frontend Mentor](https://www.frontendmentor.io/solutions/frontend-quiz-app-with-sass-typescript-native-radios-and-dark-mode-1dYiUPkkI9)
- Repository URL: [github.com/Avi-E-Koenig/frontend-quiz-app](https://github.com/Avi-E-Koenig/frontend-quiz-app)
- Live Site URL: [avi-e-koenig.github.io/frontend-quiz-app](https://avi-e-koenig.github.io/frontend-quiz-app/)

## My process

Colours, type, spacing and every answer state (default, hover and selected, correct, incorrect, revealed answer) come from the Figma file and its component sheet. The layout was compared with the Figma frames at 375px, 768px and 1440px, in both themes.

### Built with

- Semantic HTML5: one page with three screens shown and hidden with `hidden`; the answers are a `<form>` with native radio buttons in a `<fieldset>`; a native `<progress>` bar
- Sass (modules and tokens), with CSS custom properties for the two themes
- TypeScript in strict mode, compiled to ES modules, with no framework
- `fetch` for the supplied `data.json`
- The self-hosted Rubik variable fonts from the starter files
- Node's built-in test runner (`node:test`) for the quiz logic
- GitHub Actions to build, test and deploy to GitHub Pages

### Running it locally

The compiled CSS and JS go to `build/`, which the supplied `.gitignore` already ignores, so build them first. The page loads ES modules and fetches `data.json`, which browsers block on `file://`, so it needs a local server:

```bash
npm ci
npm run build
npm run serve
```

`npm test` compiles the TypeScript and runs `tests/quiz.test.mjs`: 9 tests covering the real `data.json`, rejecting broken data (including a question without exactly four options, since the page has four answer cards), scoring right and wrong answers, ignoring a second submit, moving through to the end, and the theme choice. The deploy workflow runs them before publishing.

`npm run build` compiles `scss/main.scss` to `build/css/main.css`, and `src/*.ts` to `build/js/*.js` with `tsc --target ES2022 --lib ES2022,DOM,DOM.Iterable --outDir build/js` (the same settings as `tsconfig.json`).

### Decisions the design left open

- **An answer can't be changed once submitted.** The radio buttons are disabled and focus moves to the button, which now reads "Next Question".
- **The last question's button reads "See Results"**, since there is no next question.
- **The error goes away as soon as an answer is picked.**
- **Subject buttons get the answers' purple border on hover.** The Figma file shows no hover for them; this is the one hover I added.
- **The theme follows the system setting** until the switch is used; the choice is then saved in `localStorage`. The dark colours apply from CSS before the script runs, so there is no flash of the light theme.

### What I learned

**Three files, three jobs.** `quiz.ts` holds the rules as pure functions: `startQuiz`, `submitAnswer` and `nextQuestion` take a state and return a new one, with a `phase` of `answering`, `answered` or `complete`. `view.ts` owns every element and only shows what it is told. `main.ts` connects them. The same form submit either submits the answer or moves on, depending on the phase:

```ts
function handleQuestionSubmit(event: SubmitEvent): void {
  event.preventDefault();
  if (!state) return;
  if (state.phase === "answering") handleSubmitAnswer(state);
  else handleNext(state);
}
```

**`textContent`, never `innerHTML`, for the questions.** Several answers in `data.json` are markup themselves, such as `<html>` or `<a>`. Inserted as HTML they would disappear or become real elements.

**Native radios do the keyboard work.** Arrow keys move between answers, Space picks one and Enter submits the form. The radio inputs are hidden visually but stay in the accessibility tree, and the card styles come from `:has()`:

```scss
.option:has(:checked) {
  border-color: $purple-600;
}

.option:has(:focus-visible) {
  outline: 3px solid $purple-600;
  outline-offset: 3px;
}
```

**Focus follows the screen.** When the screen changes, focus moves to its heading (`tabindex="-1"`), so a screen reader reads the new question and keyboard users continue from there. A visually hidden `role="status"` line announces "Correct!" or "Incorrect. The answer is …", since colour and icons alone don't say it, and then "You scored 8 out of 10." on the score screen.

**Two themes without a flash.** The colours that change are custom properties. Dark applies when the switch says so, or when the system prefers dark and the user hasn't chosen light:

```scss
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    @include dark;
  }
}

:root[data-theme="dark"] {
  @include dark;
}
```

### What tripped me up

- **The desktop column gap.** The question screen sets `gap: 32px` for its rows, and the `gap` shorthand quietly reset the 128px column gap from the shared screen layout. The options ended up next to the question text; comparing with the Figma frame showed it.
- **`display: contents` and grid placement.** The answers, button and error sit in one wrapper so they read in order on mobile. On desktop the wrapper is `display: contents`, so its children become grid items, but a `.screen > *` selector doesn't match them; the button landed in the left column until the selector included them.
- **Long answers wrapped too early.** The empty slot for the correct/incorrect icon took space on every card. It now only exists once an answer is marked, and wrapped answers get a 1.2 line height.
- **The tablet start screen sits 16px higher** in Figma than the other tablet screens, because its header has no subject badge. A `:has()` rule matches it.

### Known trade-offs

I kept the design's colours. Ratios measured against WCAG AA:

- White text on the hover purple of the submit button: 2.24:1.
- White letter on the green (correct) chip: 1.86:1, and on the red (incorrect) chip: 3.48:1. The result is also shown by the border, the icon and the screen-reader announcement.
- Red error text on the page: 3.22:1 (light) and 3.11:1 (dark). That passes as large text at 24px on tablet and desktop, but not at 18px on mobile.
- The green check icon on white: 1.89:1.
- The purple focus ring on the dark page: 2.21:1 (4.54:1 on the light page).

### Continued development

- Tests for the DOM side (`main.ts` and `view.ts`), for example with Playwright, alongside the unit tests for the pure logic.
- Test with a real screen reader (NVDA and VoiceOver), not only in scripted checks.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose Sass and TypeScript and the dark theme bonus, keeping the design's look as the priority. Claude read the values and states from the Figma file, made the calls listed under "Decisions the design left open", and drafted the markup, Sass, TypeScript, tests and this README.
- Scripted checks compared each screen with the Figma frames at three widths in both themes, played through a quiz with the keyboard alone in Chromium, Firefox and WebKit, and ran a sweep from 320px to 1920px with zoom, landscape phones and 200% text.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
