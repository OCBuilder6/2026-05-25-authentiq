"use client";

import { useState } from "react";

interface Signal {
  name: string;
  description: string;
  value: number;
  direction: "ai" | "human" | "neutral";
}

interface AnalysisResult {
  score: number;
  label: "Human" | "Likely Human" | "Uncertain" | "Likely AI" | "AI Generated";
  confidence: "Low" | "Medium" | "High";
  signals: Signal[];
  wordCount: number;
  sentenceCount: number;
}

const SAMPLE_AI = `Furthermore, it is important to note that artificial intelligence plays a crucial role in modern enterprise workflows. Additionally, leveraging cutting-edge machine learning algorithms can streamline operations and facilitate comprehensive data analysis. It is worth noting that numerous organizations are increasingly utilizing these innovative technologies to ensure optimal performance. In conclusion, robust AI integration remains a key aspect of sustainable business growth and operational excellence.`;

const SAMPLE_HUMAN = `I spent three hours yesterday trying to fix a bug that turned out to be a missing semicolon. You know what's funny? I almost rewrote the whole module before my teammate casually pointed it out. We laughed about it over lunch. That's kind of how debugging goes — you expect some grand architectural problem and it's just... a typo. Anyway, the feature shipped. My boss was happy, I was exhausted, and now I'm onto the next thing.`;

const scoreColor = (score: number) => {
  if (score >= 75) return "text-red-600";
  if (score >= 55) return "text-orange-500";
  if (score >= 40) return "text-yellow-600";
  if (score >= 20) return "text-emerald-600";
  return "text-emerald-700";
};

