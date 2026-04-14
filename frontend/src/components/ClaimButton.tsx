import { useState } from "react";
import { Prediction, PredictionState, Side } from "../types";
import { getContract } from "../lib/contract";
import { useWallet } from "../hooks/useWallet";
import toast from "react-hot-toast";

interface ClaimButtonProps {
  prediction: Prediction;
  onClaimed: () => void;
}

export function ClaimButton({ prediction: p, onClaimed }: ClaimButtonProps) {
  const [loading, setLoading] = useState(false);
  const { address } = useWallet();

  if (p.state !== PredictionState.RESOLVED || !address) return null;

  const claim = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    const toastId = toast.loading("Claiming…");
    try {
      const contract = await getContract(true);

      const [yes, no] = await contract.getUserStake(p.id, address);
      const winStake = p.outcome === Side.YES ? yes : no;
      if (winStake === 0n) {
        toast.error("No winning stake", { id: toastId });
        return;
      }

      const hasClaimed = await contract.hasClaimed(p.id, address);
      if (hasClaimed) {
        toast.error("Already claimed", { id: toastId });
        return;
      }

      const tx = await contract.claimWinnings(p.id);
      await tx.wait();
      toast.success("Claim complete.", { id: toastId });
      onClaimed();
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
      onClick={claim}
      disabled={loading}
      className="ui-btn-claim disabled:opacity-40"
    >
      {loading ? "Claiming…" : "Claim"}
    </button>
  );
}
