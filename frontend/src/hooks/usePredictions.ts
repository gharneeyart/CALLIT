import { useState, useEffect, useCallback } from "react";
import { Prediction } from "../types";
import { fetchAllPredictions } from "../lib/contract";
import { CONTRACT_NOT_CONFIGURED_MESSAGE, isContractConfigured } from "../lib/constants";

export function usePredictions(pollInterval = 5000) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!isContractConfigured()) {
      setPredictions([]);
      setError(CONTRACT_NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }
    try {
      const data = await fetchAllPredictions();
      setPredictions(data);
      setError(null);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load predictions";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isContractConfigured()) {
      setPredictions([]);
      setError(CONTRACT_NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }
    fetch();
    if (pollInterval <= 0) return;
    const interval = setInterval(fetch, pollInterval);
    return () => clearInterval(interval);
  }, [fetch, pollInterval]);

  return { predictions, loading, error, refetch: fetch };
}
