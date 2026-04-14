import { useState, useEffect } from "react";
import { usePredictions } from "../hooks/usePredictions";
import { useWallet } from "../hooks/useWallet";
import { ContractConfigHint } from "../components/ContractConfigHint";
import { getContract, formatHSK } from "../lib/contract";
import { Prediction, PredictionState, Side } from "../types";
import { ClaimButton } from "../components/ClaimButton";
import { ResolveButton } from "../components/ResolveButton";

interface StakeInfo {
  prediction: Prediction;
  yesStake: bigint;
  noStake: bigint;
  estimatedPayout: bigint;
  hasClaimed: boolean;
}

export function MyStakesPage() {
  const { predictions, refetch, error } = usePredictions(8000);
  const { address, isConnected } = useWallet();
  const [stakeInfos, setStakeInfos] = useState<StakeInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address || predictions.length === 0) return;
    loadStakes();
  }, [address, predictions.length]);

  const loadStakes = async () => {
    if (!address) return;
    setLoading(true);
    try {
      const contract = await getContract();
      const infos: StakeInfo[] = [];

      for (const p of predictions) {
        const [yes, no] = await contract.getUserStake(p.id, address);
        if (yes === 0n && no === 0n) continue;
        const payout = await contract.estimatePayout(p.id, address);
        const claimed = await contract.hasClaimed(p.id, address);
        infos.push({ prediction: p, yesStake: yes, noStake: no, estimatedPayout: payout, hasClaimed: claimed });
      }

      setStakeInfos(infos);
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-6">
        <h1 className="ui-title">Portfolio</h1>
        <p className="ui-subtitle mx-auto">Connect your wallet to view positions and claims.</p>
        <div className="flex justify-center">
          <appkit-button />
        </div>
      </div>
    );
  }

  const totalStaked = stakeInfos.reduce((acc, s) => acc + s.yesStake + s.noStake, 0n);
  const pendingClaims = stakeInfos.filter(
    (s) => s.prediction.state === PredictionState.RESOLVED && !s.hasClaimed && s.estimatedPayout > 0n
  );
  const totalPending = pendingClaims.reduce((acc, s) => acc + s.estimatedPayout, 0n);

  return (
    <div className="space-y-10 max-w-2xl mx-auto">
      {error && (
        <div className="ui-alert text-center">
          <p className="text-sm text-red-100/90 font-data whitespace-pre-wrap">{error}</p>
          <ContractConfigHint error={error} />
        </div>
      )}

      <div className="text-center space-y-2">
        <h1 className="ui-title">Portfolio</h1>
        <p className="font-data text-[0.8125rem] text-[color:var(--color-ui-faint)]">
          {address?.slice(0, 10)}…{address?.slice(-8)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="ui-panel">
          <div className="text-[color:var(--color-ui-text)] text-sm font-data font-semibold">{formatHSK(totalStaked)}</div>
          <div className="text-[color:var(--color-ui-faint)] text-[0.625rem] font-data mt-1 uppercase tracking-wider">Staked</div>
        </div>
        <div
          className={`ui-panel ${totalPending > 0n ? "ring-1 ring-[color:var(--color-ui-primary)]/25" : ""}`}
        >
          <div
            className={`text-sm font-data font-semibold ${
              totalPending > 0n ? "text-[color:var(--color-ui-primary)]" : "text-[color:var(--color-ui-text)]"
            }`}
          >
            {formatHSK(totalPending)}
          </div>
          <div className="text-[color:var(--color-ui-faint)] text-[0.625rem] font-data mt-1 uppercase tracking-wider">
            Claimable ({pendingClaims.length})
          </div>
        </div>
      </div>

      {loading && stakeInfos.length === 0 && (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 ui-shimmer" />
          ))}
        </div>
      )}

      {!loading && stakeInfos.length === 0 && (
        <div className="ui-panel text-center text-[color:var(--color-ui-muted)] py-16">
          No open positions. Stake from Discovery.
        </div>
      )}

      <div className="space-y-4">
        {stakeInfos.map((info) => {
          const p = info.prediction;
          const wonYes = p.state === PredictionState.RESOLVED && p.outcome === Side.YES && info.yesStake > 0n;
          const wonNo = p.state === PredictionState.RESOLVED && p.outcome === Side.NO && info.noStake > 0n;
          const isWinner = wonYes || wonNo;
          const isLoser = p.state === PredictionState.RESOLVED && !isWinner;

          return (
            <div
              key={p.id.toString()}
              className={`ui-panel space-y-4 ${isLoser ? "opacity-50" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-serif-display text-sm leading-relaxed text-[color:var(--color-ui-text)] flex-1">
                  {p.question}
                </p>
                <span className="text-[0.6875rem] text-[color:var(--color-ui-faint)] font-data shrink-0">#{p.id.toString()}</span>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] font-data">
                {info.yesStake > 0n && (
                  <div>
                    <span className="text-[color:var(--color-ui-faint)]">Yes </span>
                    <span className="text-[color:var(--color-ui-primary)]">{formatHSK(info.yesStake)}</span>
                  </div>
                )}
                {info.noStake > 0n && (
                  <div>
                    <span className="text-[color:var(--color-ui-faint)]">No </span>
                    <span className="text-[color:var(--color-ui-gold)]">{formatHSK(info.noStake)}</span>
                  </div>
                )}
                {isWinner && !info.hasClaimed && (
                  <div className="ml-auto">
                    <span className="text-[color:var(--color-ui-faint)]">Payoff </span>
                    <span className="text-[color:var(--color-ui-primary)] font-semibold">{formatHSK(info.estimatedPayout)}</span>
                  </div>
                )}
                {info.hasClaimed && <span className="ml-auto text-[color:var(--color-ui-faint)]">Claimed</span>}
                {isLoser && <span className="ml-auto text-[color:var(--color-ui-faint)]">Settled</span>}
              </div>

              <ResolveButton prediction={p} onResolved={refetch} />
              {!info.hasClaimed && (
                <ClaimButton prediction={p} onClaimed={() => { refetch(); loadStakes(); }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
