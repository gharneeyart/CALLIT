export const CALLIT_CORE_ADDRESS = "0x6012107F6872c111B9Ff7Ccdc92b5d8e0ECf9E35" as const;
export const CONTRACT_ADDRESS = CALLIT_CORE_ADDRESS;
const ZERO = "0x0000000000000000000000000000000000000000";

// JSON ABI format (object style)
export const CALLIT_ABI = [
  {
    name: "getPredictionCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getPrediction",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id", type: "uint256" },
          { name: "creator", type: "address" },
          { name: "question", type: "string" },
          { name: "questionType", type: "uint8" },
          { name: "questionParam", type: "bytes32" },
          { name: "deadline", type: "uint256" },
          { name: "yesPool", type: "uint256" },
          { name: "noPool", type: "uint256" },
          { name: "state", type: "uint8" },
          { name: "outcome", type: "uint8" },
          { name: "bondAmount", type: "uint256" },
          { name: "createdAt", type: "uint256" },
        ],
      },
    ],
  },
  {
    name: "createPrediction",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "question", type: "string" },
      { name: "questionType", type: "uint8" },
      { name: "questionParam", type: "bytes32" },
      { name: "deadline", type: "uint256" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    name: "stake",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "side", type: "uint8" },
    ],
    outputs: [],
  },
  {
    name: "claimWinnings",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    name: "resolveNative",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    name: "getUserStake",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [
      { name: "yesStake", type: "uint256" },
      { name: "noStake", type: "uint256" },
    ],
  },
  {
    name: "estimatePayout",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "hasClaimed",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

// HashKey Chain Testnet — https://docs.hsk.xyz
export const HASHKEY_TESTNET = {
  id: 133,
  name: "HashKey Chain Testnet",
  nativeCurrency: {
    name: "HashKey Token",
    symbol: "HSK",
    decimals: 18,
  },
  rpcUrls: {
    default: { http: ["https://testnet.hsk.xyz"] },
  },
  blockExplorers: {
    default: { name: "HashKey Explorer", url: "https://testnet-explorer.hsk.xyz" },
  },
  testnet: true,
};

export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
export const REOWN_PROJECT_ID = import.meta.env.VITE_REOWN_PROJECT_ID || "YOUR_PROJECT_ID";

export function isContractConfigured(): boolean {
  const addr = (CONTRACT_ADDRESS || "").trim();
  return /^0x[a-fA-F0-9]{40}$/.test(addr) && addr.toLowerCase() !== ZERO;
}

export const CONTRACT_NOT_CONFIGURED_MESSAGE =
  "CallIt contract is not configured. Set CONTRACT_ADDRESS in src/lib/constants.ts.";