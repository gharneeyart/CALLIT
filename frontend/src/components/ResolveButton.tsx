import { useState } from "react";
import { Prediction, PredictionState } from "../types";
import { getContract } from "../lib/contract";
import toast from "react-hot-toast";

interface ResolveButtonProps {
  prediction: Prediction;
  onResolved: () => void;
}

export function ResolveButton({ prediction: p, onResolved }: ResolveButtonProps) {
  const [loading, setLoading] = useState(false);
  const now = BigInt(Math.floor(Date.now() / 1000));
  const isResolvable =
    (p.state === PredictionState.OPEN || p.state === PredictionState.CLOSED) &&
    now >= p.deadline;

  if (!isResolvable) return null;

  const resolve = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    const toastId = toast.loading("Resolving…");
    try {
      const contract = await getContract(true);
      const tx = await contract.resolveNative(p.id);
      await tx.wait();
      toast.success("Resolved.", { id: toastId });
      onResolved();
    } catch (err: unknown) {
      const reason = err && typeof err === "object" && "reason" in err ? String((err as { reason?: string }).reason) : "Failed";
      toast.error(reason, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={resolve}
      disabled={loading}
      className="ui-btn-secondary !border-[color:var(--color-ui-gold)]/30 !text-[color:var(--color-ui-gold)] hover:!bg-[color:var(--color-ui-gold)]/10 disabled:opacity-40"
    >
      {loading ? "Resolving…" : "Resolve"}
    </button>
  );
}
