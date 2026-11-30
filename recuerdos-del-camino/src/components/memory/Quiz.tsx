"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";

type Q = { q: string; options: string[]; answer: number; explain?: string };

export function Quiz({ questions }: { questions: Q[] }) {
  const t = useTranslations("memory.quiz");
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const done = picked.every((p) => p != null);
  const score = picked.filter((p, i) => p === questions[i].answer).length;
  return (
    <div className="space-y-4">
      {questions.map((q, qi) => (
        <fieldset key={qi} className="rounded-2xl border border-navy-100 p-4">
          <legend className="px-1 font-display font-bold">
            {qi + 1}. {q.q}
          </legend>
          <div className="mt-2 grid gap-2">
            {q.options.map((o, oi) => {
              const chosen = picked[qi] === oi;
              const answered = picked[qi] != null;
              const correct = oi === q.answer;
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={answered}
                  onClick={() => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))}
                  aria-pressed={chosen}
                  className={`rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    answered && correct
                      ? "border-moss bg-moss-100 text-navy"
                      : answered && chosen
                        ? "border-danger bg-danger-100"
                        : "border-navy-100 hover:border-navy hover:bg-navy-50"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {picked[qi] != null && (
            <p className="mt-2 text-sm font-semibold" role="status">
              {picked[qi] === q.answer ? t("correct") : t("wrong", { answer: q.options[q.answer] })} {q.explain}
            </p>
          )}
        </fieldset>
      ))}
      {done && (
        <div className="flex items-center justify-between rounded-2xl bg-sun-100 p-4">
          <p className="font-display font-extrabold">{t("score", { score, total: questions.length })}</p>
          <button type="button" onClick={() => setPicked(questions.map(() => null))} className="rounded-full bg-white px-4 py-2 text-sm font-bold">
            {t("retry")}
          </button>
        </div>
      )}
    </div>
  );
}