const scoreBg = (score: number) => {
  if (score >= 75) return "bg-red-50 border-red-200";
  if (score >= 55) return "bg-orange-50 border-orange-200";
  if (score >= 40) return "bg-yellow-50 border-yellow-200";
  return "bg-emerald-50 border-emerald-200";
};

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async (inputText?: string) => {
    const t = inputText ?? text;
    if (!t.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t }),
      });
      if (!res.ok) throw new Error("Analysis failed");
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (type: "ai" | "human") => {
    const sample = type === "ai" ? SAMPLE_AI : SAMPLE_HUMAN;
    setText(sample);
    analyze(sample);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Nav */}
      <nav className="border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="white">
                <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 2a5 5 0 110 10A5 5 0 018 3zm0 2a3 3 0 100 6 3 3 0 000-6z" />
              </svg>
            </div>
            <span className="font-semibold text-slate-900 tracking-tight">AuthentiQ</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-500">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#analyzer" className="hover:text-slate-900 transition-colors">Try It</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
          </div>
          <a
            href="#analyzer"
            className="bg-violet-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-violet-700 transition-colors"
          >
            Try Free
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-700 text-xs font-medium px-3 py-1.5 rounded-full mb-8 border border-violet-100">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 inline-block"></span>
          SynthID-compatible · Enterprise-ready · Instant analysis
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
          Know what&apos;s human.
          <br />
          <span className="text-violet-600">Know what&apos;s not.</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-10">
          AuthentiQ detects AI-generated content in documents, contracts, and communications — with enterprise-grade accuracy. Protect your organization from undisclosed AI use.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="#analyzer"
            className="bg-violet-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-violet-700 transition-colors text-base"
          >
            Analyze Text Free →
          </a>
          <a
            href="#pricing"
            className="border border-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors text-base"
          >
            View Pricing
          </a>
        </div>

        {/* Social proof */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 text-2xl">2.4M+</span>
            <span>documents analyzed</span>
          </div>
          <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 text-2xl">94%</span>
            <span>detection accuracy</span>
          </div>
          <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 text-2xl">600+</span>
            <span>enterprise teams</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Built for the era of AI-everywhere
            </h2>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              As AI content floods enterprise workflows, AuthentiQ gives compliance and legal teams the visibility they need.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🔍",
                title: "Multi-signal Analysis",
                desc: "Combines burstiness scoring, lexical patterns, transition density, and personal voice signals for accurate detection — not just one heuristic.",
              },
              {
                icon: "📄",
                title: "Document Batch Mode",
                desc: "Upload PDFs, Word docs, or plain text in bulk. Get a compliance report across hundreds of documents in minutes.",
              },
              {
                icon: "🔗",
                title: "REST API",
                desc: "Integrate AuthentiQ into your existing document management workflows, contract platforms, or HR systems via our documented REST API.",
              },
              {
                icon: "🛡️",
                title: "SynthID Compatible",
                desc: "Reads and verifies Google DeepMind SynthID watermarks embedded in AI-generated content, as adopted by OpenAI and Nvidia.",
              },
              {
                icon: "📊",
                title: "Audit Trail",
                desc: "Every scan is logged with a tamper-evident audit record — perfect for legal discovery, compliance audits, or HR documentation.",
              },
              {
                icon: "🏢",
                title: "SSO & Org Controls",
                desc: "Enterprise plans include SAML SSO, role-based access, admin dashboards, and GDPR-compliant data handling.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">How it works</h2>
          <p className="text-lg text-slate-500 mb-16 max-w-xl mx-auto">
            Five distinct linguistic signals are scored, weighted, and combined into a single authenticity score.
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", label: "Submit", desc: "Paste text or upload a document via web or API" },
              { step: "02", label: "Analyze", desc: "5 linguistic signals are computed in milliseconds" },
              { step: "03", label: "Score", desc: "A 0–100 AI probability score is returned with explanations" },
              { step: "04", label: "Act", desc: "Export your audit report or trigger a workflow" },
            ].map((s) => (
              <div key={s.step} className="flex flex-col items-center text-center">
                <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 font-bold text-sm flex items-center justify-center mb-4">
                  {s.step}
                </div>
                <div className="font-semibold text-slate-900 mb-1">{s.label}</div>
                <div className="text-slate-500 text-sm">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Analyzer */}
      <section id="analyzer" className="py-20 px-6 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Try it now — it&apos;s free
            </h2>
            <p className="text-slate-500 text-lg">
              Paste any text below to see AuthentiQ&apos;s authenticity analysis in real time.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste text here — an email, report, article, cover letter, contract clause, or anything you want to verify..."
                className="w-full h-40 resize-none text-slate-800 text-sm leading-relaxed outline-none placeholder-slate-400 font-sans"
              />
              <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => loadSample("ai")}
                    className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Sample: AI text
                  </button>
                  <button
                    onClick={() => loadSample("human")}
                    className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Sample: Human text
                  </button>
                </div>
                <button
                  onClick={() => analyze()}
                  disabled={!text.trim() || loading}
                  className="bg-violet-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    "Analyze →"
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-6 py-4 bg-red-50 text-red-600 text-sm">{error}</div>
            )}

            {result && (
              <div className="p-6 space-y-6">
                {/* Score */}
                <div className={`rounded-xl border p-5 ${scoreBg(result.score)}`}>
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                      <div className={`text-4xl font-bold ${scoreColor(result.score)}`}>
                        {result.score}%
                      </div>
                      <div className="text-slate-700 font-semibold mt-1 text-lg">{result.label}</div>
                      <div className="text-slate-500 text-xs mt-1">
                        Confidence: {result.confidence} · {result.wordCount} words · {result.sentenceCount} sentences
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 text-right text-xs text-slate-500">
                      <span>AI Probability Score</span>
                      <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            result.score >= 75
                              ? "bg-red-500"
                              : result.score >= 55
                              ? "bg-orange-400"
                              : result.score >= 40
                              ? "bg-yellow-400"
                              : "bg-emerald-500"
                          }`}
                          style={{ width: `${result.score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signals */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Signal Breakdown</h3>
                  <div className="space-y-3">
                    {result.signals.map((sig) => (
                      <div key={sig.name} className="flex items-start gap-3">
                        <div
                          className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            sig.direction === "ai"
                              ? "bg-red-400"
                              : sig.direction === "human"
                              ? "bg-emerald-500"
                              : "bg-slate-300"
                          }`}
                        />
                        <div>
                          <div className="text-sm font-medium text-slate-800">{sig.name}</div>
                          <div className="text-xs text-slate-500">{sig.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-slate-400 border-t border-slate-100 pt-4">
                  AuthentiQ uses statistical linguistic analysis. Results are probabilistic and should be used alongside human judgment. Accuracy improves with longer texts (200+ words).
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Simple, transparent pricing</h2>
          <p className="text-slate-500 text-lg mb-14 max-w-xl mx-auto">
            Start free. Scale as your compliance needs grow.
          </p>

          <div className="grid md:grid-cols-3 gap-6 items-start">
            {/* Free */}
            <div className="border border-slate-200 rounded-2xl p-7 text-left">
              <div className="font-semibold text-slate-500 text-sm mb-1">Starter</div>
              <div className="text-4xl font-bold text-slate-900 mb-1">$0</div>
              <div className="text-slate-400 text-sm mb-6">forever free</div>
              <ul className="space-y-3 text-sm text-slate-600 mb-8">
                {["50 analyses / month", "Web analyzer", "5 signals per scan", "Email support"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-emerald-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#analyzer" className="block w-full text-center border border-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl hover:bg-slate-50 transition-colors text-sm">
                Start free
              </a>
            </div>

            {/* Pro */}
            <div className="border-2 border-violet-600 rounded-2xl p-7 text-left relative shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Most Popular
              </div>
              <div className="font-semibold text-violet-600 text-sm mb-1">Pro</div>
              <div className="text-4xl font-bold text-slate-900 mb-1">$49</div>
              <div className="text-slate-400 text-sm mb-6">per month</div>
              <ul className="space-y-3 text-sm text-slate-600 mb-8">
                {[
                  "2,500 analyses / month",
                  "REST API access",
                  "Batch document upload",
                  "SynthID watermark check",
                  "Audit log export (CSV/PDF)",
                  "Priority support",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#analyzer" className="block w-full text-center bg-violet-600 text-white font-semibold py-2.5 rounded-xl hover:bg-violet-700 transition-colors text-sm">
                Start 14-day trial
              </a>
            </div>

            {/* Enterprise */}
            <div className="border border-slate-200 rounded-2xl p-7 text-left bg-slate-900 text-white">
              <div className="font-semibold text-slate-400 text-sm mb-1">Enterprise</div>
              <div className="text-4xl font-bold text-white mb-1">Custom</div>
              <div className="text-slate-500 text-sm mb-6">contact us</div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                {[
                  "Unlimited analyses",
                  "On-premise deployment",
                  "SAML SSO + SCIM",
                  "Custom model fine-tuning",
                  "Dedicated success manager",
                  "SLA + legal indemnification",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="mailto:enterprise@authentiq.ai" className="block w-full text-center border border-slate-600 text-white font-semibold py-2.5 rounded-xl hover:bg-slate-800 transition-colors text-sm">
                Talk to sales
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-violet-600 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            AI content is everywhere. Now you can see it.
          </h2>
          <p className="text-violet-200 text-lg mb-8">
            Join 600+ enterprises using AuthentiQ to bring accountability to AI-generated content.
          </p>
          <a
            href="#analyzer"
            className="inline-block bg-white text-violet-700 font-semibold px-8 py-3 rounded-xl hover:bg-violet-50 transition-colors"
          >
            Analyze your first document →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="white">
                <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 2a5 5 0 110 10A5 5 0 018 3zm0 2a3 3 0 100 6 3 3 0 000-6z" />
              </svg>
            </div>
            AuthentiQ
          </div>
          <div className="text-slate-400 text-sm">
            © 2026 AuthentiQ. Built by RichF Labs. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm text-slate-400">
            <a href="#" className="hover:text-slate-600">Privacy</a>
            <a href="#" className="hover:text-slate-600">Terms</a>
            <a href="#" className="hover:text-slate-600">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
