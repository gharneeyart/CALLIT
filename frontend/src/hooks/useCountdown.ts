import { useState, useEffect } from "react";
import { timeRemaining } from "../lib/contract";

export function useCountdown(deadline: bigint) {
  const [state, setState] = useState(() => timeRemaining(deadline));

  useEffect(() => {
    const interval = setInterval(() => {
      setState(timeRemaining(deadline));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  return state;
}
