import { useState, useEffect } from "react";
import { Prediction, Side, PredictionState } from "../types";
import { formatHSK, parseHSK, getContract, poolPercentages } from "../lib/contract";
import { getRiskAssessment } from "../ai/gemini";
import { useWallet } from "../hooks/useWallet";
import toast from "react-hot-toast";

interface StakeModalProps {
  prediction: Prediction;
  onClose: () => void;
  onSuccess: () => void;
}

export function StakeModal({ prediction: p, onClose, onSuccess }: StakeModalProps) {
  const [side, setSide] = useState<Side>(Side.YES);
  const [amount, setAmount] = useState("0.01");
  const [loading, setLoading] = useState(false);
  const [riskNote, setRiskNote] = useState<string>("");
  const { isConnected } = useWallet();
  const { yes, no } = poolPercentages(p);

  useEffect(() => {
    const fetchRisk = async () => {
      if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;
      const note = await getRiskAssessment(amount, p);
      setRiskNote(note);
    };
    const t = setTimeout(fetchRisk, 600);
    return () => clearTimeout(t);
  }, [amount, p]);

  const handleStake = async () => {
    if (!isConnected) {
      toast.error("Connect your wallet first");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setLoading(true);
    const toastId = toast.loading(`Staking ${amount} HSK on ${side === Side.YES ? "YES" : "NO"}...`);

    try {
      const contract = await getContract(true);
      const value = parseHSK(amount);
      const tx = await contract.stake(p.id, side, { value });
      toast.loading("Confirming...", { id: toastId });
      await tx.wait();
      toast.success(`Staked ${amount} HSK on ${side === Side.YES ? "YES" : "NO"}.`, { id: toastId });
      onSuccess();
    } catch (e: any) {
      const msg = e?.reason ?? e?.message ?? "Transaction failed";
      toast.error(msg.slice(0, 80), { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ui-modal-backdrop" onClick={onClose}>
      <div
        className="ui-modal-panel flex flex-col gap-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif-display text-lg font-semibold text-[color:var(--color-ui-text)]">
              Stake
            </h2>
            <p className="text-[color:var(--color-ui-faint)] text-[0.6875rem] font-data mt-1">#{p.id.toString()}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[color:var(--color-ui-faint)] hover:text-[color:var(--color-ui-text)] text-2xl leading-none p-1"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <p className="font-serif-display text-sm leading-relaxed text-[color:var(--color-ui-muted)] border-l-2 border-[color:var(--color-ui-primary)]/40 pl-4">
          {p.question}
        </p>

        <div className="space-y-2">
          <div className="flex justify-between text-[0.6875rem] font-data">
            <span className="text-[color:var(--color-ui-primary)]">Yes {yes}%</span>
            <span className="text-[color:var(--color-ui-faint)]">{formatHSK(p.yesPool + p.noPool)}</span>
            <span className="text-[color:var(--color-ui-gold)]">No {no}%</span>
          </div>
          <div className="ui-bar">
            <div className="ui-bar-yes" style={{ width: `${yes}%` }} />
            <div className="ui-bar-no" style={{ width: `${no}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-active={side === Side.YES ? "true" : "false"}
            className="ui-segment py-3 !text-[0.75rem]"
            onClick={() => setSide(Side.YES)}
          >
            Yes
          </button>
          <button
            type="button"
            data-active={side === Side.NO ? "true" : "false"}
            className="ui-segment py-3 !text-[0.75rem]"
            onClick={() => setSide(Side.NO)}
          >
            No
          </button>
        </div>

        <div className="space-y-2">
          <label className="ui-label">Amount (HSK)</label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="ui-input pr-24"
              placeholder="0.01"
              min="0.001"
              step="0.001"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
              {["0.01", "0.1", "1"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  className="text-[0.6875rem] text-[color:var(--color-ui-primary)] font-data hover:underline"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {amount && Number(amount) > 0 && (
          <div className="rounded-lg border border-[color:var(--color-ui-border)] bg-black/20 p-4 space-y-2">
            <div className="flex justify-between text-[0.8125rem] font-data">
              <span className="text-[color:var(--color-ui-faint)]">Your stake</span>
              <span className="text-[color:var(--color-ui-text)]">{amount} HSK</span>
            </div>
            <div className="flex justify-between text-[0.8125rem] font-data">
              <span className="text-[color:var(--color-ui-faint)]">Pool share</span>
              <span className="text-[color:var(--color-ui-gold)]">
                {side === Side.YES
                  ? `${((Number(amount) / (Number(amount) + Number(formatHSK(p.yesPool, 6).split(" ")[0]))) * 100).toFixed(1)}%`
                  : `${((Number(amount) / (Number(amount) + Number(formatHSK(p.noPool, 6).split(" ")[0]))) * 100).toFixed(1)}%`
                }{" "}
                of {side === Side.YES ? "yes" : "no"} pool
              </span>
            </div>
            {riskNote && (
              <p className="text-[0.8125rem] text-[color:var(--color-ui-muted)] pt-2 border-t border-[color:var(--color-ui-border)] leading-relaxed">
                {riskNote}
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleStake}
          disabled={loading || !isConnected}
          className="ui-btn-primary w-full"
        >
          {loading ? "Confirming…" : `Stake ${amount || "0"} HSK`}
        </button>

        {!isConnected && (
          <p className="text-center text-[0.8125rem] text-[color:var(--color-ui-faint)]">Connect a wallet to stake.</p>
        )}
      </div>
    </div>
  );
}
