export type QuizQuestion = {
  q: { en: string; hi: string };
  options: { en: string; hi: string }[];
  answer: number;
};

/** A learner passes a step's quiz by answering at least 2 out of 3 questions correctly. */
export const PASS_RATIO = 2 / 3;

export function scoreQuiz(questions: QuizQuestion[], answers: (number | null | undefined)[]) {
  const correct = questions.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
  const total = questions.length;
  return { correct, total, passed: total > 0 && correct / total >= PASS_RATIO - 1e-9 };
}
