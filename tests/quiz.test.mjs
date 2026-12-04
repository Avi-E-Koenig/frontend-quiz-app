// Run with `npm test`: compiles src/ and tests the pure functions in build/js/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  currentQuestion,
  isLastQuestion,
  nextQuestion,
  parseQuizzes,
  startQuiz,
  submitAnswer,
} from "../build/js/quiz.js";
import { initialTheme } from "../build/js/theme.js";

const quiz = {
  title: "Test",
  icon: "./icon.svg",
  questions: [
    { question: "One?", options: ["a", "b", "c", "d"], answer: "a" },
    { question: "Two?", options: ["e", "f", "g", "h"], answer: "h" },
  ],
};

test("parses the challenge's data.json", async () => {
  const data = JSON.parse(await readFile("data.json", "utf8"));
  const quizzes = parseQuizzes(data);
  assert.deepEqual(
    quizzes.map((q) => q.title),
    ["HTML", "CSS", "JavaScript", "Accessibility"],
  );
  for (const q of quizzes) assert.equal(q.questions.length, 10);
});

test("rejects data with a missing or broken quiz list", () => {
  assert.throws(() => parseQuizzes(null));
  assert.throws(() => parseQuizzes({}));
  assert.throws(() => parseQuizzes({ quizzes: [] }));
  const badAnswer = structuredClone(quiz);
  badAnswer.questions[0].answer = "not an option";
  assert.throws(() => parseQuizzes({ quizzes: [badAnswer] }));
});

test("rejects a question without exactly four options", () => {
  const three = structuredClone(quiz);
  three.questions[0].options.pop();
  assert.throws(() => parseQuizzes({ quizzes: [three] }));
  const five = structuredClone(quiz);
  five.questions[0].options.push("e");
  assert.throws(() => parseQuizzes({ quizzes: [five] }));
});

test("starts at the first question with no score", () => {
  const state = startQuiz(quiz);
  assert.equal(currentQuestion(state).question, "One?");
  assert.equal(state.score, 0);
  assert.equal(state.phase, "answering");
});

test("counts a correct answer once and ignores a second submit", () => {
  let state = submitAnswer(startQuiz(quiz), "a");
  assert.equal(state.score, 1);
  assert.equal(state.phase, "answered");
  state = submitAnswer(state, "a");
  assert.equal(state.score, 1);
});

test("a wrong answer leaves the score unchanged", () => {
  const state = submitAnswer(startQuiz(quiz), "b");
  assert.equal(state.score, 0);
  assert.equal(state.phase, "answered");
});

test("next does nothing before an answer is submitted", () => {
  const state = startQuiz(quiz);
  assert.equal(nextQuestion(state), state);
});

test("moves through the questions, then completes", () => {
  let state = nextQuestion(submitAnswer(startQuiz(quiz), "a"));
  assert.equal(state.index, 1);
  assert.equal(isLastQuestion(state), true);
  state = nextQuestion(submitAnswer(state, "h"));
  assert.equal(state.phase, "complete");
  assert.equal(state.score, 2);
});

test("theme: a saved choice wins, otherwise the system preference", () => {
  assert.equal(initialTheme("light", true), "light");
  assert.equal(initialTheme("dark", false), "dark");
  assert.equal(initialTheme(null, true), "dark");
  assert.equal(initialTheme("purple", false), "light");
});
