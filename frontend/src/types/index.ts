export enum Side {
  YES = 0,
  NO = 1,
}

export enum PredictionState {
  OPEN = 0,
  CLOSED = 1,
  RESOLVED = 2,
  CANCELLED = 3,
}

export enum QuestionType {
  BLOCK_TX_COUNT = 0,
  WALLET_ACTIVE = 1,
  POOL_SIZE = 2,
  BLOCK_NUMBER_PARITY = 3,
}

export interface Prediction {
  id: bigint;
  creator: string;
  question: string;
  questionType: QuestionType;
  questionParam: string;
  deadline: bigint;
  yesPool: bigint;
  noPool: bigint;
  state: PredictionState;
  outcome: Side;
  bondAmount: bigint;
  createdAt: bigint;
}

export interface UserStake {
  predictionId: bigint;
  yesStake: bigint;
  noStake: bigint;
}

export interface AIInsight {
  sentiment: "bullish_yes" | "bullish_no" | "neutral";
  confidence: number; // 0-100
  summary: string;
  suggestedSide: Side;
  reasoning: string;
}
