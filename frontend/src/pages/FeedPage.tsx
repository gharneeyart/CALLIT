import { useState } from "react";
import { usePredictions } from "../hooks/usePredictions";
import { useWallet } from "../hooks/useWallet";
import { isContractConfigured } from "../lib/constants";
import { ContractConfigHint } from "../components/ContractConfigHint";
import { FeedEmptyState } from "../components/FeedEmptyState";
import { PredictionCard } from "../components/PredictionCard";
import { ResolveButton } from "../components/ResolveButton";
import { ClaimButton } from "../components/ClaimButton";
import { PredictionState } from "../types";

type Filter = "all" | "live" | "resolved" | "ended";

interface FeedPageProps {
  onOpenCreate?: () => void;
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "resolved", label: "Resolved" },
  { id: "ended", label: "Ended" },
];

export function FeedPage({ onOpenCreate }: FeedPageProps) {
  const { isConnected, address } = useWallet();
  const { predictions, loading, error, refetch } = usePredictions(4000);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);

  const searched = predictions.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.question.toLowerCase().includes(q);
  });

  const scoped =
    onlyMine && address
      ? searched.filter(
          (p) => p.creator.toLowerCase() === address.toLowerCase()
        )
      : searched;

  const filtered = scoped.filter((p) => {
    const now = BigInt(Math.floor(Date.now() / 1000));
    if (filter === "live")
      return p.state === PredictionState.OPEN && now < p.deadline;
    if (filter === "resolved") return p.state === PredictionState.RESOLVED;
    if (filter === "ended")
      return (
        p.state === PredictionState.CANCELLED ||
        (p.state === PredictionState.OPEN && now >= p.deadline)
      );
    return true;
  });

  return (
    <div className="space-y-10">
      {/* Hero — centered, fixed measure */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="ui-title">Discovery</h1>
        <p className="ui-subtitle mx-auto">
          Prediction pools settle from chain state on HashKey. No external oracle.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            data-active={onlyMine && isConnected ? "true" : "false"}
            className="ui-segment"
            disabled={!isConnected}
            onClick={() => isConnected && setOnlyMine((v) => !v)}
          >
            My markets
          </button>
          <span className="w-px h-5 bg-[color:var(--color-ui-border)] hidden sm:block mx-1" aria-hidden />
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              data-active={!onlyMine && filter === id ? "true" : "false"}
              className="ui-segment"
              onClick={() => {
                setOnlyMine(false);
                setFilter(id);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-stretch sm:justify-center max-w-xl mx-auto w-full">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by question…"
            className="ui-input flex-1 min-w-0"
          />
          <button
            type="button"
            className="ui-btn-primary shrink-0 sm:min-w-[160px]"
            disabled={!isContractConfigured()}
            onClick={onOpenCreate}
          >
            Create
          </button>
        </div>

        <p className="text-center text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[color:var(--color-ui-faint)]">
          {loading && (
            <span className="inline-block h-3 w-3 rounded-full border border-[color:var(--color-ui-border)] border-t-[color:var(--color-ui-primary)] animate-spin mr-2 align-middle" />
          )}
          {filtered.length} market{filtered.length !== 1 ? "s" : ""}
          {search.trim() ? " · filtered" : ""}
          {onlyMine && isConnected ? " · created by you" : ""}
        </p>
      </div>

      {error && (
        <div className="ui-alert max-w-lg mx-auto text-center">
          <p className="text-sm text-red-100/95 mb-2">
            {isContractConfigured() ? "Could not load markets" : "Contract not configured"}
          </p>
          <p className="text-[0.8125rem] text-[color:var(--color-ui-muted)] mb-4">
            {isContractConfigured() ? error : "Point the app at your deployed contract."}
          </p>
          <ContractConfigHint error={error} />
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <FeedEmptyState
          filter={filter}
          isConnected={isConnected}
          onOpenCreate={onOpenCreate}
        />
      )}

      {loading && predictions.length === 0 && (
        <div className="grid sm:grid-cols-2 gap-5 max-w-5xl mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 ui-shimmer" />
          ))}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 max-w-6xl mx-auto">
        {filtered.map((p) => (
          <div key={p.id.toString()} className="flex flex-col gap-2 min-w-0">
            <PredictionCard prediction={p} onResolved={refetch} />
            <ResolveButton prediction={p} onResolved={refetch} />
            <ClaimButton prediction={p} onClaimed={refetch} />
          </div>
        ))}
      </div>
    </div>
  );
}
