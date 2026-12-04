// Everything that touches the page. main.ts decides what to show; this module
// shows it. Elements are queried once, here.
import type { Question, Quiz } from "./quiz.js";
import type { Theme } from "./theme.js";

export type ScreenName = "menu" | "question" | "score";

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} in index.html`);
  return element as T;
}

const screens: Record<ScreenName, HTMLElement> = {
  menu: byId("menu"),
  question: byId("question"),
  score: byId("score"),
};
const screenHeadings: Record<ScreenName, HTMLElement> = {
  menu: byId("menu-title"),
  question: byId("question-text"),
  score: byId("score-title"),
};

const subjectList = byId<HTMLUListElement>("subject-list");
const subjectTemplate = byId<HTMLTemplateElement>("subject-template");
const loadError = byId("load-error");
const headerSubject = byId("header-subject");
const scoreSubject = byId("score-subject");

export const questionForm = byId<HTMLFormElement>("question");
const questionCount = byId("question-count");
const questionText = screenHeadings.question;
const questionProgress = byId<HTMLProgressElement>("question-progress");
const options = [...questionForm.querySelectorAll<HTMLElement>(".option")];
const optionInputs = options.map((option) =>
  option.querySelector<HTMLInputElement>(".option__input")!,
);
const optionTexts = options.map((option) =>
  option.querySelector<HTMLElement>(".option__text")!,
);
const questionButton = byId<HTMLButtonElement>("question-button");
const answerError = questionForm.querySelector<HTMLElement>(".error__message")!;

export const playAgainButton = byId<HTMLButtonElement>("play-again");
const scoreNumber = byId("score-number");
const scoreOutOf = scoreSubject.parentElement!.querySelector(".score__out-of")!;

export const themeSwitch = byId<HTMLInputElement>("theme-switch");
const status = byId("status");

// Shows one screen and moves focus to its heading, so screen readers start there
export function showScreen(name: ScreenName): void {
  for (const [screenName, screen] of Object.entries(screens)) {
    screen.hidden = screenName !== name;
  }
  headerSubject.hidden = name === "menu";
  screenHeadings[name].focus();
}

// One button per quiz, from data.json. data-index ties each button to its
// quiz, so the click handler doesn't depend on the displayed title
export function renderSubjects(
  quizzes: Quiz[],
  onPick: (event: MouseEvent) => void,
): void {
  quizzes.forEach((quiz, index) => {
    const item = subjectTemplate.content.cloneNode(true) as DocumentFragment;
    const button = item.querySelector<HTMLButtonElement>("button")!;
    button.dataset.index = String(index);
    fillSubject(button, quiz);
    button.addEventListener("click", onPick);
    subjectList.append(item);
  });
}

export function showLoadError(): void {
  loadError.hidden = false;
}

// Icon, tinted background (via data-subject) and name
function fillSubject(element: HTMLElement, quiz: Quiz): void {
  element.dataset.subject = quiz.title;
  element.querySelector("img")!.src = quiz.icon;
  element.querySelector(".subject__name")!.textContent = quiz.title;
}

export function setSubject(quiz: Quiz): void {
  fillSubject(headerSubject, quiz);
  fillSubject(scoreSubject, quiz);
}

// Answers go in with textContent: several contain markup such as <html>
export function renderQuestion(
  question: Question,
  index: number,
  total: number,
): void {
  questionCount.textContent = `Question ${index + 1} of ${total}`;
  questionText.textContent = question.question;
  questionProgress.max = total;
  questionProgress.value = index + 1;

  options.forEach((option, i) => {
    const text = question.options[i] ?? "";
    option.hidden = text === "";
    delete option.dataset.result;
    optionInputs[i]!.value = text;
    optionInputs[i]!.checked = false;
    optionInputs[i]!.disabled = false;
    optionTexts[i]!.textContent = text;
  });

  delete questionForm.dataset.answered;
  questionButton.textContent = "Submit Answer";
  showAnswerError(false);
}

export function readChoice(): string | null {
  const choice = new FormData(questionForm).get("answer");
  return typeof choice === "string" ? choice : null;
}

export function showAnswerError(visible: boolean): void {
  answerError.hidden = !visible;
}

// Marks the choice right or wrong, shows the correct answer and locks the options
export function showResult(
  choice: string,
  answer: string,
  isLast: boolean,
): void {
  options.forEach((option, i) => {
    const value = optionInputs[i]!.value;
    if (value === choice) {
      option.dataset.result = choice === answer ? "correct" : "incorrect";
    } else if (value === answer) {
      option.dataset.result = "answer";
    }
    optionInputs[i]!.disabled = true;
  });

  questionForm.dataset.answered = "";
  questionButton.textContent = isLast ? "See Results" : "Next Question";
  // The focused radio was just disabled; keep keyboard users on the button
  questionButton.focus();
}

export function showScore(score: number, total: number): void {
  scoreNumber.textContent = String(score);
  scoreOutOf.textContent = `out of ${total}`;
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  themeSwitch.checked = theme === "dark";
}

// Read out by screen readers through the visually hidden role="status" line
export function announce(message: string): void {
  status.textContent = message;
}
