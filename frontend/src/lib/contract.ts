import { ethers } from "ethers";
import {
  CALLIT_ABI,
  CONTRACT_ADDRESS,
  HASHKEY_TESTNET,
} from "./constants";
import { Prediction, PredictionState, QuestionType, Side } from "../types";

export function getProvider(): ethers.BrowserProvider | null {
  if (typeof window === "undefined" || !window.ethereum) return null;
  return new ethers.BrowserProvider(window.ethereum as any);
}

/** Read-only RPC: wallet if present, else HashKey testnet public RPC (for feed without a wallet). */
// export async function getReadProvider(): Promise<ethers.BrowserProvider | ethers.JsonRpcProvider> {
//   const injected = getProvider();
//   if (injected) {
//     try {
//       // Use injected provider only if an account is already available.
//       // This avoids 4001/user-denied errors on fresh machines with locked wallets.
//       const accounts = await injected.listAccounts();
//       if (accounts.length > 0) return injected;
//     } catch {
//       // Fall back to public RPC for read-only calls.
//     }
//   }
//   return new ethers.JsonRpcProvider(HASHKEY_TESTNET.rpcUrls.default.http[0]);
// }

export async function getReadProvider(): Promise<ethers.BrowserProvider | ethers.JsonRpcProvider> {
  const injected = getProvider();
  if (injected) {
    try {
      const accounts = await injected.listAccounts();
      if (accounts.length > 0) return injected;
    } catch {
      // Fall back to public RPC for read-only calls.
    }
  }
  
  // Create provider with explicit network to avoid auto-detection timeout
  const provider = new ethers.JsonRpcProvider(
    HASHKEY_TESTNET.rpcUrls.default.http[0],
    {
      chainId: HASHKEY_TESTNET.id,
      name: HASHKEY_TESTNET.name,
    }
  );
  return provider;
}

export async function getContract(withSigner = false) {
  if (withSigner) {
    const provider = getProvider();
    if (!provider) throw new Error("No wallet connected");
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CALLIT_ABI, signer);
  }
  const provider = await getReadProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, CALLIT_ABI, provider);
}

export function formatHSK(wei: bigint, decimals = 4): string {
  const eth = ethers.formatEther(wei);
  const num = parseFloat(eth);
  if (num === 0) return "0 HSK";
  if (num < 0.0001) return "< 0.0001 HSK";
  return `${num.toFixed(decimals)} HSK`;
}

export function parseHSK(value: string): bigint {
  return ethers.parseEther(value);
}

export function encodeQuestionParam(type: QuestionType, value: string): string {
  switch (type) {
    case QuestionType.BLOCK_TX_COUNT:
      return ethers.zeroPadValue(
        ethers.toBeHex(BigInt(value)),
        32
      );
    case QuestionType.WALLET_ACTIVE:
      return ethers.zeroPadValue(value, 32);
    case QuestionType.POOL_SIZE:
    case QuestionType.BLOCK_NUMBER_PARITY:
    default:
      return ethers.ZeroHash;
  }
}

export function stateLabel(state: PredictionState): string {
  switch (state) {
    case PredictionState.OPEN: return "LIVE";
    case PredictionState.CLOSED: return "CLOSED";
    case PredictionState.RESOLVED: return "RESOLVED";
    case PredictionState.CANCELLED: return "CANCELLED";
    default: return "UNKNOWN";
  }
}

export function stateColor(state: PredictionState): string {
  switch (state) {
    case PredictionState.OPEN:
      return "text-emerald-200/90 border-emerald-800/35 bg-emerald-950/35";
    case PredictionState.CLOSED:
      return "text-amber-200/80 border-amber-900/35 bg-amber-950/25";
    case PredictionState.RESOLVED:
      return "text-[#c9b896] border-[#b5a27d]/25 bg-[#b5a27d]/[0.07]";
    case PredictionState.CANCELLED:
      return "text-rose-300/75 border-rose-900/35 bg-rose-950/25";
    default:
      return "text-zinc-400 border-zinc-700/50 bg-zinc-900/40";
  }
}

export function questionTypeLabel(type: QuestionType): string {
  switch (type) {
    case QuestionType.BLOCK_TX_COUNT: return "Block TX Count";
    case QuestionType.WALLET_ACTIVE: return "Wallet Activity";
    case QuestionType.POOL_SIZE: return "Pool Majority";
    case QuestionType.BLOCK_NUMBER_PARITY: return "Block Parity";
    default: return "Unknown";
  }
}

export function poolPercentages(p: Prediction): { yes: number; no: number } {
  const total = p.yesPool + p.noPool;
  if (total === 0n) return { yes: 50, no: 50 };
  const yes = Number((p.yesPool * 100n) / total);
  return { yes, no: 100 - yes };
}

export function timeRemaining(deadline: bigint): {
  display: string;
  urgent: boolean;
  expired: boolean;
} {
  const now = Math.floor(Date.now() / 1000);
  const dl = Number(deadline);
  const diff = dl - now;

  if (diff <= 0) return { display: "EXPIRED", urgent: false, expired: true };

  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;

  let display: string;
  if (h > 0) display = `${h}h ${m}m`;
  else if (m > 0) display = `${m}m ${s}s`;
  else display = `${s}s`;

  return { display, urgent: diff < 300, expired: false }; // urgent < 5 min
}

export async function fetchAllPredictions(): Promise<Prediction[]> {
  const contract = await getContract();
  const count = await contract.getPredictionCount();
  const predictions: Prediction[] = [];

  for (let i = 0; i < Number(count); i++) {
    try {
      const raw = await contract.getPrediction(i);
      predictions.push({
        id: raw[0],
        creator: raw[1],
        question: raw[2],
        questionType: Number(raw[3]) as QuestionType,
        questionParam: raw[4],
        deadline: raw[5],
        yesPool: raw[6],
        noPool: raw[7],
        state: Number(raw[8]) as PredictionState,
        outcome: Number(raw[9]) as Side,
        bondAmount: raw[10],
        createdAt: raw[11],
      });
    } catch {
      // skip corrupted entries
    }
  }

  return predictions.reverse(); // newest first
}
