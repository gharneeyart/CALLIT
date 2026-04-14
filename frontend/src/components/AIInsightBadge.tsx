import { useState } from "react";
import { Prediction, AIInsight, Side, PredictionState } from "../types";
import { analysePrediction } from "../ai/gemini";
import { GEMINI_API_KEY } from "../lib/constants";

interface AIInsightBadgeProps {
  prediction: Prediction;
}

export function AIInsightBadge({ prediction }: AIInsightBadgeProps) {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);

  if (!GEMINI_API_KEY) return null;
  if (prediction.state !== PredictionState.OPEN) return null;

  const load = async () => {
    if (insight || loading) { setRevealed(true); return; }
    setLoading(true);
    setRevealed(true);
    try {
      const data = await analysePrediction(prediction);
      setInsight(data);
    } finally {
      setLoading(false);
    }
  };

  const sentimentClass = {
    bullish_yes: "border-[color:var(--color-ui-primary)]/25 bg-[color:var(--color-ui-primary)]/8 text-[color:var(--color-ui-primary)]",
    bullish_no: "border-[color:var(--color-ui-gold)]/25 bg-[color:var(--color-ui-gold)]/8 text-[color:var(--color-ui-gold)]",
    neutral: "border-[color:var(--color-ui-border)] bg-black/20 text-[color:var(--color-ui-muted)]",
  }[insight?.sentiment ?? "neutral"];

  return (
    <div>
      {!revealed ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); load(); }}
          className="flex items-center gap-2 text-[0.6875rem] text-[color:var(--color-ui-faint)] hover:text-[color:var(--color-ui-primary)] transition-colors font-data"
        >
          <span className="h-5 w-5 rounded-md border border-white/[0.1] flex items-center justify-center text-[9px] text-zinc-600">
            +
          </span>
          Insight
        </button>
      ) : loading ? (
        <div className="flex items-center gap-2 text-[10px] text-zinc-600 font-data">
          <span className="h-4 w-4 rounded-full border border-[color:var(--color-ui-border)] border-t-[color:var(--color-ui-primary)] animate-spin" />
          Analysing…
        </div>
      ) : insight ? (
        <div
          className={`rounded-lg border px-3 py-3 text-[11px] leading-relaxed ${sentimentClass}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="font-semibold tracking-wide uppercase text-[10px]">
              {insight.suggestedSide === Side.YES ? "Lean yes" : "Lean no"}
            </span>
            <span className="text-zinc-500 font-data text-[10px]">{insight.confidence}%</span>
          </div>
          <p className="opacity-90">{insight.summary}</p>
          {insight.reasoning && (
            <p className="mt-2 text-zinc-500 text-[10px] leading-relaxed">{insight.reasoning}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
