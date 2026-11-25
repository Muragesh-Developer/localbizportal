import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, Circle, Languages, ListChecks, Play, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/site/PageHeader";
import { LEARNING_STEPS } from "@/lib/learning-content";
import { scoreQuiz } from "@/lib/quiz";
import { useLearningProgress } from "@/lib/use-learning-progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Go Online in 5 Steps — Learning Centre | LocalBiz Portal" },
      { name: "description", content: "Free bilingual (English & Hindi) course for shop owners: Udyam & GST, product photos, platforms like ONDC, UPI payments and promotion." },
      { property: "og:title", content: "Go Online in 5 Steps — Learning Centre" },
      { property: "og:description", content: "A free English & Hindi course to take your local business online." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearnPage,
});

type Lang = "en" | "hi";
const UI = {
  en: { checklist: "Checklist", quiz: "Mini quiz", check: "Check answers", complete: "Mark step as complete", completed: "Step completed", next: "Next step", prev: "Previous", pass: "Passed! You can now complete this step.", fail: "Score at least 2 out of 3 to pass. Try again!", progress: "Your progress", learn: "Learning content", watch: "Watch and learn" },
  hi: { checklist: "चेकलिस्ट", quiz: "छोटी प्रश्नोत्तरी", check: "उत्तर जाँचें", complete: "चरण पूरा करें", completed: "चरण पूरा हुआ", next: "अगला चरण", prev: "पिछला", pass: "उत्तीर्ण! अब आप यह चरण पूरा कर सकते हैं।", fail: "उत्तीर्ण होने के लिए 3 में से कम से कम 2 सही करें। फिर कोशिश करें!", progress: "आपकी प्रगति", learn: "सीखने की सामग्री", watch: "देखें और सीखें" },
};

function LearnPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [active, setActive] = useState(1);
  const lp = useLearningProgress();
  const step = LEARNING_STEPS[active - 1]!;
  const sp = lp.get(active);
  const t = UI[lang];
  const doneCount = LEARNING_STEPS.filter((s) => lp.get(s.step).completed).length;
  const pct = Math.round((doneCount / LEARNING_STEPS.length) * 100);

  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    setAnswers(step.quiz.map(() => null));
    setChecked(false);
  }, [active, step.quiz]);
  const result = scoreQuiz(step.quiz, answers);
  const quizPassed = (sp.quiz_score ?? 0) >= 2 || (checked && result.passed);

  async function toggleCheck(i: number) {
    const list = sp.checklist.includes(i) ? sp.checklist.filter((x) => x !== i) : [...sp.checklist, i];
    try {
      await lp.update(active, { checklist: list });
    } catch {
      toast.error("Could not save progress");
    }
  }

  async function checkAnswers() {
    if (answers.some((a) => a === null)) {
      toast.error(lang === "en" ? "Please answer all questions" : "कृपया सभी प्रश्नों के उत्तर दें");
      return;
    }
    setChecked(true);
    if (result.passed && (sp.quiz_score ?? 0) < result.correct) {
      await lp.update(active, { quiz_score: result.correct }).catch(() => toast.error("Could not save progress"));
    }
  }

  async function complete() {
    try {
      await lp.update(active, { completed: true, quiz_score: Math.max(sp.quiz_score ?? 0, result.correct) });
      toast.success(lang === "en" ? `Step ${active} completed!` : `चरण ${active} पूरा हुआ!`);
      if (active < 5) setActive(active + 1);
    } catch {
      toast.error("Could not save progress");
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Learning centre"
        title={lang === "en" ? "Go Online in 5 Steps" : "5 चरणों में ऑनलाइन जाएँ"}
        description={lang === "en" ? "A simple, free course for local business owners — learn, tick the checklist, pass the quiz and complete each step." : "स्थानीय व्यापारियों के लिए आसान, मुफ़्त कोर्स — सीखें, चेकलिस्ट पूरी करें, प्रश्नोत्तरी पास करें और हर चरण पूरा करें।"}
        actions={
          <div className="flex items-center gap-1 rounded-xl border bg-background p-1" role="group" aria-label="Language">
            <Languages className="mx-2 size-4 text-muted-foreground" />
            {(["en", "hi"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={cn("rounded-lg px-3 py-1.5 text-sm font-semibold", lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
                {l === "en" ? "English" : "हिंदी"}
              </button>
            ))}
          </div>
        }
      />
      <div className="container-page grid gap-8 py-10 lg:grid-cols-[300px_1fr]">
        <aside className="grid content-start gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-navy">{t.progress}</span>
              <span className="font-display font-bold text-primary">{pct}%</span>
            </div>
            <Progress value={pct} className="mt-3" />
            <p className="mt-2 text-xs text-muted-foreground">{doneCount} / 5 {lang === "en" ? "steps completed" : "चरण पूरे"}</p>
            {!lp.signedIn && (
              <p className="mt-3 rounded-lg bg-muted p-2 text-xs text-muted-foreground">
                {lang === "en" ? "Progress is saved in this browser. " : "प्रगति इस ब्राउज़र में सहेजी गई है। "}
                <Link to="/auth" className="font-semibold text-primary">{lang === "en" ? "Sign in" : "साइन इन"}</Link>
                {lang === "en" ? " to save it to your account." : " करके खाते में सहेजें।"}
              </p>
            )}
          </div>
          <ol className="grid gap-2">
            {LEARNING_STEPS.map((s) => {
              const done = lp.get(s.step).completed;
              return (
                <li key={s.step}>
                  <button
                    onClick={() => setActive(s.step)}
                    className={cn("flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors", active === s.step ? "border-primary bg-primary-soft" : "bg-background hover:bg-muted")}
                  >
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg font-display text-sm font-bold", done ? "bg-success text-primary-foreground" : active === s.step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                      {done ? <CheckCircle2 className="size-5" /> : s.step}
                    </span>
                    <span>
                      <span className="block text-xs text-muted-foreground">{lang === "en" ? "Step" : "चरण"} {s.step}</span>
                      <span className="block font-semibold text-navy">{s.title[lang]}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {doneCount === 5 && (
            <div className="card-surface flex items-center gap-3 bg-success-soft p-4">
              <Trophy className="size-8 text-success" />
              <p className="text-sm font-semibold text-navy">{lang === "en" ? "Congratulations! You're ready to go online." : "बधाई हो! आप ऑनलाइन जाने के लिए तैयार हैं।"}</p>
            </div>
          )}
        </aside>

        <article className="grid content-start gap-6">
          <div className="card-surface p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="soft">{lang === "en" ? "Step" : "चरण"} {step.step} / 5</Badge>
              {sp.completed && <Badge variant="success"><CheckCircle2 className="size-3" /> {t.completed}</Badge>}
            </div>
            <h2 className="mt-3 text-3xl font-bold text-navy">{step.title[lang]}</h2>
            <p className="mt-3 text-lg text-muted-foreground">{step.summary[lang]}</p>
          </div>

          <div className="card-surface overflow-hidden">
            <div className="flex items-center gap-2 p-6 pb-4 md:px-8">
              <Play className="size-5 text-primary" />
              <h3 className="text-lg font-semibold text-navy">{t.watch}</h3>
            </div>
            <div className="px-6 md:px-8">
              <p className="text-sm font-medium text-muted-foreground">{step.video.title[lang]}</p>
            </div>
            <div className="mt-4 aspect-video w-full bg-navy">
              <iframe
                key={step.video.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${step.video.youtubeId}?rel=0`}
                title={step.video.title[lang]}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full"
              />
            </div>
          </div>

          <div className="card-surface p-6 md:p-8">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-navy"><BookOpen className="size-5 text-primary" /> {t.learn}</h3>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {step.sections.map((sec) => (
                <div key={sec.heading.en} className="rounded-xl bg-muted p-5">
                  <h4 className="font-semibold text-navy">{sec.heading[lang]}</h4>
                  <ul className="mt-3 grid gap-2.5">
                    {sec.points.map((p) => (
                      <li key={p.en} className="flex gap-2 text-sm text-foreground">
                        <Sparkles className="mt-0.5 size-4 shrink-0 text-violet" /> {p[lang]}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="card-surface p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-navy"><ListChecks className="size-5 text-primary" /> {t.checklist}</h3>
              <ul className="mt-4 grid gap-2">
                {step.checklist.map((c, i) => (
                  <li key={c.en}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-muted">
                      <Checkbox checked={sp.checklist.includes(i)} onCheckedChange={() => void toggleCheck(i)} />
                      <span className={cn("text-sm", sp.checklist.includes(i) && "text-muted-foreground line-through")}>{c[lang]}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">{sp.checklist.length} / {step.checklist.length}</p>
            </div>

            <div className="card-surface p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-navy"><Award className="size-5 text-primary" /> {t.quiz}</h3>
              <div className="mt-4 grid gap-5">
                {step.quiz.map((q, qi) => (
                  <fieldset key={q.q.en}>
                    <legend className="text-sm font-semibold text-navy">{qi + 1}. {q.q[lang]}</legend>
                    <div className="mt-2 grid gap-1.5">
                      {q.options.map((o, oi) => {
                        const selected = answers[qi] === oi;
                        const showRight = checked && oi === q.answer;
                        const showWrong = checked && selected && oi !== q.answer;
                        return (
                          <button
                            key={o.en}
                            type="button"
                            onClick={() => { setChecked(false); setAnswers((a) => a.map((x, i) => (i === qi ? oi : x))); }}
                            className={cn(
                              "flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                              showRight ? "border-success bg-success-soft" : showWrong ? "border-destructive bg-destructive/10" : selected ? "border-primary bg-primary-soft" : "hover:bg-muted",
                            )}
                          >
                            {selected ? <CheckCircle2 className="size-4 text-primary" /> : <Circle className="size-4 text-muted-foreground" />} {o[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
                <Button variant="soft" onClick={() => void checkAnswers()}>{t.check}</Button>
                {checked && (
                  <p className={cn("rounded-lg p-3 text-sm font-medium", result.passed ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
                    {result.correct}/{result.total} — {result.passed ? t.pass : t.fail}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" disabled={active === 1} onClick={() => setActive(active - 1)}><ArrowLeft /> {t.prev}</Button>
            <div className="flex gap-2">
              {sp.completed ? (
                active < 5 && <Button onClick={() => setActive(active + 1)}>{t.next} <ArrowRight /></Button>
              ) : (
                <Button variant="success" disabled={!quizPassed} onClick={() => void complete()} title={quizPassed ? "" : t.fail}>
                  <CheckCircle2 /> {t.complete}
                </Button>
              )}
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
