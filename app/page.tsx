"use client";
import { useState, useEffect, useRef } from "react";

interface Improvement {
  category: string;
  detail: string;
}

interface TailorResult {
  tailored_resume: string;
  ats_score: number;
  improvements: Improvement[];
  keywords_matched: string[];
  keywords_missing: string[];
  summary: string;
}

export default function Home() {
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState<TailorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usageCount, setUsageCount] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [copied, setCopied] = useState(false);
  const resumeFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const FREE_LIMIT = 3;

  useEffect(() => {
    const today = new Date().toDateString();
    const stored = localStorage.getItem("resumeai_usage");
    if (stored) {
      const data = JSON.parse(stored);
      if (data.date === today) {
        setUsageCount(data.count);
      } else {
        localStorage.setItem("resumeai_usage", JSON.stringify({ date: today, count: 0 }));
      }
    } else {
      localStorage.setItem("resumeai_usage", JSON.stringify({ date: today, count: 0 }));
    }
    setMounted(true);
  }, []);

  const handleTailor = async () => {
    if (resume.trim().length < 50 || jobDesc.trim().length < 50) return;
    if (usageCount >= FREE_LIMIT) {
      setShowUpgrade(true);
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");
    setShowUpgrade(false);

    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription: jobDesc }),
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
        const newCount = usageCount + 1;
        setUsageCount(newCount);
        localStorage.setItem("resumeai_usage", JSON.stringify({ date: new Date().toDateString(), count: newCount }));
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.tailored_resume);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "from-emerald-600 to-green-600";
    if (score >= 60) return "from-amber-600 to-yellow-600";
    return "from-red-600 to-rose-600";
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Nav */}
      <nav className="fade-in relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-sm font-bold">R</div>
          <span className="text-lg font-semibold tracking-tight">ResumeAI</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-500 hidden sm:block" style={{ fontFamily: "'Space Mono', monospace" }}>
            {mounted ? usageCount : 0}/{FREE_LIMIT} free tailors
          </span>
          <button onClick={() => setShowUpgrade(true)} className="text-sm px-4 py-2 rounded-full border border-orange-500/30 text-orange-400 hover:bg-orange-500/10 transition-all duration-300">
            Upgrade to Pro
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="glow-orb w-[500px] h-[500px] bg-orange-600/10 -top-64 -left-64" style={{ position: 'absolute' }}></div>
        <div className="glow-orb w-[400px] h-[400px] bg-rose-600/10 top-0 -right-48" style={{ position: 'absolute' }}></div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-8 text-center">
          <div className="fade-d1 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs mb-6" style={{ fontFamily: "'Space Mono', monospace" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></span>
            AI-powered resume optimization
          </div>
          <h1 className="fade-d2 text-4xl md:text-6xl font-bold tracking-tight leading-tight mb-4">
            Tailor your resume<br />
            <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-pink-400 bg-clip-text text-transparent">for any job in seconds</span>
          </h1>
          <p className="fade-d3 text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto">
            Paste your resume and the job description. AI rewrites and optimizes it for ATS compatibility with a match score.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="fade-d3 flex justify-center gap-8 md:gap-16 py-6 border-y border-white/5 mb-10">
        {[["ATS", "Optimized"], ["30s", "Per tailoring"], ["100+", "Keywords matched"]].map(([num, label]) => (
          <div key={label} className="text-center">
            <div className="text-xl md:text-2xl font-bold" style={{ fontFamily: "'Space Mono', monospace" }}>{num}</div>
            <div className="text-xs text-zinc-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Main Tool */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Dual Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Resume Input */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/20 to-rose-500/20 rounded-2xl blur-sm group-hover:blur-md transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
            <div className="relative bg-[#12121a] rounded-2xl border border-white/5 overflow-hidden h-full">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                <span className="text-xs text-zinc-500" style={{ fontFamily: "'Space Mono', monospace" }}>
                  Your current resume
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-zinc-600" style={{ fontFamily: "'Space Mono', monospace" }}>
                    {resume.length.toLocaleString()}
                  </span>
                  <label className="inline-flex items-center cursor-pointer relative">
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      style={{ display: "none" }}
                      onChange={async (e) => {
                        if (!e.target.files?.length) return;
                        setIsUploading(true);
                        const file = e.target.files[0];
                        const formData = new FormData();
                        formData.append("file", file);

                        try {
                          const res = await fetch("/api/parse", {
                            method: "POST",
                            body: formData,
                          });
                          const data = await res.json();
                          if (data?.text) setResume(data.text);
                        } catch (err) {
                          // Optionally handle error
                        } finally {
                          setIsUploading(false);
                        }
                      }}
                      ref={resumeFileInputRef}
                    />
                    <button
                      type="button"
                      className="ml-2 px-2 py-0.5 rounded text-xs text-orange-400 border border-orange-400/50 bg-white/0 hover:bg-orange-500/10 transition flex items-center gap-1"
                      style={{ fontFamily: "'Space Mono', monospace" }}
                      disabled={isUploading}
                      onClick={() => {
                        const input = resumeFileInputRef.current;
                        if (input) {
                          input.value = "";
                          input.click();
                        }
                      }}
                    >
                      {isUploading ? (
                        <span>
                          <svg className="inline animate-spin mr-1" height={12} width={12} viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" stroke="#fbbf24" strokeWidth="10" fill="none" opacity="0.25"/>
                            <path d="M50 15a35 35 0 1 1-24.749 10.251" stroke="#fbbf24" strokeWidth="10" fill="none" strokeLinecap="round"/>
                          </svg>
                          Reading...
                        </span>
                      ) : (
                        <>
                          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="inline -mt-0.5">
                            <path d="M12 16v-8m0 8l-5-5m5 5l5-5" strokeLinecap="round" strokeLinejoin="round" />
                            <rect x="4" y="19" width="16" height="2" rx="1" fill="currentColor" className="opacity-20"/>
                          </svg>
                          Upload
                        </>
                      )}
                    </button>
                  </label>
                </span>
              </div>
              <textarea
                className="w-full h-64 p-5 bg-transparent text-zinc-200 text-[14px] leading-relaxed focus:outline-none resize-none placeholder:text-zinc-600"
                placeholder="Paste your current resume here..."
                value={resume}
                onChange={(e) => setResume(e.target.value)}
              />
            </div>
          </div>

          {/* Job Description Input */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-rose-500/20 to-pink-500/20 rounded-2xl blur-sm group-hover:blur-md transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
            <div className="relative bg-[#12121a] rounded-2xl border border-white/5 overflow-hidden h-full">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                <span className="text-xs text-zinc-500" style={{ fontFamily: "'Space Mono', monospace" }}>Job description</span>
                <span className="text-xs text-zinc-600" style={{ fontFamily: "'Space Mono', monospace" }}>{jobDesc.length.toLocaleString()}</span>
              </div>
              <textarea
                className="w-full h-64 p-5 bg-transparent text-zinc-200 text-[14px] leading-relaxed focus:outline-none resize-none placeholder:text-zinc-600"
                placeholder="Paste the job posting you want to apply to..."
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Button */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={handleTailor}
            disabled={loading || resume.trim().length < 50 || jobDesc.trim().length < 50}
            className={`relative px-8 py-3.5 rounded-xl font-semibold text-[15px] transition-all duration-300 ${
              loading ? "bg-orange-600/50 text-orange-200 cursor-wait" :
              (resume.trim().length >= 50 && jobDesc.trim().length >= 50) ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5" :
              "bg-zinc-800 text-zinc-500 cursor-not-allowed"
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                Tailoring your resume...
              </span>
            ) : "Tailor my resume"}
          </button>
          {(resume.trim() || jobDesc.trim()) && !loading && (
            <button onClick={() => { setResume(""); setJobDesc(""); setResult(null); setError(""); }} className="px-4 py-3.5 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-all text-sm">Clear all</button>
          )}
        </div>

        {/* Usage dots */}
        <div className="flex justify-center mt-4">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: FREE_LIMIT }).map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i < (mounted ? usageCount : 0) ? "bg-orange-500" : "bg-zinc-700"}`} />
            ))}
            <span className="text-xs text-zinc-600 ml-2" style={{ fontFamily: "'Space Mono', monospace" }}>{FREE_LIMIT - (mounted ? usageCount : 0)} left today</span>
          </div>
        </div>

        {/* Error */}
        {error && <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}

        {/* Upgrade Banner */}
        {showUpgrade && (
          <div className="mt-8 relative overflow-hidden rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-rose-600 opacity-90"></div>
            <div className="relative z-10 p-8 text-center">
              <h2 className="text-2xl font-bold mb-2">Go unlimited</h2>
              <p className="text-orange-100 mb-6 max-w-md mx-auto">Unlimited resume tailoring, cover letter generation, PDF export, and priority processing.</p>
              <a href="#" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-orange-700 font-bold rounded-xl hover:bg-orange-50 transition-all hover:-translate-y-0.5">
                Upgrade to Pro — $12/mo
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
              <p className="text-orange-200/60 text-xs mt-4">Cancel anytime. Free tailors reset daily.</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="mt-8 space-y-4">

            {/* ATS Score Card */}
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${getScoreBg(result.ats_score)} p-[1px]`}>
              <div className="bg-[#12121a] rounded-2xl p-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex-1">
                    <p className="text-xs text-zinc-500 mb-1" style={{ fontFamily: "'Space Mono', monospace" }}>ATS COMPATIBILITY SCORE</p>
                    <div className="flex items-baseline gap-3 mb-2">
                      <span className={`text-5xl font-bold ${getScoreColor(result.ats_score)}`} style={{ fontFamily: "'Space Mono', monospace" }}>{result.ats_score}</span>
                      <span className="text-zinc-500 text-lg">/100</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mb-3">
                      <div className={`h-full rounded-full transition-all duration-1000 ${getScoreBarColor(result.ats_score)}`} style={{ width: `${result.ats_score}%` }}></div>
                    </div>
                    <p className="text-zinc-400 text-sm">{result.summary}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Keywords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#12121a] rounded-xl border border-emerald-500/10 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span className="text-xs text-zinc-500" style={{ fontFamily: "'Space Mono', monospace" }}>Keywords matched</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords_matched.map((kw, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs border border-emerald-500/20">{kw}</span>
                  ))}
                </div>
              </div>
              <div className="bg-[#12121a] rounded-xl border border-amber-500/10 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  <span className="text-xs text-zinc-500" style={{ fontFamily: "'Space Mono', monospace" }}>Could not include</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords_missing.length > 0 ? result.keywords_missing.map((kw, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs border border-amber-500/20">{kw}</span>
                  )) : <span className="text-zinc-600 text-xs">All keywords matched!</span>}
                </div>
              </div>
            </div>

            {/* Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.improvements.map((imp, i) => (
                <div key={i} className="bg-[#12121a] rounded-xl border border-white/5 p-4">
                  <p className="text-xs text-orange-400 font-medium mb-1">{imp.category}</p>
                  <p className="text-zinc-400 text-sm leading-relaxed">{imp.detail}</p>
                </div>
              ))}
            </div>

            {/* Tailored Resume Output */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/10 to-rose-500/10 rounded-2xl blur-sm"></div>
              <div className="relative bg-[#12121a] rounded-2xl border border-orange-500/10 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                    <span className="text-xs text-zinc-500" style={{ fontFamily: "'Space Mono', monospace" }}>Your tailored resume</span>
                  </div>
                  <button onClick={handleCopy} className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors flex items-center gap-1">
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
                <div className="p-5 text-zinc-300 text-[14px] leading-relaxed whitespace-pre-wrap" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {result.tailored_resume}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: "🎯", title: "ATS optimized", desc: "Your resume is rewritten with the exact keywords ATS systems scan for." },
            { icon: "⚡", title: "30-second tailoring", desc: "What takes 30 minutes manually happens instantly with AI." },
            { icon: "🔒", title: "Your data stays yours", desc: "We never store your resume or job descriptions. Processed and forgotten." },
          ].map((f) => (
            <div key={f.title} className="p-5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-orange-500/20 transition-all duration-300">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-zinc-500 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-16 text-center">
          <h2 className="text-xl font-bold mb-8">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Paste your resume", desc: "Copy your current resume text" },
              { step: "2", title: "Add the job posting", desc: "Paste the job description you want" },
              { step: "3", title: "Get your tailored resume", desc: "AI rewrites it for that specific job" },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-sm font-bold mx-auto mb-3">{s.step}</div>
                <h3 className="font-semibold text-sm mb-1">{s.title}</h3>
                <p className="text-zinc-500 text-xs">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Audience */}
        <div className="mt-16 text-center">
          <h2 className="text-xl font-bold mb-6">Built for job seekers</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {["Recent graduates", "Career changers", "Freelancers", "Developers", "Marketers", "Designers", "Executives", "Remote workers"].map((role) => (
              <span key={role} className="px-4 py-2 rounded-full bg-white/[0.03] border border-white/5 text-zinc-400 text-sm hover:border-orange-500/30 hover:text-orange-400 transition-all duration-300 cursor-default">{role}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-[10px] font-bold">R</div>
              <span className="text-sm text-zinc-500">ResumeAI</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="/privacy" className="text-xs text-zinc-500 hover:text-orange-400 transition-colors">Privacy</a>
              <a href="/terms" className="text-xs text-zinc-500 hover:text-orange-400 transition-colors">Terms</a>
              <a href="/refund" className="text-xs text-zinc-500 hover:text-orange-400 transition-colors">Refund</a>
            </div>
          </div>
          <div className="text-center mt-6 text-xs text-zinc-700" style={{ fontFamily: "'Space Mono', monospace" }}>&copy; 2026 ResumeAI. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
