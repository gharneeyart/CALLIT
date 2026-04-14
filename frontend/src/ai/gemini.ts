import { GEMINI_API_KEY } from "../lib/constants";
import { Prediction, AIInsight, Side, PredictionState } from "../types";
import { formatHSK, poolPercentages } from "../lib/contract";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

async function geminiRequest(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) return "";
  const res = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 512,
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

/**
 * Analyse a prediction question and give YES/NO insight
 */
export async function analysePrediction(
  prediction: Prediction
): Promise<AIInsight> {
  const { yes, no } = poolPercentages(prediction);
  const totalPool = formatHSK(prediction.yesPool + prediction.noPool);
  const deadline = new Date(Number(prediction.deadline) * 1000).toLocaleString();

  const prompt = `You are an analyst for a blockchain prediction market called CallIt, running on HashKey Chain (EVM L2, native token HSK).

Prediction question: "${prediction.question}"
- YES pool: ${formatHSK(prediction.yesPool)} (${yes}% of stakes)
- NO pool: ${formatHSK(prediction.noPool)} (${no}% of stakes)
- Total staked: ${totalPool}
- Deadline: ${deadline}
- Question type: on-chain verifiable

Analyse the crowd sentiment and give a brief insight. Reply in this exact JSON format (no markdown, no backticks):
{
  "sentiment": "bullish_yes" | "bullish_no" | "neutral",
  "confidence": <0-100>,
  "summary": "<one sentence, max 15 words>",
  "suggestedSide": 0 (YES) or 1 (NO),
  "reasoning": "<two sentences max>"
}`;

  try {
    const text = await geminiRequest(prompt);
    const cleaned = text.replace(/```json|```/g, "").trim();
    const json = JSON.parse(cleaned);
    return {
      sentiment: json.sentiment ?? "neutral",
      confidence: json.confidence ?? 50,
      summary: json.summary ?? "Crowd is evenly split.",
      suggestedSide: json.suggestedSide ?? Side.YES,
      reasoning: json.reasoning ?? "",
    };
  } catch {
    return {
      sentiment: yes > 60 ? "bullish_yes" : no > 60 ? "bullish_no" : "neutral",
      confidence: Math.max(yes, no),
      summary: yes > no ? "Crowd leans YES." : "Crowd leans NO.",
      suggestedSide: yes >= no ? Side.YES : Side.NO,
      reasoning: `${yes}% of stakes are on YES, ${no}% on NO.`,
    };
  }
}

/**
 * Generate creative prediction questions for the create modal
 */
export async function generatePredictionIdeas(): Promise<string[]> {
  const prompt = `Generate 5 creative, verifiable prediction questions for a blockchain prediction game on HashKey Chain (on-chain verifiable outcomes).
Rules:
- Questions must be answerable YES or NO
- They should be about things that can be verified on-chain (block data, wallet activity, pool sizes)
- Keep each question under 12 words
- Be creative and interesting

Return ONLY a JSON array of 5 strings. No markdown, no backticks, no explanation.
Example: ["Will the next block have over 200 transactions?", "..."]`;

  try {
    const text = await geminiRequest(prompt);
    const cleaned = text.replace(/```json|```/g, "").trim();
    const arr = JSON.parse(cleaned);
    if (Array.isArray(arr)) return arr.slice(0, 5);
  } catch {}

  // Fallback ideas
  return [
    "Will the next block number be even?",
    "Will the YES pool exceed the NO pool at close?",
    "Will any wallet stake over 1 HSK in the next 10 minutes?",
    "Will block transaction count exceed 100 in the next block?",
    "Will this prediction attract more than 5 stakers?",
  ];
}

/**
 * Summarise leaderboard and give a fun narrative
 */
export async function generateLeaderboardNarrative(
  topWinners: { address: string; totalWon: string; wins: number }[]
): Promise<string> {
  if (topWinners.length === 0) return "No winners yet. Be the first to call it right.";

  const prompt = `You are the announcer for CallIt, a blockchain prediction game on HashKey Chain.
Here are the top winners:
${topWinners
  .slice(0, 5)
  .map((w, i) => `${i + 1}. ${w.address.slice(0, 8)}... — ${w.totalWon} HSK won, ${w.wins} correct calls`)
  .join("\n")}

Write ONE punchy sentence (max 20 words) that celebrates the top predictor. Be bold and blockchain-flavoured.`;

  try {
    return await geminiRequest(prompt);
  } catch {
    return `${topWinners[0]?.address.slice(0, 8)}... leads the board with ${topWinners[0]?.wins} correct calls.`;
  }
}

/**
 * Explain what a question type means in plain English
 */
export async function explainQuestionType(
  questionType: string,
  question: string
): Promise<string> {
  const prompt = `In one sentence (max 15 words), explain how this prediction will be resolved on-chain:
Question: "${question}"
Resolution method: ${questionType}

Be concrete. No jargon. Reply with ONLY the sentence.`;

  try {
    return await geminiRequest(prompt);
  } catch {
    return "This prediction resolves automatically using on-chain data.";
  }
}

/**
 * Generate a risk assessment for staking
 */
export async function getRiskAssessment(
  amount: string,
  prediction: Prediction
): Promise<string> {
  const { yes, no } = poolPercentages(prediction);
  const totalPool = formatHSK(prediction.yesPool + prediction.noPool);

  const prompt = `A user is about to stake ${amount} HSK on a blockchain prediction.
Current pool: ${totalPool} total (YES ${yes}%, NO ${no}%)
Question: "${prediction.question}"

Give a ONE-sentence risk note (max 15 words). Be honest but not scary.`;

  try {
    return await geminiRequest(prompt);
  } catch {
    return `Staking ${amount} HSK into a ${totalPool} pool.`;
  }
}
