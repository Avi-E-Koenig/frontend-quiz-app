// Decides what happens on each action; the page itself is handled by view.ts.
import {
  currentQuestion,
  isLastQuestion,
  nextQuestion,
  parseQuizzes,
  startQuiz,
  submitAnswer,
  type Quiz,
  type QuizState,
} from "./quiz.js";
import { initialTheme, type Theme } from "./theme.js";
import * as view from "./view.js";

const THEME_KEY = "frontend-quiz-theme";

let quizzes: Quiz[] = [];
let state: QuizState | null = null;

async function loadQuizzes(): Promise<Quiz[]> {
  const response = await fetch("./data.json");
  if (!response.ok) throw new Error(`data.json: HTTP ${response.status}`);
  return parseQuizzes(await response.json());
}

function showCurrentQuestion(current: QuizState): void {
  view.renderQuestion(
    currentQuestion(current),
    current.index,
    current.quiz.questions.length,
  );
}

function handlePickSubject(event: MouseEvent): void {
  const button = event.currentTarget as HTMLButtonElement;
  const quiz = quizzes[Number(button.dataset.index)];
  if (!quiz) return;

  state = startQuiz(quiz);
  view.setSubject(quiz);
  showCurrentQuestion(state);
  view.showScreen("question");
}

function handleSubmitAnswer(current: QuizState): void {
  const choice = view.readChoice();
  if (choice === null) {
    view.showAnswerError(true);
    return;
  }

  state = submitAnswer(current, choice);
  const { answer } = currentQuestion(state);
  view.showResult(choice, answer, isLastQuestion(state));
  view.announce(
    choice === answer ? "Correct!" : `Incorrect. The answer is ${answer}.`,
  );
}

function handleNext(current: QuizState): void {
  state = nextQuestion(current);
  view.announce("");

  if (state.phase === "complete") {
    const total = state.quiz.questions.length;
    view.showScore(state.score, total);
    view.showScreen("score");
    view.announce(`You scored ${state.score} out of ${total}.`);
    return;
  }
  showCurrentQuestion(state);
  view.showScreen("question");
}

// One button: submits the answer, then moves on
function handleQuestionSubmit(event: SubmitEvent): void {
  event.preventDefault();
  if (!state) return;
  if (state.phase === "answering") handleSubmitAnswer(state);
  else handleNext(state);
}

function handleAnswerChange(): void {
  view.showAnswerError(false);
}

function handlePlayAgain(): void {
  state = null;
  view.showScreen("menu");
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked (private mode); the theme still applies
  }
}

function readSavedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function handleThemeChange(): void {
  const theme: Theme = view.themeSwitch.checked ? "dark" : "light";
  view.applyTheme(theme);
  saveTheme(theme);
}

async function init(): Promise<void> {
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  view.applyTheme(initialTheme(readSavedTheme(), prefersDark));
  view.themeSwitch.addEventListener("change", handleThemeChange);

  view.questionForm.addEventListener("submit", handleQuestionSubmit);
  view.questionForm.addEventListener("change", handleAnswerChange);
  view.playAgainButton.addEventListener("click", handlePlayAgain);

  try {
    quizzes = await loadQuizzes();
    view.renderSubjects(quizzes, handlePickSubject);
  } catch (error) {
    console.error(error);
    view.showLoadError();
  }
}

init();
