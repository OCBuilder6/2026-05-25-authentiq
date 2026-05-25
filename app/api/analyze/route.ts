import { NextRequest, NextResponse } from "next/server";

interface AnalysisResult {
  score: number; // 0–100, higher = more likely AI
  label: "Human" | "Likely Human" | "Uncertain" | "Likely AI" | "AI Generated";
  confidence: "Low" | "Medium" | "High";
  signals: Signal[];
  wordCount: number;
  sentenceCount: number;
}

interface Signal {
  name: string;
  description: string;
  value: number; // 0–1
  direction: "ai" | "human" | "neutral";
}

function stdDev(arr: number[]): number {
  if (arr.length === 0) return 0;
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const sq = arr.map((x) => Math.pow(x - mean, 2));
  return Math.sqrt(sq.reduce((a, b) => a + b, 0) / arr.length);
}

function analyzeText(text: string): AnalysisResult {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;
  const sentenceCount = sentences.length;

  if (wordCount < 30) {
    return {
      score: 50,
      label: "Uncertain",
      confidence: "Low",
      signals: [
        {
          name: "Insufficient text",
          description: "Need at least 50 words for reliable analysis",
          value: 0.5,
          direction: "neutral",
        },
      ],
      wordCount,
      sentenceCount,
    };
  }

  // Signal 1: Burstiness (variance in sentence length)
  const sentenceLengths = sentences.map((s) => s.split(/\s+/).length);
  const burstiness = stdDev(sentenceLengths);
  // Human text has high variance (burstiness); AI tends to be more uniform
  const burstinessScore = Math.min(1, burstiness / 12);
  const burstySignal = 1 - burstinessScore; // high = more AI

  // Signal 2: Average sentence length
  const avgSentLen =
    sentenceLengths.reduce((a, b) => a + b, 0) / (sentenceLengths.length || 1);
  // AI tends toward moderate sentence lengths (15–25 words)
  const sentLenScore =
    avgSentLen >= 14 && avgSentLen <= 26
      ? 0.7
      : avgSentLen >= 10 && avgSentLen <= 30
      ? 0.4
      : 0.15;

  // Signal 3: Transition phrase density
  const transitionPhrases = [
    "furthermore",
    "moreover",
    "in addition",
    "additionally",
    "it is worth noting",
    "it should be noted",
    "in conclusion",
    "to summarize",
    "in summary",
    "overall",
    "as a result",
    "consequently",
    "therefore",
    "thus",
    "hence",
    "this means",
    "this suggests",
    "this indicates",
    "importantly",
    "significantly",
    "notably",
    "interestingly",
    "crucially",
  ];
  const lowerText = text.toLowerCase();
  const transitionCount = transitionPhrases.filter((p) =>
    lowerText.includes(p)
  ).length;
  const transitionDensity = Math.min(1, transitionCount / 4);

  // Signal 4: Vocabulary richness (type-token ratio)
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z]/g, "")));
  const ttr = uniqueWords.size / wordCount;
  // AI tends to have moderate TTR; very high or very low is more human-like
  const ttrScore = ttr >= 0.35 && ttr <= 0.65 ? 0.6 : 0.3;

  // Signal 5: Hedging language (more common in AI)
  const hedges = [
    "it is important to",
    "it is essential",
    "plays a crucial role",
    "plays an important role",
    "key aspect",
    "various aspects",
    "numerous",
    "substantial",
    "optimal",
    "utilize",
    "leverage",
    "comprehensive",
    "robust",
    "ensure",
    "facilitate",
    "streamline",
    "seamlessly",
    "innovative",
    "cutting-edge",
  ];
  const hedgeCount = hedges.filter((h) => lowerText.includes(h)).length;
  const hedgeScore = Math.min(1, hedgeCount / 5);

  // Signal 6: First-person personal voice (more human)
  const personalMarkers = ["i ", "i'", "my ", "me ", "we ", "our ", "you know", "honestly", "personally", "i think", "i believe", "i feel", "i was", "i am", "i've", "we've"];
  const personalCount = personalMarkers.filter((m) => lowerText.includes(m)).length;
  const personalScore = Math.min(1, personalCount / 4); // high = more human

  // Weighted AI score
  const aiScore =
    burstySignal * 0.25 +
    sentLenScore * 0.15 +
    transitionDensity * 0.20 +
    ttrScore * 0.10 +
    hedgeScore * 0.20 +
    (1 - personalScore) * 0.10;

  const finalScore = Math.round(aiScore * 100);

  const label: AnalysisResult["label"] =
    finalScore >= 78
      ? "AI Generated"
      : finalScore >= 60
      ? "Likely AI"
      : finalScore >= 42
      ? "Uncertain"
      : finalScore >= 25
      ? "Likely Human"
      : "Human";

  const confidence: AnalysisResult["confidence"] =
    wordCount > 200 ? "High" : wordCount > 80 ? "Medium" : "Low";

  const signals: Signal[] = [
    {
      name: "Sentence Uniformity",
      description:
        burstySignal > 0.6
          ? "Sentence lengths are suspiciously uniform — a common AI pattern"
          : "Natural variation in sentence length detected",
      value: burstySignal,
      direction: burstySignal > 0.5 ? "ai" : "human",
    },
    {
      name: "Structural Transitions",
      description:
        transitionDensity > 0.5
          ? "Heavy use of formal transition phrases typical of AI models"
          : "Low use of formulaic transition language",
      value: transitionDensity,
      direction: transitionDensity > 0.4 ? "ai" : "human",
    },
    {
      name: "Corporate Lexicon",
      description:
        hedgeScore > 0.5
          ? "High frequency of AI-favored buzzwords and hedging language"
          : "Vocabulary appears natural and contextual",
      value: hedgeScore,
      direction: hedgeScore > 0.4 ? "ai" : "human",
    },
    {
      name: "Personal Voice",
      description:
        personalScore < 0.3
          ? "Little to no first-person perspective or personal expression"
          : "Strong personal voice detected — suggests human authorship",
      value: personalScore,
      direction: personalScore > 0.4 ? "human" : "ai",
    },
    {
      name: "Vocabulary Density",
      description:
        ttrScore > 0.5
          ? "Word diversity sits in the AI-typical range"
          : "Vocabulary distribution deviates from AI norms",
      value: ttrScore,
      direction: ttrScore > 0.5 ? "ai" : "neutral",
    },
  ];

  return { score: finalScore, label, confidence, signals, wordCount, sentenceCount };
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }
    const result = analyzeText(text.trim());
    // Simulate a brief processing delay for UX
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
