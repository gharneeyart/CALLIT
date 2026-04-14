import { useState } from "react";
import { Prediction, PredictionState, Side } from "../types";
import {
  formatHSK,
  poolPercentages,
  stateLabel,
  questionTypeLabel,
} from "../lib/contract";
import { useCountdown } from "../hooks/useCountdown";
import { StakeModal } from "./StakeModal";
import { AIInsightBadge } from "./AIInsightBadge";

interface PredictionCardProps {
  prediction: Prediction;
  onResolved: () => void;
}

export function PredictionCard({ prediction: p, onResolved }: PredictionCardProps) {
  const [showStakeModal, setShowStakeModal] = useState(false);
  const { display, urgent, expired } = useCountdown(p.deadline);
  const { yes, no } = poolPercentages(p);
  const total = p.yesPool + p.noPool;
  const isOpen = p.state === PredictionState.OPEN && !expired;

  return (
    <>
      <article
        className="ui-card-market cursor-pointer flex flex-col gap-5"
        onClick={() => isOpen && setShowStakeModal(true)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {isOpen ? (
              <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[color:var(--color-ui-primary)] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-ui-primary)] animate-pulse" />
                Live
              </span>
            ) : (
              <span className="text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[color:var(--color-ui-faint)]">
                {stateLabel(p.state)}
              </span>
            )}
            <span className="text-[0.625rem] px-2 py-0.5 rounded-md bg-black/30 text-[color:var(--color-ui-muted)]">
              {questionTypeLabel(p.questionType)}
            </span>
          </div>
          <time
            className={`font-data text-[0.75rem] tabular-nums shrink-0 ${
              expired ? "text-[color:var(--color-ui-faint)]" : urgent ? "text-[color:var(--color-ui-gold)]" : "text-[color:var(--color-ui-muted)]"
            }`}
          >
            {expired ? "Ended" : display}
          </time>
        </div>

        <h2 className="font-serif-display text-lg leading-snug font-semibold text-[color:var(--color-ui-text)] text-balance">
          {p.question}
        </h2>

        <div className="space-y-2">
          <div className="flex justify-between text-[0.6875rem] font-medium uppercase tracking-wide">
            <span className="text-[color:var(--color-ui-primary)]">Yes {yes}%</span>
            <span className="text-[color:var(--color-ui-faint)] tabular-nums font-data normal-case tracking-normal">
              {formatHSK(total)}
            </span>
            <span className="text-[color:var(--color-ui-gold)]">No {no}%</span>
          </div>
          <div className="ui-bar">
            <div className="ui-bar-yes" style={{ width: `${yes}%` }} />
            <div className="ui-bar-no" style={{ width: `${no}%` }} />
          </div>
          <div className="flex justify-between font-data text-[0.6875rem] text-[color:var(--color-ui-faint)]">
            <span>{formatHSK(p.yesPool)}</span>
            <span>{formatHSK(p.noPool)}</span>
          </div>
        </div>

        <AIInsightBadge prediction={p} />

        {p.state === PredictionState.RESOLVED && (
          <div
            className={`text-center py-2 rounded-lg text-[0.6875rem] font-semibold uppercase tracking-[0.08em] ${
              p.outcome === Side.YES
                ? "bg-[color:var(--color-ui-primary)]/10 text-[color:var(--color-ui-primary)]"
                : "bg-[color:var(--color-ui-gold)]/10 text-[color:var(--color-ui-gold)]"
            }`}
          >
            Outcome · {p.outcome === Side.YES ? "Yes" : "No"}
          </div>
        )}

        {isOpen && (
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              className="ui-btn-primary flex-1 !text-[0.625rem]"
              onClick={(e) => {
                e.stopPropagation();
                setShowStakeModal(true);
              }}
            >
              Trade
            </button>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-[color:var(--color-ui-border)] font-data text-[0.6875rem] text-[color:var(--color-ui-faint)]">
          <span>
            {p.creator.slice(0, 6)}…{p.creator.slice(-4)}
          </span>
          <span>#{p.id.toString()}</span>
        </div>
      </article>

      {showStakeModal && (
        <StakeModal
          prediction={p}
          onClose={() => setShowStakeModal(false)}
          onSuccess={() => {
            setShowStakeModal(false);
            onResolved();
          }}
        />
      )}
    </>
  );
}
