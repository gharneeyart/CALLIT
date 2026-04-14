import { useState, useEffect } from "react";
import { usePredictions } from "../hooks/usePredictions";
import { ContractConfigHint } from "../components/ContractConfigHint";
import { Prediction, PredictionState, Side } from "../types";
import { formatHSK } from "../lib/contract";
import { generateLeaderboardNarrative } from "../ai/gemini";

interface Winner {
  address: string;
  totalWon: bigint;
  wins: number;
  predictions: bigint[];
}

function buildLeaderboard(predictions: Prediction[]): Winner[] {
  const map = new Map<string, Winner>();

  for (const p of predictions) {
    if (p.state !== PredictionState.RESOLVED) continue;
    const winPool = p.outcome === Side.YES ? p.yesPool : p.noPool;
    const totalPool = p.yesPool + p.noPool;
    const addr = p.creator.toLowerCase();
    const existing = map.get(addr) ?? { address: p.creator, totalWon: 0n, wins: 0, predictions: [] };
    existing.wins += 1;
    existing.totalWon += totalPool;
    existing.predictions.push(p.id);
    map.set(addr, existing);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.totalWon > b.totalWon ? -1 : 1
  );
}

export function LeaderboardPage() {
  const { predictions, loading, error } = usePredictions(10000);
  const [narrative, setNarrative] = useState("");
  const leaderboard = buildLeaderboard(predictions);

  useEffect(() => {
    if (leaderboard.length === 0) return;
    const top = leaderboard.slice(0, 5).map((w) => ({
      address: w.address,
      totalWon: parseFloat(formatHSK(w.totalWon).replace(" HSK", "")).toFixed(3),
      wins: w.wins,
    }));
    generateLeaderboardNarrative(top).then(setNarrative);
  }, [leaderboard.length]);

  return (
    <div className="space-y-10 max-w-2xl mx-auto">
      {error && (
        <div className="ui-alert text-center">
          <p className="text-sm text-red-100/90 font-data whitespace-pre-wrap">{error}</p>
          <ContractConfigHint error={error} />
        </div>
      )}

      <div className="text-center space-y-3">
        <h1 className="ui-title">Leaderboard</h1>
        {narrative && (
          <p className="ui-subtitle mx-auto">
            {narrative}
          </p>
        )}
      </div>

      {loading && leaderboard.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 ui-shimmer" />
          ))}
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="ui-panel text-center text-[color:var(--color-ui-muted)] py-16">
          No resolved markets yet.
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((winner, i) => (
            <div
              key={winner.address}
              className="ui-panel flex items-center gap-4"
            >
              <div
                className={`text-lg w-10 text-center shrink-0 font-serif-display ${
                  i === 0
                    ? "text-[color:var(--color-ui-primary)]"
                    : i === 1
                      ? "text-[color:var(--color-ui-muted)]"
                      : "text-[color:var(--color-ui-faint)]"
                }`}
              >
                {i < 3 ? ["I", "II", "III"][i] : `#${i + 1}`}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-zinc-200 text-sm font-data truncate">
                  {winner.address.slice(0, 10)}…{winner.address.slice(-6)}
                </div>
                <div className="text-[color:var(--color-ui-faint)] text-[0.6875rem] font-data mt-0.5">
                  {winner.wins} resolved market{winner.wins !== 1 ? "s" : ""}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[color:var(--color-ui-primary)] text-sm font-data font-medium">
                  {formatHSK(winner.totalWon)}
                </div>
                <div className="text-[color:var(--color-ui-faint)] text-[0.6875rem] font-data">volume</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Markets", value: predictions.length.toString() },
          { label: "Resolved", value: predictions.filter((p) => p.state === PredictionState.RESOLVED).length.toString() },
          {
            label: "Total stake",
            value: formatHSK(
              predictions.reduce((acc, p) => acc + p.yesPool + p.noPool, 0n)
            ),
          },
        ].map((stat) => (
          <div key={stat.label} className="ui-panel text-center py-4">
            <div className="text-[color:var(--color-ui-text)] text-sm font-data font-semibold">{stat.value}</div>
            <div className="text-[color:var(--color-ui-faint)] text-[0.625rem] font-data mt-1 uppercase tracking-wider">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
