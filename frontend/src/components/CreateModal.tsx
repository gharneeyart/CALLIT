import { useState, useEffect } from "react";
import { QuestionType } from "../types";
import { getContract, parseHSK, encodeQuestionParam } from "../lib/contract";
import { generatePredictionIdeas, explainQuestionType } from "../ai/gemini";
import { useWallet } from "../hooks/useWallet";
import toast from "react-hot-toast";

interface CreateModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const QUESTION_TYPES = [
  { value: QuestionType.BLOCK_NUMBER_PARITY, label: "Block Parity", hint: "Even/odd block number at resolution" },
  { value: QuestionType.POOL_SIZE, label: "Pool Majority", hint: "Which side gets more stakes?" },
  { value: QuestionType.BLOCK_TX_COUNT, label: "Block TX Count", hint: "Transaction count threshold" },
  { value: QuestionType.WALLET_ACTIVE, label: "Wallet Activity", hint: "Did a wallet transact?" },
];

const DURATIONS = [
  { label: "5 min", seconds: 300 },
  { label: "15 min", seconds: 900 },
  { label: "30 min", seconds: 1800 },
  { label: "1 hour", seconds: 3600 },
  { label: "6 hours", seconds: 21600 },
  { label: "24 hours", seconds: 86400 },
];

export function CreateModal({ onClose, onSuccess }: CreateModalProps) {
  const [question, setQuestion] = useState("");
  const [questionType, setQuestionType] = useState<QuestionType>(QuestionType.BLOCK_NUMBER_PARITY);
  const [questionParam, setQuestionParam] = useState("");
  const [duration, setDuration] = useState(1800);
  const [loading, setLoading] = useState(false);
  const [aiIdeas, setAiIdeas] = useState<string[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [resolutionExplanation, setResolutionExplanation] = useState("");
  const [bondAmount] = useState("0.01");
  const { isConnected } = useWallet();

  useEffect(() => {
    loadIdeas();
  }, []);

  useEffect(() => {
    if (!question) return;
    const t = setTimeout(async () => {
      const label = QUESTION_TYPES.find((q) => q.value === questionType)?.label ?? "";
      const exp = await explainQuestionType(label, question);
      setResolutionExplanation(exp);
    }, 800);
    return () => clearTimeout(t);
  }, [question, questionType]);

  const loadIdeas = async () => {
    setLoadingIdeas(true);
    try {
      const ideas = await generatePredictionIdeas();
      setAiIdeas(ideas);
    } finally {
      setLoadingIdeas(false);
    }
  };

  const handleCreate = async () => {
    if (!question.trim()) { toast.error("Enter a question"); return; }
    if (!isConnected) { toast.error("Connect your wallet"); return; }

    setLoading(true);
    const toastId = toast.loading("Creating prediction...");
    try {
      const contract = await getContract(true);
      const deadline = Math.floor(Date.now() / 1000) + duration;
      const encodedParam = encodeQuestionParam(questionType, questionParam);
      const bond = parseHSK(bondAmount);

      const tx = await contract.createPrediction(
        question.trim(),
        questionType,
        encodedParam,
        deadline,
        { value: bond }
      );
      toast.loading("Confirming...", { id: toastId });
      await tx.wait();
      toast.success("Market created.", { id: toastId });
      onSuccess();
    } catch (e: any) {
      const msg = e?.reason ?? e?.message ?? "Failed to create";
      toast.error(msg.slice(0, 80), { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ui-modal-backdrop" onClick={onClose}>
      <div className="ui-modal-panel ui-modal-panel-lg flex flex-col gap-6 my-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif-display text-lg font-semibold text-[color:var(--color-ui-text)]">
            New market
          </h2>
          <button type="button" onClick={onClose} className="text-[color:var(--color-ui-faint)] hover:text-[color:var(--color-ui-text)] text-2xl leading-none p-1" aria-label="Close">
            ×
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="ui-label mb-0">Suggestions</span>
            <button
              type="button"
              onClick={loadIdeas}
              disabled={loadingIdeas}
              className="text-[0.6875rem] text-[color:var(--color-ui-primary)] font-data hover:underline disabled:opacity-50"
            >
              {loadingIdeas ? "…" : "Refresh"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {loadingIdeas
              ? [1, 2, 3].map((i) => (
                  <div key={i} className="h-8 w-36 rounded-lg ui-shimmer" />
                ))
              : aiIdeas.map((idea, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setQuestion(idea)}
                    className="text-left text-[0.8125rem] px-3 py-2 rounded-lg border border-[color:var(--color-ui-border)] text-[color:var(--color-ui-muted)] hover:text-[color:var(--color-ui-text)] hover:border-[color:var(--color-ui-primary)]/30 max-w-full leading-snug"
                  >
                    {idea}
                  </button>
                ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="ui-label">Question</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="ui-input resize-none min-h-[72px]"
            placeholder="Will the next block number be even?"
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <label className="ui-label">Resolution type</label>
          <div className="grid grid-cols-2 gap-2">
            {QUESTION_TYPES.map((qt) => (
              <button
                key={qt.value}
                type="button"
                onClick={() => setQuestionType(qt.value)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  questionType === qt.value
                    ? "border-[color:var(--color-ui-primary)]/40 bg-[color:var(--color-ui-primary)]/8 text-[color:var(--color-ui-text)]"
                    : "border-[color:var(--color-ui-border)] text-[color:var(--color-ui-faint)] hover:border-[color:var(--color-ui-muted)]"
                }`}
              >
                <div className="text-[0.8125rem] font-semibold">{qt.label}</div>
                <div className="text-[0.6875rem] text-[color:var(--color-ui-muted)] mt-1 leading-snug">{qt.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {(questionType === QuestionType.BLOCK_TX_COUNT || questionType === QuestionType.WALLET_ACTIVE) && (
          <div className="space-y-2">
            <label className="ui-label">
              {questionType === QuestionType.BLOCK_TX_COUNT ? "TX count threshold" : "Wallet address"}
            </label>
            <input
              value={questionParam}
              onChange={(e) => setQuestionParam(e.target.value)}
              className="ui-input font-data"
              placeholder={questionType === QuestionType.BLOCK_TX_COUNT ? "e.g. 500" : "0x…"}
            />
          </div>
        )}

        <div className="space-y-2">
          <label className="ui-label">Duration</label>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button
                key={d.seconds}
                type="button"
                onClick={() => setDuration(d.seconds)}
                data-active={duration === d.seconds ? "true" : "false"}
                className="ui-segment"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {resolutionExplanation && (
          <div className="rounded-lg border border-[color:var(--color-ui-border)] bg-black/20 p-4">
            <p className="text-[0.8125rem] text-[color:var(--color-ui-muted)] leading-relaxed">{resolutionExplanation}</p>
          </div>
        )}

        <div className="rounded-lg border border-[color:var(--color-ui-border)] px-4 py-3 flex justify-between items-center text-[0.8125rem] font-data text-[color:var(--color-ui-muted)]">
          <span>Bond (refunded on resolve)</span>
          <span className="text-[color:var(--color-ui-text)]">{bondAmount} HSK</span>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={loading || !isConnected || !question.trim()}
          className="ui-btn-primary w-full"
        >
          {loading ? "Submitting…" : "Create market"}
        </button>

        {!isConnected && (
          <p className="text-center text-[0.8125rem] text-[color:var(--color-ui-faint)]">Connect a wallet to continue.</p>
        )}
      </div>
    </div>
  );
}
