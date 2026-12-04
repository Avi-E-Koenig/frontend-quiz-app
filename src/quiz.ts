// Pure quiz logic: no DOM, so it can be tested with node:test.

export interface Question {
  question: string;
  options: string[];
  answer: string;
}

export interface Quiz {
  title: string;
  icon: string;
  questions: Question[];
}

export type Phase = "answering" | "answered" | "complete";

export interface QuizState {
  quiz: Quiz;
  index: number;
  score: number;
  phase: Phase;
}

const isString = (value: unknown): value is string => typeof value === "string";

// The page has four answer cards (A–D), so every question needs exactly four
export const OPTIONS_PER_QUESTION = 4;

function isQuestion(value: unknown): value is Question {
  if (typeof value !== "object" || value === null) return false;
  const { question, options, answer } = value as Record<string, unknown>;
  return (
    isString(question) &&
    Array.isArray(options) &&
    options.length === OPTIONS_PER_QUESTION &&
    options.every(isString) &&
    isString(answer) &&
    options.includes(answer)
  );
}

function isQuiz(value: unknown): value is Quiz {
  if (typeof value !== "object" || value === null) return false;
  const { title, icon, questions } = value as Record<string, unknown>;
  return (
    isString(title) &&
    isString(icon) &&
    Array.isArray(questions) &&
    questions.length > 0 &&
    questions.every(isQuestion)
  );
}

// Checks the shape of data.json; throws so the caller shows the load error
export function parseQuizzes(data: unknown): Quiz[] {
  const quizzes = (data as { quizzes?: unknown } | null)?.quizzes;
  if (
    !Array.isArray(quizzes) ||
    quizzes.length === 0 ||
    !quizzes.every(isQuiz)
  ) {
    throw new Error("data.json does not contain a valid list of quizzes");
  }
  return quizzes;
}

export function startQuiz(quiz: Quiz): QuizState {
  return { quiz, index: 0, score: 0, phase: "answering" };
}

export function currentQuestion(state: QuizState): Question {
  const question = state.quiz.questions[state.index];
  if (!question) throw new Error(`No question at index ${state.index}`);
  return question;
}

export function isLastQuestion(state: QuizState): boolean {
  return state.index === state.quiz.questions.length - 1;
}

// Locks in a choice. Returns the same state if the question was already answered
export function submitAnswer(state: QuizState, choice: string): QuizState {
  if (state.phase !== "answering") return state;
  const correct = choice === currentQuestion(state).answer;
  return {
    ...state,
    score: correct ? state.score + 1 : state.score,
    phase: "answered",
  };
}

// Moves on after the result was shown: the next question, or the score
export function nextQuestion(state: QuizState): QuizState {
  if (state.phase !== "answered") return state;
  if (isLastQuestion(state)) return { ...state, phase: "complete" };
  return { ...state, index: state.index + 1, phase: "answering" };
}
