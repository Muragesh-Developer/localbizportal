import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";

export type StepProgress = { completed: boolean; quiz_score: number | null; checklist: number[] };
type ProgressMap = Record<number, StepProgress>;

const LOCAL_KEY = "localbiz-learning-v1";
const EMPTY: StepProgress = { completed: false, quiz_score: null, checklist: [] };

/** Saves learning progress to the database when signed in, otherwise in this browser. */
export function useLearningProgress() {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<ProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    (async () => {
      if (user) {
        const { data } = await supabase.from("learning_progress").select("*").eq("user_id", user.id);
        if (!active) return;
        const map: ProgressMap = {};
        for (const row of data ?? []) {
          map[row.step] = {
            completed: row.completed,
            quiz_score: row.quiz_score,
            checklist: Array.isArray(row.checklist) ? (row.checklist as number[]) : [],
          };
        }
        setProgress(map);
      } else {
        try {
          setProgress(JSON.parse(localStorage.getItem(LOCAL_KEY) ?? "{}") as ProgressMap);
        } catch {
          setProgress({});
        }
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const update = useCallback(
    async (step: number, patch: Partial<StepProgress>) => {
      const next: StepProgress = { ...EMPTY, ...progress[step], ...patch };
      const map = { ...progress, [step]: next };
      setProgress(map);
      if (!user) localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
      if (user) {
        const { error } = await supabase.from("learning_progress").upsert({
          user_id: user.id,
          step,
          completed: next.completed,
          quiz_score: next.quiz_score,
          checklist: next.checklist,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }
    },
    [user, progress],
  );

  const get = (step: number): StepProgress => progress[step] ?? EMPTY;
  return { get, update, loading, signedIn: Boolean(user) };
}
