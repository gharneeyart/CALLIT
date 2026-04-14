type FeedFilter = "all" | "live" | "resolved" | "ended";

interface FeedEmptyStateProps {
  filter: FeedFilter;
  isConnected: boolean;
  onOpenCreate?: () => void;
}

function copyFor(filter: FeedFilter): { title: string; body: string } {
  switch (filter) {
    case "live":
      return {
        title: "No live markets",
        body: "Nothing is accepting stakes. Try All, or create a new market.",
      };
    case "resolved":
      return {
        title: "Nothing resolved yet",
        body: "Resolved markets appear here after settlement.",
      };
    case "ended":
      return {
        title: "Nothing in this view",
        body: "Cancelled or post-deadline markets show here when they exist.",
      };
    default:
      return {
        title: "No markets yet",
        body: "Create the first pool. Settlement reads on-chain state only.",
      };
  }
}

export function FeedEmptyState({
  filter,
  isConnected,
  onOpenCreate,
}: FeedEmptyStateProps) {
  const { title, body } = copyFor(filter);

  return (
    <div className="max-w-md mx-auto text-center py-16 px-6">
      <div className="ui-panel border border-[color:var(--color-ui-border)]">
        <h2 className="font-serif-display text-xl font-semibold text-[color:var(--color-ui-text)] mb-3">
          {title}
        </h2>
        <p className="text-[0.9375rem] text-[color:var(--color-ui-muted)] leading-relaxed mb-8">
          {body}
        </p>
        {filter === "all" && isConnected && (
          <button type="button" className="ui-btn-primary w-full" onClick={onOpenCreate}>
            Create market
          </button>
        )}
        {filter === "all" && !isConnected && (
          <p className="text-[0.8125rem] text-[color:var(--color-ui-faint)]">
            Connect your wallet to create a market.
          </p>
        )}
      </div>
    </div>
  );
}
