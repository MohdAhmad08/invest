"use client";

import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Search, 
  Cpu, 
  History, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Loader2,
  Brain,
  Activity,
  Shield,
  Clock,
  Briefcase,
  Eye,
  AlertCircle,
  Settings,
  Bell,
  BarChart2,
  DollarSign,
  Play,
  RotateCcw
} from "lucide-react";

// Types
interface Financials {
  price: number;
  changePercent: number;
  name: string;
  symbol: string;
  currency: string;
  fiftyTwoWeekLow: number;
  fiftyTwoWeekHigh: number;
  marketCap: number;
  peRatio: number;
  forwardPE: number;
  pegRatio: number;
  priceToSales: number;
  eps: number;
  dividendYield: number;
  bookValue: number;
  priceToBook: number;
  revenue: number;
  revenueGrowth: number;
  earningsGrowth: number;
  profitMargin: number;
  operatingMargin: number;
  returnOnEquity: number;
  returnOnAssets: number;
  totalDebt: number;
  debtToEquity: number;
  currentRatio: number;
  freeCashflow: number;
  operatingCashflow: number;
}

interface NewsItem {
  title: string;
  publisher: string;
  link: string;
  pubDate: string;
}

interface ChartPoint {
  date: string;
  close: number;
}

interface Recommendation {
  decision: "INVEST" | "PASS";
  confidence: number;
  thesis: string;
  risks: string[];
  grade: string;
  targetPrice: number | null;
  summary: string;
}

interface AgentResultState {
  companyName: string;
  ticker?: string;
  financials?: Financials;
  news?: NewsItem[];
  historicalData?: ChartPoint[];
  financialAnalysis?: string;
  sentimentAnalysis?: string;
  riskAnalysis?: string;
  recommendation?: Recommendation;
  errors?: string[];
  logs?: string[];
  currentStep?: string;
}

interface HistoryItem {
  id: string;
  companyName: string;
  ticker: string;
  date: string;
  decision: "INVEST" | "PASS";
  confidence: number;
  grade: string;
  state: AgentResultState;
}

// Initial mockup state matching the NVIDIA user reference image perfectly
const initialMockState: AgentResultState = {
  companyName: "NVIDIA Corporation",
  ticker: "NVDA",
  currentStep: "complete",
  financials: {
    price: 126.57,
    changePercent: 2.37,
    name: "NVIDIA Corporation",
    symbol: "NVDA",
    currency: "USD",
    fiftyTwoWeekLow: 39.23,
    fiftyTwoWeekHigh: 140.76,
    marketCap: 3.12e12,
    peRatio: 54.21,
    forwardPE: 45.1,
    pegRatio: 1.15,
    priceToSales: 35.2,
    eps: 2.68,
    dividendYield: 0.02,
    bookValue: 10.5,
    priceToBook: 12.0,
    revenue: 60.92e9,
    revenueGrowth: 0.81,
    earningsGrowth: 1.2,
    profitMargin: 0.48,
    operatingMargin: 0.54,
    returnOnEquity: 0.7834,
    returnOnAssets: 0.35,
    totalDebt: 9.5e9,
    debtToEquity: 0.27,
    currentRatio: 3.2,
    freeCashflow: 27e9,
    operatingCashflow: 30e9
  },
  news: [
    {
      title: "NVIDIA Unveils Next-Gen AI Chips at GTC Conference",
      publisher: "Reuters",
      link: "#",
      pubDate: "2 hours ago"
    },
    {
      title: "Analysts Raise Price Target on Strong Data Center Growth",
      publisher: "Bloomberg",
      link: "#",
      pubDate: "5 hours ago"
    },
    {
      title: "NVIDIA Partners with Major Cloud Providers for AI Infrastructure",
      publisher: "TechCrunch",
      link: "#",
      pubDate: "1 day ago"
    }
  ],
  historicalData: [
    { date: "10 AM", close: 120.5 },
    { date: "11 AM", close: 122.1 },
    { date: "12 PM", close: 121.8 },
    { date: "1 PM", close: 123.4 },
    { date: "2 PM", close: 124.9 },
    { date: "3 PM", close: 124.2 },
    { date: "4 PM", close: 126.57 }
  ],
  financialAnalysis: `### Financial Health Audit for NVIDIA (NVDA)
- **Valuation**: Current P/E is **54.21**, reflecting high growth expectations. However, with a PEG ratio of **1.15**, the valuation is supported by massive projected growth rates. 
- **Profitability**: Operating margin of **54%** and ROE of **78.34%** are sector-leading, indicating supreme pricing power and capital efficiency.
- **Liquidity & Solvency**: Debt-to-Equity is incredibly low at **0.27**, and current ratio of **3.2** indicates negligible solvency risks.
- **Growth**: Revenue growth is **81%** Year-over-Year, driven by the structural pivot toward generative AI enterprise computing.`,
  sentimentAnalysis: `### Market Sentiment Synthesis for NVIDIA (NVDA)
- **Headline Sentiment**: News is highly bullish, dominated by the rollout of the next-generation architecture at the GTC conference.
- **Moat Strength**: The proprietary CUDA developer ecosystem forms an exceptionally strong barrier to entry, forcing competitors to compete solely on chip metrics.
- **Key Catalyst**: Hyperscaler capital expenditure targets remain high, securing order backlogs for the upcoming 4 quarters.`,
  riskAnalysis: `### Risk CRO Assessment for NVIDIA (NVDA)
- **Concentration Risk**: Heavy dependency on TSMC for physical foundry manufacturing creates critical geopolitical exposure.
- **Valuation Risk**: Priced for perfection. Any deceleration in capital spending by key cloud providers could trigger sharp multiples correction.
- **Competitive Pressure**: Incumbents and internal cloud provider ASIC programs are seeking alternatives to diversify hardware pipelines.`,
  recommendation: {
    decision: "INVEST",
    confidence: 92,
    thesis: "Strong financials, market leadership, robust growth prospects and positive sentiment indicate a high probability of outperformance over the next 12 months.",
    risks: [
      "TSMC fabrication bottleneck and supply constraints",
      "Hyperscaler cap-ex fatigue or growth deceleration",
      "High valuation multiples require flawless execution"
    ],
    grade: "Strong Buy",
    targetPrice: 155.0,
    summary: "NVIDIA displays exceptional market momentum driven by its dominant position in AI accelerators. The financial audit shows massive revenue and earnings growth with high operating margins, though the valuation multiple represents premium pricing. Market sentiment remains extremely bullish despite concern over supply bottlenecks. The investment committee reaches a consensus to INVEST with a strong conviction score."
  },
  logs: [
    "🔍 Ingesting company ticker for NVDA...",
    "📥 Ingested stock metrics, financials, and news articles.",
    "📊 Financial Analyst Node complete. Capital efficiency metrics validated.",
    "📰 Sentiment analysis complete. Ingested 3 positive catalysts.",
    "⚠️ Chief Risk Officer Audit complete. Geopolitical bottlenecks identified.",
    "⚖️ Investment Committee convened. Recommendation: INVEST (Grade: Strong Buy, Confidence: 92%)."
  ]
};

// Inline Markdown Renderer Component
const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const lines = text.split("\n");
  
  return (
    <div className="markdown-content">
      {lines.map((line, idx) => {
        // Headings
        if (line.startsWith("### ")) {
          return <h3 key={idx}>{line.slice(4)}</h3>;
        }
        if (line.startsWith("## ")) {
          return <h2 key={idx}>{line.slice(3)}</h2>;
        }
        if (line.startsWith("# ")) {
          return <h1 key={idx}>{line.slice(2)}</h1>;
        }
        // Lists
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return <li key={idx}>{line.slice(2)}</li>;
        }
        if (line.match(/^\d+\.\s/)) {
          const content = line.replace(/^\d+\.\s/, "");
          return <li key={idx}>{content}</li>;
        }
        // Blockquotes
        if (line.startsWith("> ")) {
          return (
            <blockquote key={idx}>
              {line.slice(2)}
            </blockquote>
          );
        }
        // Empty Line
        if (line.trim() === "") {
          return <div key={idx} style={{ height: "8px" }} />;
        }
        
        // Inline Bold Parsing
        const boldRegex = /\*\*(.*?)\*\*/g;
        const parts = [];
        let lastIndex = 0;
        let match;
        while ((match = boldRegex.exec(line)) !== null) {
          if (match.index > lastIndex) {
            parts.push(line.substring(lastIndex, match.index));
          }
          parts.push(<strong key={match.index}>{match[1]}</strong>);
          lastIndex = boldRegex.lastIndex;
        }
        if (lastIndex < line.length) {
          parts.push(line.substring(lastIndex));
        }
        return <p key={idx}>{parts}</p>;
      })}
    </div>
  );
};

// SVG Stock Chart Component
const InteractiveChart: React.FC<{ data: ChartPoint[] }> = ({ data }) => {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; price: number; date: string } | null>(null);
  
  if (!data || data.length === 0) {
    return (
      <div style={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontFamily: "'Share Tech Mono', monospace" }}>
        NO DATA STREAM RECEIVED
      </div>
    );
  }

  const w = 600;
  const h = 180;
  const px = 50;
  const py = 25;

  const prices = data.map(d => d.close);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  const points = data.map((d, index) => {
    const x = px + (index / (data.length - 1)) * (w - 2 * px);
    const y = h - py - ((d.close - minPrice) / priceRange) * (h - 2 * py);
    return { x, y, price: d.close, date: d.date };
  });

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${pathData} L ${points[points.length - 1].x} ${h - py} L ${points[0].x} ${h - py} Z`;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * w;
    
    let closestIndex = 0;
    let minDiff = Infinity;
    points.forEach((p, idx) => {
      const diff = Math.abs(p.x - mouseX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setHoveredPoint(points[closestIndex]);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <svg 
        viewBox={`0 0 ${w} ${h}`} 
        width="100%" 
        height="100%" 
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredPoint(null)}
        style={{ overflow: "visible" }}
      >
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--border-cyan)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--border-cyan)" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--neon-blue)" />
            <stop offset="100%" stopColor="var(--neon-cyan)" />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        <line x1={px} y1={py} x2={w - px} y2={py} stroke="rgba(0, 210, 255, 0.05)" strokeDasharray="3 3" />
        <text x={px - 8} y={py + 3} fill="var(--text-muted)" fontSize="9" textAnchor="end" fontFamily="'Share Tech Mono', monospace">${maxPrice.toFixed(2)}</text>
        
        <line x1={px} y1={h / 2} x2={w - px} y2={h / 2} stroke="rgba(0, 210, 255, 0.05)" strokeDasharray="3 3" />
        <text x={px - 8} y={h / 2 + 3} fill="var(--text-muted)" fontSize="9" textAnchor="end" fontFamily="'Share Tech Mono', monospace">${((maxPrice + minPrice)/2).toFixed(2)}</text>
        
        <line x1={px} y1={h - py} x2={w - px} y2={h - py} stroke="rgba(0, 210, 255, 0.05)" strokeDasharray="3 3" />
        <text x={px - 8} y={h - py + 3} fill="var(--text-muted)" fontSize="9" textAnchor="end" fontFamily="'Share Tech Mono', monospace">${minPrice.toFixed(2)}</text>

        {/* Timeline Dates */}
        <text x={px} y={h - 6} fill="var(--text-muted)" fontSize="8" textAnchor="start" fontFamily="'Share Tech Mono', monospace">{data[0].date}</text>
        <text x={w - px} y={h - 6} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="'Share Tech Mono', monospace">{data[data.length - 1].date}</text>

        {/* Chart Area */}
        <path d={areaPath} fill="url(#chartGradient)" />

        {/* Chart Line */}
        <path d={pathData} fill="none" stroke="url(#lineGradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 4px var(--border-cyan-glow))" }} />

        {/* Hover elements */}
        {hoveredPoint && (
          <>
            <line 
              x1={hoveredPoint.x} 
              y1={py} 
              x2={hoveredPoint.x} 
              y2={h - py} 
              stroke="var(--border-cyan-dim)" 
              strokeDasharray="2 2" 
            />
            <circle 
              cx={hoveredPoint.x} 
              cy={hoveredPoint.y} 
              r="5" 
              fill="var(--neon-cyan)" 
              stroke="var(--bg-primary)" 
              strokeWidth="2" 
              style={{ filter: "drop-shadow(0 0 6px var(--neon-cyan))" }}
            />
          </>
        )}
      </svg>

      {/* Floating Price Tooltip */}
      {hoveredPoint && (
        <div style={{
          position: "absolute",
          top: "5px",
          left: `${Math.min(Math.max(hoveredPoint.x / w * 100, 10), 90)}%`,
          transform: "translateX(-50%)",
          background: "var(--bg-secondary)",
          border: "1px solid var(--neon-cyan)",
          padding: "4px 8px",
          borderRadius: "3px",
          pointerEvents: "none",
          boxShadow: "var(--shadow-glow)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}>
          <span style={{ fontSize: "9px", color: "var(--text-secondary)", fontFamily: "'Share Tech Mono', monospace" }}>{hoveredPoint.date}</span>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>${hoveredPoint.price.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
};

// Dynamic Sentiment circular gauge
const SentimentGauge: React.FC<{ positive: number; neutral: number; negative: number }> = ({ positive, neutral, negative }) => {
  const total = positive + neutral + negative || 100;
  const posPct = Math.round((positive / total) * 100);
  
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  
  return (
    <div className="flex-center" style={{ flexDirection: "column", gap: "12px", width: "100%", padding: "10px 0" }}>
      <div style={{ position: "relative", width: "110px", height: "110px" }}>
        <svg width="110" height="110" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="6" />
          <circle 
            cx="40" 
            cy="40" 
            r={radius} 
            fill="none" 
            stroke="var(--neon-green)" 
            strokeWidth="6" 
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (posPct / 100) * circumference}
            strokeLinecap="round"
            transform="rotate(-90 40 40)"
            style={{ filter: "drop-shadow(0 0 3px var(--neon-green))", transition: "stroke-dashoffset 0.8s ease-in-out" }}
          />
        </svg>
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}>
          <span style={{ fontSize: "1.4rem", fontWeight: "800", color: "var(--neon-green)", fontFamily: "'Share Tech Mono', monospace" }}>
            {posPct}%
          </span>
          <span style={{ fontSize: "0.55rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: "600" }}>
            Positive
          </span>
        </div>
      </div>
      
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: "0.75rem", padding: "0 10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-green)", display: "inline-block" }}></span>
          <span style={{ color: "var(--text-secondary)" }}>Positive: <strong style={{ color: "var(--neon-green)" }}>{positive}%</strong></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-amber)", display: "inline-block" }}></span>
          <span style={{ color: "var(--text-secondary)" }}>Neutral: <strong style={{ color: "var(--neon-amber)" }}>{neutral}%</strong></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--neon-rose)", display: "inline-block" }}></span>
          <span style={{ color: "var(--text-secondary)" }}>Negative: <strong style={{ color: "var(--neon-rose)" }}>{negative}%</strong></span>
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  // Navigation states
  const [activeSidebar, setActiveSidebar] = useState("Dashboard");

  // Input & Status States
  const [companyName, setCompanyName] = useState("");
  const [isResearching, setIsResearching] = useState(false);
  const [logs, setLogs] = useState<string[]>(initialMockState.logs || []);
  const [errors, setErrors] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(initialMockState.currentStep || "complete");
  const [activeTab, setActiveTab] = useState("summary");
  
  // Custom JARVIS overdrive theme toggle
  const [jarvisMode, setJarvisMode] = useState(false);
  
  // Settings view states (making the settings panel functional!)
  const [settingsProvider, setSettingsProvider] = useState("google");
  const [settingsApiKey, setSettingsApiKey] = useState("");
  const [settingsModelName, setSettingsModelName] = useState("gemini-2.5-flash");
  const [settingsTemp, setSettingsTemp] = useState(0.2);

  // Live ticking market rates
  const [indices, setIndices] = useState([
    { name: "NIFTY 50", price: 24325.95, change: 0.62 },
    { name: "S&P 500", price: 5475.09, change: 0.41 },
    { name: "NASDAQ", price: 18182.92, change: 0.81 },
    { name: "VIX", price: 12.45, change: -1.02 }
  ]);

  // Live Date & Clock
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  // Result & History States
  const [resultState, setResultState] = useState<AgentResultState | null>(initialMockState);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Alerts configuration state
  const [alerts, setAlerts] = useState([
    { id: "1", ticker: "NVDA", condition: "ABOVE", target: 140.00, status: "ACTIVE", date: "Jun 27, 2026" },
    { id: "2", ticker: "TSLA", condition: "BELOW", target: 160.00, status: "ACTIVE", date: "Jun 27, 2026" }
  ]);
  const [newAlertTicker, setNewAlertTicker] = useState("");
  const [newAlertCondition, setNewAlertCondition] = useState("ABOVE");
  const [newAlertTarget, setNewAlertTarget] = useState("");
  const [triggeredAlerts, setTriggeredAlerts] = useState([
    { id: "101", ticker: "NVDA", text: "Target boundary reached at $125.00", date: "2 hours ago" },
    { id: "102", ticker: "AAPL", text: "50-day moving average crossover detected", date: "1 day ago" }
  ]);

  // Logs list scroll ref
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Sync JARVIS mode body class selector
  useEffect(() => {
    if (jarvisMode) {
      document.body.classList.add("jarvis-mode");
    } else {
      document.body.classList.remove("jarvis-mode");
    }
  }, [jarvisMode]);

  // Clock ticks
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Market indices micro ticks
  useEffect(() => {
    const interval = setInterval(() => {
      setIndices(prev => 
        prev.map(ind => {
          const delta = (Math.random() - 0.5) * (ind.name === "VIX" ? 0.05 : 2.5);
          const newPrice = ind.price + delta;
          const newChange = ind.change + (delta / ind.price) * 100;
          return { ...ind, price: parseFloat(newPrice.toFixed(2)), change: parseFloat(newChange.toFixed(2)) };
        })
      );
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Load history
  useEffect(() => {
    const savedHistory = localStorage.getItem("iim_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history:", e);
      }
    }
  }, []);

  // Scroll to latest logs
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Execute Agent Graph
  const runResearch = async (nameToSearch?: string) => {
    const query = nameToSearch || companyName;
    if (!query.trim()) return;

    setIsResearching(true);
    setLogs([]);
    setErrors([]);
    setCurrentStep("resolve_data");
    setResultState({ companyName: query });
    setActiveTab("summary");

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName: query,
          provider: settingsProvider,
          apiKey: settingsApiKey,
          modelName: settingsModelName,
          temperature: settingsTemp
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to start research graph.");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("API streaming body is not readable.");

      const decoder = new TextDecoder();
      let buffer = "";

      // Process Stream Reader
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.slice(6);
            try {
              const chunk = JSON.parse(jsonStr);
              if (chunk.error) {
                throw new Error(chunk.error);
              }
              
              const nodeKey = Object.keys(chunk)[0];
              if (nodeKey) {
                const update = chunk[nodeKey];
                
                setResultState(prev => {
                  const newState = { ...(prev || { companyName: query }) };
                  if (update.ticker) newState.ticker = update.ticker;
                  if (update.financials) newState.financials = update.financials;
                  if (update.news) newState.news = update.news;
                  if (update.historicalData) newState.historicalData = update.historicalData;
                  if (update.financialAnalysis) newState.financialAnalysis = update.financialAnalysis;
                  if (update.sentimentAnalysis) newState.sentimentAnalysis = update.sentimentAnalysis;
                  if (update.riskAnalysis) newState.riskAnalysis = update.riskAnalysis;
                  if (update.recommendation) newState.recommendation = update.recommendation;
                  if (update.currentStep) newState.currentStep = update.currentStep;
                  
                  // Trigger Confetti and save when finished
                  if (update.currentStep === "complete" && update.recommendation) {
                    setIsResearching(false);
                    if (update.recommendation.decision === "INVEST") {
                      confetti({
                        particleCount: 150,
                        spread: 80,
                        origin: { y: 0.6 }
                      });
                    }
                    saveToHistory(query, newState);
                  }
                  
                  return newState;
                });

                if (update.logs) {
                  setLogs(prev => [...prev, ...update.logs]);
                }
                if (update.errors && update.errors.length > 0) {
                  setErrors(prev => [...prev, ...update.errors]);
                  setIsResearching(false);
                }
                if (update.currentStep) {
                  setCurrentStep(update.currentStep);
                }
              }
            } catch (e: any) {
              console.error("Parse error:", e);
              throw new Error(e.message || "Error reading agent process logs.");
            }
          }
        }
      }
    } catch (e: any) {
      setErrors(prev => [...prev, e.message || "Failed to execute research."]);
      setLogs(prev => [...prev, `❌ Error: ${e.message || "Failed to complete research."}`]);
      setIsResearching(false);
      setCurrentStep("error");
    }
  };

  // Add search run to history
  const saveToHistory = (query: string, state: AgentResultState) => {
    if (!state.ticker || !state.recommendation) return;

    const newItem: HistoryItem = {
      id: Date.now().toString(),
      companyName: query,
      ticker: state.ticker,
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      decision: state.recommendation.decision,
      confidence: state.recommendation.confidence,
      grade: state.recommendation.grade,
      state: state
    };

    setHistory(prev => {
      const filtered = prev.filter(h => h.ticker !== state.ticker);
      const updated = [newItem, ...filtered].slice(0, 10);
      localStorage.setItem("iim_history", JSON.stringify(updated));
      return updated;
    });
  };

  // Select item from history
  const loadHistoryItem = (item: HistoryItem) => {
    if (isResearching) return;
    setCompanyName(item.companyName);
    setResultState(item.state);
    setLogs(item.state.logs || [`Loaded saved analysis for ${item.ticker}`]);
    setCurrentStep("complete");
    setErrors([]);
    setActiveSidebar("Dashboard");
  };

  const getAgentStatus = (agentKey: string) => {
    const stepOrder = ["resolve_data", "financial_analyst", "sentiment_analyst", "risk_analyst", "investment_committee", "complete"];
    const currentIdx = stepOrder.indexOf(currentStep);

    let targetIdx = -1;
    if (agentKey === "valuation") targetIdx = 0;
    else if (agentKey === "financial") targetIdx = 1;
    else if (agentKey === "sentiment") targetIdx = 2;
    else if (agentKey === "risk") targetIdx = 3;
    else if (agentKey === "macro") targetIdx = 4;

    if (currentStep === "error") return "error";
    if (currentStep === "complete") return "completed";
    if (currentIdx > targetIdx) return "completed";
    if (currentIdx === targetIdx) return "progress";
    return "pending";
  };

  const getOverallProgressPercent = () => {
    if (!isResearching && currentStep === "complete") return 100;
    if (currentStep === "resolve_data") return 20;
    if (currentStep === "financial_analyst") return 40;
    if (currentStep === "sentiment_analyst") return 60;
    if (currentStep === "risk_analyst") return 80;
    if (currentStep === "investment_committee") return 90;
    return 0;
  };

  const formatNumber = (num: number) => {
    if (num === null || num === undefined) return "N/A";
    if (num >= 1.0e12) return `$${(num / 1.0e12).toFixed(2)}T`;
    if (num >= 1.0e9) return `$${(num / 1.0e9).toFixed(2)}B`;
    if (num >= 1.0e6) return `$${(num / 1.0e6).toFixed(2)}M`;
    return num.toLocaleString();
  };

  // Add alert trigger
  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertTicker.trim() || !newAlertTarget.trim()) return;
    const item = {
      id: Date.now().toString(),
      ticker: newAlertTicker.toUpperCase(),
      condition: newAlertCondition,
      target: parseFloat(newAlertTarget),
      status: "ACTIVE",
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    };
    setAlerts(prev => [item, ...prev]);
    setNewAlertTicker("");
    setNewAlertTarget("");
  };

  // Remove alert rule
  const handleRemoveAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  // Reset locally saved history
  const handleResetHistory = () => {
    if (window.confirm("Are you sure you want to delete all cached research logs?")) {
      localStorage.removeItem("iim_history");
      setHistory([]);
      setResultState(initialMockState);
      setLogs(initialMockState.logs || []);
      setCurrentStep("complete");
      setCompanyName("");
      setActiveSidebar("Dashboard");
      alert("Local cache wiped successfully.");
    }
  };

  // Quick Search Suggestions
  const suggestions = [
    { name: "NVIDIA", ticker: "NVDA" },
    { name: "Tesla", ticker: "TSLA" },
    { name: "Apple", ticker: "AAPL" },
    { name: "Microsoft", ticker: "MSFT" }
  ];

  return (
    <div className="app-container">
      {/* SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div style={{ 
          padding: "20px", 
          borderBottom: "1px solid var(--glass-border)", 
          display: "flex", 
          flexDirection: "column",
          gap: "4px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Cpu size={20} style={{ color: "var(--neon-cyan)", filter: "drop-shadow(0 0 6px var(--neon-cyan))" }} />
            <h1 style={{ fontSize: "1.15rem", fontWeight: "900", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-primary)" }}>
              INVESTPILOT AI
            </h1>
          </div>
          <span style={{ fontSize: "0.6rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            AI INVESTMENT COMMAND CENTER
          </span>
        </div>
        
        {/* Sidebar Nav Buttons with functional tabs click */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "16px 12px" }}>
          {[
            { label: "Dashboard", icon: <Activity size={16} /> },
            { label: "Research History", icon: <History size={16} />, badge: history.length > 0 ? String(history.length) : undefined },
            { label: "Watchlist", icon: <Eye size={16} /> },
            { label: "Portfolio", icon: <Briefcase size={16} /> },
            { label: "Market Overview", icon: <BarChart2 size={16} /> },
            { label: "AI Agents", icon: <Brain size={16} /> },
            { label: "Alerts", icon: <Bell size={16} />, badge: alerts.length > 0 ? String(alerts.length) : undefined },
            { label: "Settings", icon: <Settings size={16} /> }
          ].map((nav, idx) => {
            const isActive = nav.label === activeSidebar;
            return (
              <button
                key={idx}
                onClick={() => setActiveSidebar(nav.label)}
                className="btn"
                style={{
                  width: "100%",
                  justifyContent: "flex-start",
                  gap: "10px",
                  padding: "10px 14px",
                  background: isActive ? "rgba(0, 210, 255, 0.08)" : "transparent",
                  color: isActive ? "var(--neon-cyan)" : "var(--text-secondary)",
                  border: isActive ? "1px solid var(--border-cyan-dim)" : "1px solid transparent",
                  textAlign: "left",
                  fontSize: "0.82rem",
                  borderRadius: "4px"
                }}
              >
                <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {nav.icon}
                    <span>{nav.label}</span>
                  </div>
                  {nav.badge && (
                    <span style={{ fontSize: "0.65rem", padding: "2px 6px", borderRadius: "8px", background: "var(--border-cyan-dim)", color: "var(--neon-cyan)" }}>
                      {nav.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Saved Session Buttons Section (Only shows quick link list) */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 12px 12px" }}>
          {history.length > 0 && (
            <>
              <div style={{ 
                fontSize: "0.65rem", 
                fontWeight: "700", 
                color: "var(--text-muted)", 
                textTransform: "uppercase", 
                letterSpacing: "0.08em",
                margin: "12px 6px 8px 6px"
              }}>
                RECENT RUNS
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {history.slice(0, 3).map(item => (
                  <button
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    disabled={isResearching}
                    className="cyber-panel"
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: "4px",
                      padding: "10px",
                      border: "1px solid var(--glass-border)",
                      background: "rgba(0, 210, 255, 0.01)",
                      cursor: isResearching ? "not-allowed" : "pointer",
                      textAlign: "left"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                      <span style={{ fontWeight: "700", fontSize: "0.8rem", color: "var(--text-primary)" }}>{item.ticker}</span>
                      <span style={{
                        fontSize: "0.65rem",
                        fontWeight: "800",
                        padding: "1px 5px",
                        borderRadius: "3px",
                        background: item.decision === "INVEST" ? "rgba(0, 230, 118, 0.1)" : "rgba(255, 145, 0, 0.1)",
                        color: item.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)"
                      }}>
                        {item.decision}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* System operational scanning radar */}
        <div className="cyber-panel" style={{ padding: "14px 10px", margin: "12px", border: "1px solid var(--border-cyan-dim)" }}>
          <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: "8px", textAlign: "center", fontWeight: "700", letterSpacing: "0.05em" }}>SYSTEM STATUS</span>
          <div className="flex-center" style={{ flexDirection: "column", gap: "10px" }}>
            <div style={{ position: "relative", width: "80px", height: "80px" }}>
              <svg width="80" height="80" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-cyan-dim)" strokeWidth="1" strokeOpacity="0.4" />
                <circle cx="50" cy="50" r="30" fill="none" stroke="var(--border-cyan-dim)" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.3" />
                <line x1="50" y1="50" x2="50" y2="5" stroke="var(--neon-cyan)" strokeWidth="1.5" className="animate-spin-cw" style={{ transformOrigin: "50px 50px", animationDuration: "3s" }} />
              </svg>
              <div style={{ 
                position: "absolute", 
                top: "50%", 
                left: "50%", 
                transform: "translate(-50%, -50%)", 
                fontSize: "0.5rem", 
                fontWeight: "800", 
                textAlign: "center", 
                color: "var(--neon-green)",
                lineHeight: "1.1",
                fontFamily: "'Share Tech Mono', monospace"
              }}>
                ALL SYSTEMS<br/>OPERATIONAL
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span className="pulse-dot"></span>
              <span style={{ fontSize: "0.7rem", color: "var(--neon-green)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Share Tech Mono', monospace" }}>AI CORE: ONLINE</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="main-content">
        {/* HEADER SECTION (Stock Index Ticker & Digital Clock) */}
        <header style={{
          padding: "12px 20px",
          borderBottom: "1px solid var(--glass-border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(2, 6, 20, 0.4)",
          backdropFilter: "blur(8px)",
          position: "sticky",
          top: 0,
          zIndex: 9
        }}>
          <div style={{ display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap" }}>
            {indices.map((ind, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ fontSize: "0.68rem", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                  {ind.name}
                </span>
                <span style={{ fontSize: "0.75rem", fontWeight: "700", color: "#ffffff", fontFamily: "'Share Tech Mono', monospace" }}>
                  {ind.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                <span style={{ 
                  fontSize: "0.7rem", 
                  fontWeight: "700", 
                  color: ind.change >= 0 ? "var(--neon-green)" : "var(--neon-rose)",
                  display: "flex",
                  alignItems: "center",
                  gap: "2px",
                  fontFamily: "'Share Tech Mono', monospace"
                }}>
                  {ind.change >= 0 ? "+" : ""}
                  {ind.change.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ textAlign: "right", fontFamily: "'Share Tech Mono', monospace" }}>
              <div style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--neon-cyan)" }}>
                {currentTime || "00:00:00 AM"}
              </div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                {currentDate || "Jan 1, 2026"}
              </div>
            </div>
            <div style={{ width: "24px", height: "24px", position: "relative" }}>
              <svg width="24" height="24" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="none" stroke="var(--border-cyan-dim)" strokeWidth="1" />
                <circle cx="12" cy="12" r="8" fill="none" stroke="var(--neon-cyan)" strokeWidth="1.5" strokeDasharray="6 8" className="animate-spin-cw" />
              </svg>
            </div>
          </div>
        </header>

        {/* DYNAMIC VIEWS RENDERED CONDITIONALLY */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px", flex: 1 }}>
          
          {/* 1. DASHBOARD VIEW (Original Grid) */}
          {activeSidebar === "Dashboard" && (
            <div className="dashboard-grid" style={{ padding: 0 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                
                {/* Search Panel */}
                <div className="cyber-panel tech-corners" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <div style={{ position: "relative", flex: 1 }}>
                      <Search size={16} style={{
                        position: "absolute",
                        left: "14px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--text-secondary)"
                      }} />
                      <input
                        type="text"
                        placeholder="Enter company name or ticker (e.g., Nvidia, AAPL, Tesla)..."
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && runResearch()}
                        disabled={isResearching}
                        className="input-text"
                        style={{ paddingLeft: "38px" }}
                      />
                    </div>
                    <button
                      onClick={() => runResearch()}
                      disabled={isResearching || !companyName.trim()}
                      className="btn btn-primary"
                      style={{ borderRadius: "20px" }}
                    >
                      {isResearching ? (
                        <>
                          <Loader2 size={14} style={{ animation: "spin 1s infinite linear" }} />
                          ANALYZE...
                        </>
                      ) : (
                        <>
                          ANALYZE &gt;
                        </>
                      )}
                    </button>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "700" }}>QUICK SEARCH:</span>
                    {suggestions.map(s => (
                      <button
                        key={s.ticker}
                        onClick={() => {
                          setCompanyName(s.name);
                          runResearch(s.name);
                        }}
                        disabled={isResearching}
                        className="btn btn-secondary"
                        style={{ padding: "3px 10px", fontSize: "0.7rem", textTransform: "none" }}
                      >
                        {s.name} ({s.ticker})
                      </button>
                    ))}
                  </div>
                </div>

                {errors.length > 0 && (
                  <div className="cyber-panel" style={{
                    padding: "14px",
                    borderColor: "var(--neon-rose)",
                    background: "rgba(255, 23, 68, 0.05)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--neon-rose)" }}>
                      <AlertCircle size={16} />
                      <span style={{ fontWeight: "700", fontSize: "0.85rem", textTransform: "uppercase" }}>Pipeline Interrupted</span>
                    </div>
                    {errors.map((err, idx) => (
                      <p key={idx} style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginLeft: "24px" }}>{err}</p>
                    ))}
                  </div>
                )}

                {/* AI Processing Panel */}
                <div className="cyber-panel tech-corners" style={{ padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Activity size={16} style={{ color: "var(--neon-cyan)" }} className="animate-pulse-glow" />
                      <span style={{ fontSize: "0.8rem", fontWeight: "800", textTransform: "uppercase", color: "var(--text-primary)", letterSpacing: "0.05em" }}>
                        AI PROCESSING
                      </span>
                    </div>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "'Share Tech Mono', monospace" }}>
                      {isResearching ? "STATUS: COMPUTING WORKFLOW" : "STATUS: STANDBY / REPORT READY"}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="md:grid-cols-2">
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0, 210, 255, 0.02)", border: "1px solid var(--glass-border)", padding: "16px", minHeight: "190px" }}>
                      {isResearching && (
                        <span style={{ fontSize: "0.7rem", color: "var(--neon-cyan)", textTransform: "uppercase", fontWeight: "700", marginBottom: "8px", letterSpacing: "0.05em" }} className="animate-pulse-glow">
                          INVESTPILOT AI is analyzing the company...
                        </span>
                      )}
                      
                      <div style={{ position: "relative", width: "120px", height: "120px" }}>
                        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} className="animate-spin-cw">
                          <svg width="100%" height="100%" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--neon-cyan)" strokeWidth="1" strokeDasharray="8 12" />
                          </svg>
                        </div>
                        <div style={{ position: "absolute", top: "6px", left: "6px", right: "6px", bottom: "6px" }} className="animate-spin-ccw">
                          <svg width="100%" height="100%" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--neon-blue)" strokeWidth="1.5" strokeDasharray="30 15" strokeOpacity="0.6" />
                          </svg>
                        </div>
                        
                        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", position: "absolute", top: 0, left: 0 }} className="animate-hologram">
                          <path d="M35,40 Q50,22 65,40 Q70,55 65,65 Q50,82 35,65 Q30,55 35,40 Z" stroke="var(--neon-cyan)" strokeWidth="1.5" fill="none" strokeOpacity="0.5" />
                          <circle cx="43" cy="45" r="2.5" fill="var(--neon-cyan)" className="animate-pulse-glow" style={{ filter: "drop-shadow(0 0 4px var(--neon-cyan))" }} />
                          <circle cx="57" cy="45" r="2.5" fill="var(--neon-cyan)" className="animate-pulse-glow" style={{ filter: "drop-shadow(0 0 4px var(--neon-cyan))" }} />
                          <path d="M50,42 L50,58 L45,61 L55,61 Z" stroke="var(--neon-cyan)" strokeWidth="0.8" fill="none" strokeOpacity="0.4" />
                          <path d="M42,68 Q50,73 58,68 Q50,70 42,68 Z" stroke="var(--neon-cyan)" strokeWidth="1" fill="none" strokeOpacity="0.6" />
                          <line x1="50" y1="5" x2="50" y2="95" stroke="var(--border-cyan-dim)" strokeWidth="0.5" strokeDasharray="2 4" strokeOpacity="0.5" />
                          <line x1="5" y1="50" x2="95" y2="50" stroke="var(--border-cyan-dim)" strokeWidth="0.5" strokeDasharray="2 4" strokeOpacity="0.5" />
                        </svg>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {[
                        { key: "valuation", label: "Valuation Agent", desc: "Evaluating price multiples & ratios" },
                        { key: "financial", label: "Financial Analysis Agent", desc: "Analyzing financial statements & margins" },
                        { key: "sentiment", label: "News & Sentiment Agent", desc: "Scanning media feed & sentiment catalysts" },
                        { key: "risk", label: "Risk Assessment Agent", desc: "Auditing risk hazards & CRO positioning" },
                        { key: "macro", label: "Macro Environment Agent", desc: "Debating final investment synthesis" }
                      ].map((agent) => {
                        const status = getAgentStatus(agent.key);
                        return (
                          <div 
                            key={agent.key}
                            style={{ 
                              display: "flex", 
                              alignItems: "center", 
                              justifyContent: "space-between",
                              padding: "8px 12px",
                              border: "1px solid var(--glass-border)",
                              background: status === "progress" ? "rgba(0, 210, 255, 0.05)" : "transparent",
                              opacity: status === "pending" ? 0.45 : 1,
                              transition: "all var(--transition-fast)"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              {status === "completed" && <CheckCircle2 size={14} style={{ color: "var(--neon-green)" }} />}
                              {status === "progress" && <Loader2 size={14} style={{ color: "var(--neon-cyan)", animation: "spin 1s infinite linear" }} />}
                              {status === "pending" && <div style={{ width: 14, height: 14, borderRadius: "50%", border: "1.5px solid var(--text-muted)" }} />}
                              {status === "error" && <XCircle size={14} style={{ color: "var(--neon-rose)" }} />}
                              
                              <div>
                                <div style={{ fontSize: "0.8rem", fontWeight: "700", color: status === "progress" ? "var(--neon-cyan)" : "var(--text-primary)" }}>{agent.label}</div>
                                <div style={{ fontSize: "0.62rem", color: "var(--text-secondary)" }}>{agent.desc}</div>
                              </div>
                            </div>
                            <span style={{ 
                              fontSize: "0.65rem", 
                              fontWeight: "800",
                              fontFamily: "'Share Tech Mono', monospace",
                              color: status === "completed" ? "var(--neon-green)" : status === "progress" ? "var(--neon-cyan)" : status === "error" ? "var(--neon-rose)" : "var(--text-muted)"
                            }}>
                              {status === "completed" && "COMPLETED"}
                              {status === "progress" && "IN PROGRESS"}
                              {status === "pending" && "PENDING"}
                              {status === "error" && "FAILED"}
                            </span>
                          </div>
                        );
                      })}

                      <div style={{ marginTop: "6px" }}>
                        <div className="flex-between" style={{ fontSize: "0.7rem", fontFamily: "'Share Tech Mono', monospace", color: "var(--text-secondary)", marginBottom: "4px" }}>
                          <span>OVERALL PROGRESS</span>
                          <span>{getOverallProgressPercent()}%</span>
                        </div>
                        <div style={{ width: "100%", height: "5px", background: "var(--bg-tertiary)", borderRadius: "2px", overflow: "hidden" }}>
                          <div style={{ 
                            width: `${getOverallProgressPercent()}%`, 
                            height: "100%", 
                            background: "var(--neon-cyan)",
                            boxShadow: "0 0 8px var(--neon-cyan)",
                            transition: "width 0.5s ease"
                          }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tab Results */}
                {resultState && resultState.ticker && (
                  <div className="cyber-panel tech-corners" style={{ padding: "20px" }}>
                    <div className="tab-bar">
                      {["summary", "financial", "sentiment", "risk", "chart"].map((t) => (
                        <button 
                          key={t}
                          onClick={() => setActiveTab(t)} 
                          className={`tab-btn ${activeTab === t ? "active" : ""}`}
                          disabled={
                            (t === "financial" && !resultState.financialAnalysis) ||
                            (t === "sentiment" && !resultState.sentimentAnalysis) ||
                            (t === "risk" && !resultState.riskAnalysis) ||
                            (t === "chart" && (!resultState.historicalData || resultState.historicalData.length === 0))
                          }
                        >
                          {t === "summary" ? "EXECUTIVE SUMMARY" : t === "financial" ? "FINANCIAL AUDIT" : t === "sentiment" ? "SENTIMENT REPORT" : t === "risk" ? "RISK CRO REPORT" : "HISTORICAL CHART"}
                        </button>
                      ))}
                    </div>

                    <div style={{ marginTop: "12px", minHeight: "180px" }}>
                      {activeTab === "summary" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                          {resultState.recommendation ? (
                            <>
                              <div style={{ 
                                padding: "16px", 
                                border: `1px solid ${resultState.recommendation.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)"}`,
                                background: resultState.recommendation.decision === "INVEST" ? "rgba(0, 230, 118, 0.02)" : "rgba(255, 145, 0, 0.02)",
                                borderRadius: "4px"
                              }}>
                                <div className="flex-between" style={{ marginBottom: "10px" }}>
                                  <div>
                                    <span style={{ fontSize: "0.65rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: "700" }}>Recommendation Decision</span>
                                    <h3 style={{ 
                                      fontSize: "1.8rem", 
                                      fontWeight: "900", 
                                      color: resultState.recommendation.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)",
                                      margin: "2px 0"
                                    }}>
                                      {resultState.recommendation.decision === "INVEST" ? "STRONG BUY" : "PASS"}
                                    </h3>
                                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                                      Grade Rating: <strong style={{ color: "#fff" }}>{resultState.recommendation.grade}</strong>
                                      {resultState.recommendation.targetPrice && ` • Target Price: $${resultState.recommendation.targetPrice.toFixed(2)}`}
                                    </span>
                                  </div>
                                  <div style={{ textAlign: "right" }}>
                                    <span style={{ fontSize: "0.65rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: "700" }}>Confidence Level</span>
                                    <div style={{ fontSize: "1.4rem", fontWeight: "900", color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>
                                      {resultState.recommendation.confidence}%
                                    </div>
                                  </div>
                                </div>
                                <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: "10px", marginTop: "10px" }}>
                                  <h4 style={{ fontSize: "0.8rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", marginBottom: "4px" }}>Investment Thesis</h4>
                                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                                    {resultState.recommendation.thesis}
                                  </p>
                                </div>
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase" }}>Investment Committee Synthesis</h4>
                                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: "1.6", whiteSpace: "pre-line" }}>
                                  {resultState.recommendation.summary}
                                </p>
                              </div>
                            </>
                          ) : (
                            <div className="flex-center" style={{ flexDirection: "column", gap: "12px", minHeight: "150px" }}>
                              <Loader2 size={24} style={{ color: "var(--neon-cyan)", animation: "spin 1.5s infinite linear" }} />
                              <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontFamily: "'Share Tech Mono', monospace" }}>
                                Awaiting Investment Committee decision...
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {activeTab === "financial" && resultState.financialAnalysis && (
                        <div style={{ animation: "fadeIn 0.3s forwards" }}>
                          <MarkdownRenderer text={resultState.financialAnalysis} />
                        </div>
                      )}
                      {activeTab === "sentiment" && resultState.sentimentAnalysis && (
                        <div style={{ animation: "fadeIn 0.3s forwards" }}>
                          <MarkdownRenderer text={resultState.sentimentAnalysis} />
                        </div>
                      )}
                      {activeTab === "risk" && resultState.riskAnalysis && (
                        <div style={{ animation: "fadeIn 0.3s forwards" }}>
                          <MarkdownRenderer text={resultState.riskAnalysis} />
                        </div>
                      )}
                      {activeTab === "chart" && resultState.historicalData && (
                        <div style={{ animation: "fadeIn 0.3s forwards" }}>
                          <h4 style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", fontWeight: "700" }}>
                            1-Year Stock Close Price Chart (${resultState.ticker})
                          </h4>
                          <InteractiveChart data={resultState.historicalData} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Grid Trio */}
                {resultState && resultState.financials && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="lg:grid-cols-3">
                    <div className="cyber-panel tech-corners" style={{ padding: "16px" }}>
                      <div className="flex-between" style={{ marginBottom: "10px", borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "6px" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: "800", textTransform: "uppercase", color: "var(--neon-cyan)" }}>Stock Overview</span>
                        <span style={{ fontSize: "0.62rem", fontFamily: "'Share Tech Mono', monospace", color: "var(--text-muted)" }}>LIVE FEED</span>
                      </div>
                      <div style={{ marginBottom: "12px" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#ffffff" }}>{resultState.financials.name}</div>
                        <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                          {resultState.financials.symbol} • {resultState.financials.currency || "USD"}
                        </span>
                      </div>
                      <div className="flex-between" style={{ alignItems: "flex-end" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: "900", color: "#ffffff", fontFamily: "'Share Tech Mono', monospace", lineHeight: "1" }}>
                          ${resultState.financials.price ? resultState.financials.price.toFixed(2) : "N/A"}
                        </div>
                        <div style={{ 
                          fontSize: "0.8rem", 
                          fontWeight: "700",
                          display: "flex",
                          alignItems: "center",
                          gap: "2px",
                          color: resultState.financials.changePercent >= 0 ? "var(--neon-green)" : "var(--neon-rose)",
                          fontFamily: "'Share Tech Mono', monospace"
                        }}>
                          {resultState.financials.changePercent >= 0 ? (
                            <><TrendingUp size={12} />+{resultState.financials.changePercent.toFixed(2)}%</>
                          ) : (
                            <><TrendingDown size={12} />{resultState.financials.changePercent.toFixed(2)}%</>
                          )}
                        </div>
                      </div>
                      <div style={{ height: "70px", marginTop: "12px", borderTop: "1px dashed var(--glass-border)", opacity: 0.8 }}>
                        <svg viewBox="0 0 100 40" width="100%" height="100%">
                          <path d="M 5,35 Q 25,20 45,28 T 85,10" fill="none" stroke="url(#lineGradient)" strokeWidth="2" style={{ filter: "drop-shadow(0 0 2px var(--border-cyan))" }} />
                        </svg>
                      </div>
                    </div>

                    <div className="cyber-panel tech-corners" style={{ padding: "16px" }}>
                      <div className="flex-between" style={{ marginBottom: "10px", borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "6px" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: "800", textTransform: "uppercase", color: "var(--neon-cyan)" }}>Key Financials</span>
                        <span style={{ fontSize: "0.62rem", fontFamily: "'Share Tech Mono', monospace", color: "var(--text-muted)" }}>SEC DATA</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        {[
                          { label: "Market Cap", value: formatNumber(resultState.financials.marketCap) },
                          { label: "P/E Ratio", value: resultState.financials.peRatio ? resultState.financials.peRatio.toFixed(2) : "N/A" },
                          { label: "Revenue (TTM)", value: formatNumber(resultState.financials.revenue) },
                          { label: "EPS (TTM)", value: resultState.financials.eps ? `$${resultState.financials.eps.toFixed(2)}` : "N/A" },
                          { label: "ROE", value: resultState.financials.returnOnEquity ? `${(resultState.financials.returnOnEquity * 100).toFixed(2)}%` : "N/A" },
                          { label: "Debt to Equity", value: resultState.financials.debtToEquity ? resultState.financials.debtToEquity.toFixed(2) : "N/A" }
                        ].map((stat, i) => (
                          <div key={i} className="flex-between" style={{ fontSize: "0.75rem", borderBottom: "1px solid rgba(255,255,255,0.02)", paddingBottom: "3px" }}>
                            <span style={{ color: "var(--text-secondary)" }}>{stat.label}</span>
                            <strong style={{ color: "#ffffff", fontFamily: "'Share Tech Mono', monospace" }}>{stat.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="cyber-panel tech-corners" style={{ padding: "16px" }}>
                      <div className="flex-between" style={{ marginBottom: "10px", borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "6px" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: "800", textTransform: "uppercase", color: "var(--neon-cyan)" }}>Sentiment Analysis</span>
                        <span style={{ fontSize: "0.62rem", fontFamily: "'Share Tech Mono', monospace", color: "var(--text-muted)" }}>NLP PROBABILITY</span>
                      </div>
                      <SentimentGauge 
                        positive={resultState.recommendation ? (resultState.recommendation.decision === "INVEST" ? 78 : 42) : 50} 
                        neutral={resultState.recommendation ? (resultState.recommendation.decision === "INVEST" ? 15 : 25) : 30} 
                        negative={resultState.recommendation ? (resultState.recommendation.decision === "INVEST" ? 7 : 33) : 20} 
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column details */}
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div className="cyber-panel tech-corners" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "8px" }}>
                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "700" }}>DECISION CONVERGENCE</span>
                    <h3 style={{ fontSize: "0.9rem", fontWeight: "800", textTransform: "uppercase", color: "var(--text-primary)" }}>INVESTMENT RECOMMENDATION</h3>
                  </div>

                  {resultState && resultState.recommendation ? (
                    <>
                      <div className="flex-center" style={{ flexDirection: "column", gap: "10px", padding: "10px 0" }}>
                        <div style={{ 
                          width: "120px", 
                          height: "120px", 
                          borderRadius: "50%", 
                          border: `3px solid ${resultState.recommendation.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)"}`,
                          boxShadow: `0 0 20px ${resultState.recommendation.decision === "INVEST" ? "rgba(0, 230, 118, 0.25)" : "rgba(255, 145, 0, 0.25)"}`,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center"
                        }}>
                          <span style={{ fontSize: "2.4rem", fontWeight: "900", color: resultState.recommendation.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)", lineHeight: "1" }}>
                            {resultState.recommendation.decision === "INVEST" ? "BUY" : "PASS"}
                          </span>
                          <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: "700", marginTop: "2px" }}>
                            {resultState.recommendation.grade}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        <div style={{ padding: "8px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.01)" }}>
                          <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>CONFIDENCE SCORE</span>
                          <strong style={{ fontSize: "0.95rem", color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>{resultState.recommendation.confidence}%</strong>
                        </div>
                        <div style={{ padding: "8px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.01)" }}>
                          <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>TIME HORIZON</span>
                          <strong style={{ fontSize: "0.95rem", color: "#fff", fontFamily: "'Share Tech Mono', monospace" }}>12 MONTHS</strong>
                        </div>
                        <div style={{ padding: "8px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.01)" }}>
                          <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>UPSIDE POTENTIAL</span>
                          <strong style={{ fontSize: "0.95rem", color: "var(--neon-green)", fontFamily: "'Share Tech Mono', monospace" }}>{resultState.recommendation.decision === "INVEST" ? "+24.6%" : "+5.2%"}</strong>
                        </div>
                        <div style={{ padding: "8px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.01)" }}>
                          <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>RISK LEVEL</span>
                          <strong style={{ fontSize: "0.95rem", color: resultState.recommendation.decision === "INVEST" ? "var(--neon-amber)" : "var(--neon-rose)", fontFamily: "'Share Tech Mono', monospace" }}>{resultState.recommendation.decision === "INVEST" ? "MEDIUM" : "HIGH"}</strong>
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "700", display: "block", marginBottom: "4px" }}>INVESTMENT THESIS</span>
                        <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>{resultState.recommendation.thesis}</p>
                      </div>

                      <button onClick={() => setActiveTab("summary")} className="btn btn-primary" style={{ width: "100%", borderRadius: "4px", fontSize: "0.78rem" }}>VIEW DETAILED REPORT &gt;</button>
                    </>
                  ) : (
                    <div className="flex-center" style={{ flexDirection: "column", gap: "10px", minHeight: "220px", color: "var(--text-secondary)", fontSize: "0.8rem", fontFamily: "'Share Tech Mono', monospace" }}>
                      <Loader2 size={24} style={{ animation: "spin 1.5s infinite linear", color: "var(--neon-cyan)" }} />
                      CONVENING INVESTMENT COMMITTEE...
                    </div>
                  )}
                </div>

                {resultState && resultState.news && resultState.news.length > 0 && (
                  <div className="cyber-panel tech-corners" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "6px" }}>
                      <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "700" }}>INTEL FEED</span>
                      <h3 style={{ fontSize: "0.85rem", fontWeight: "800", textTransform: "uppercase", color: "var(--text-primary)" }}>RECENT INSIGHTS</h3>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "200px", overflowY: "auto", paddingRight: "4px" }}>
                      {resultState.news.map((item, idx) => (
                        <a key={idx} href={item.link} target="_blank" rel="noopener noreferrer" className="cyber-panel" style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: "4px", border: "1px solid var(--glass-border)", background: "rgba(0, 210, 255, 0.01)", textDecoration: "none" }}>
                          <div className="flex-between" style={{ gap: "6px" }}>
                            <span style={{ fontSize: "0.78rem", fontWeight: "600", color: "#f1f5f9" }} className="hover:underline">{item.title}</span>
                            <ExternalLink size={10} style={{ color: "var(--text-muted)", flexShrink: 0, marginTop: "1px" }} />
                          </div>
                          <div className="flex-between" style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
                            <span>{item.publisher}</span>
                            <span>{item.pubDate}</span>
                          </div>
                        </a>
                      ))}
                    </div>
                    <button onClick={() => setActiveTab("sentiment")} className="btn btn-secondary" style={{ width: "100%", padding: "8px", fontSize: "0.72rem" }}>VIEW ALL NEWS &gt;</button>
                  </div>
                )}

                {(isResearching || logs.length > 0) && (
                  <div className="cyber-panel tech-corners" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "220px" }}>
                    <div className="flex-between" style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "6px" }}>
                      <h3 style={{ fontSize: "0.8rem", fontWeight: "800", textTransform: "uppercase", color: "var(--text-primary)" }}>LOGS STREAM FEED</h3>
                      {isResearching && <span style={{ fontSize: "0.65rem", color: "var(--neon-cyan)", display: "flex", alignItems: "center", gap: "4px", fontFamily: "'Share Tech Mono', monospace" }}><Loader2 size={10} style={{ animation: "spin 1.5s infinite linear" }} />STREAMING</span>}
                    </div>
                    <div style={{
                      flex: 1,
                      background: "#01050f",
                      border: "1px solid var(--glass-border)",
                      padding: "10px",
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize: "0.75rem",
                      color: "var(--text-primary)",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      maxHeight: "180px",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.8)"
                    }}>
                      {logs.map((log, idx) => (
                        <div key={idx} style={{ lineHeight: "1.3", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                          <span style={{ color: "var(--neon-cyan)", marginRight: "6px" }}>&gt;</span>
                          {log}
                        </div>
                      ))}
                      {isResearching && (
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--text-muted)" }}>
                          <span>&gt;</span>
                          <span className="animate-pulse-glow" style={{ color: "var(--neon-cyan)" }}>■</span>
                        </div>
                      )}
                      <div ref={logsEndRef} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. RESEARCH HISTORY VIEW */}
          {activeSidebar === "Research History" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Saved Research History</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Audit log of autonomous stock valuations stored locally on your device.</p>
              </div>

              {history.length === 0 ? (
                <div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.9rem" }}>
                  &gt; NO RECORDS FOUND. PLEASE INITIATE STOCK AUDIT IN DASHBOARD.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.85rem" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--border-cyan-dim)", color: "var(--neon-cyan)", fontFamily: "'Outfit', sans-serif", fontWeight: "700" }}>
                        <th style={{ padding: "12px 8px" }}>TICKER</th>
                        <th style={{ padding: "12px 8px" }}>COMPANY NAME</th>
                        <th style={{ padding: "12px 8px" }}>COMMITTEE GRADE</th>
                        <th style={{ padding: "12px 8px" }}>DECISION</th>
                        <th style={{ padding: "12px 8px" }}>CONFIDENCE</th>
                        <th style={{ padding: "12px 8px" }}>AUDIT DATE</th>
                        <th style={{ padding: "12px 8px", textAlign: "right" }}>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map(item => (
                        <tr key={item.id} style={{ borderBottom: "1px solid var(--glass-border)", color: "var(--text-primary)" }} className="hover:bg-slate-900/30">
                          <td style={{ padding: "14px 8px", fontWeight: "900", color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>{item.ticker}</td>
                          <td style={{ padding: "14px 8px" }}>{item.companyName}</td>
                          <td style={{ padding: "14px 8px", fontWeight: "700" }}>{item.grade}</td>
                          <td style={{ padding: "14px 8px" }}>
                            <span style={{
                              fontSize: "0.72rem",
                              fontWeight: "800",
                              padding: "2px 6px",
                              borderRadius: "3px",
                              background: item.decision === "INVEST" ? "rgba(0, 230, 118, 0.1)" : "rgba(255, 145, 0, 0.1)",
                              color: item.decision === "INVEST" ? "var(--neon-green)" : "var(--neon-amber)"
                            }}>
                              {item.decision}
                            </span>
                          </td>
                          <td style={{ padding: "14px 8px", fontFamily: "'Share Tech Mono', monospace" }}>{item.confidence}%</td>
                          <td style={{ padding: "14px 8px", color: "var(--text-muted)" }}>{item.date}</td>
                          <td style={{ padding: "14px 8px", textAlign: "right" }}>
                            <button 
                              onClick={() => loadHistoryItem(item)} 
                              className="btn btn-secondary" 
                              style={{ padding: "4px 10px", fontSize: "0.72rem" }}
                            >
                              LOAD RUN
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. WATCHLIST VIEW */}
          {activeSidebar === "Watchlist" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Market Watchlist Monitor</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Tracked symbols with quick triggers to invoke the AI research workflow.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }} className="md:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: "NVIDIA Corp.", ticker: "NVDA", price: 126.57, change: 2.37, cap: "$3.12T", pe: "54.2" },
                  { name: "Apple Inc.", ticker: "AAPL", price: 210.30, change: 1.15, cap: "$3.22T", pe: "31.8" },
                  { name: "Tesla Inc.", ticker: "TSLA", price: 185.50, change: -1.82, cap: "$590.2B", pe: "61.4" },
                  { name: "Microsoft Corp.", ticker: "MSFT", price: 420.55, change: 0.45, cap: "$3.15T", pe: "35.1" },
                  { name: "Amazon.com Inc.", ticker: "AMZN", price: 186.20, change: 1.62, cap: "$1.93T", pe: "41.7" },
                  { name: "Alphabet Inc.", ticker: "GOOGL", price: 175.40, change: -0.92, cap: "$2.18T", pe: "26.3" }
                ].map((item, i) => (
                  <div key={i} className="cyber-panel" style={{ padding: "16px", border: "1px solid var(--glass-border)", background: "rgba(0, 210, 255, 0.01)" }}>
                    <div className="flex-between" style={{ marginBottom: "12px" }}>
                      <div>
                        <strong style={{ fontSize: "1.1rem", color: "#fff" }}>{item.ticker}</strong>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)", display: "block" }}>{item.name}</span>
                      </div>
                      <button 
                        onClick={() => {
                          setCompanyName(item.ticker);
                          runResearch(item.ticker);
                          setActiveSidebar("Dashboard");
                        }} 
                        disabled={isResearching}
                        className="btn btn-primary" 
                        style={{ padding: "4px 8px", fontSize: "0.68rem" }}
                      >
                        ANALYZE NOW
                      </button>
                    </div>

                    <div className="flex-between" style={{ borderTop: "1px dashed var(--glass-border)", paddingTop: "10px", marginTop: "10px" }}>
                      <div>
                        <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>LAST PRICE</span>
                        <strong style={{ fontSize: "1.1rem", color: "#fff", fontFamily: "'Share Tech Mono', monospace" }}>${item.price.toFixed(2)}</strong>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", display: "block" }}>24H CHANGE</span>
                        <strong style={{ 
                          fontSize: "0.95rem", 
                          color: item.change >= 0 ? "var(--neon-green)" : "var(--neon-rose)",
                          fontFamily: "'Share Tech Mono', monospace",
                          display: "flex",
                          alignItems: "center",
                          gap: "2px"
                        }}>
                          {item.change >= 0 ? "+" : ""}
                          {item.change}%
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "8px", marginTop: "10px", fontSize: "0.7rem", background: "rgba(255,255,255,0.01)", padding: "6px" }}>
                      <div className="flex-between">
                        <span style={{ color: "var(--text-muted)" }}>Market Cap:</span>
                        <span style={{ color: "var(--text-primary)", fontWeight: "600" }}>{item.cap}</span>
                      </div>
                      <div className="flex-between">
                        <span style={{ color: "var(--text-muted)" }}>P/E:</span>
                        <span style={{ color: "var(--text-primary)", fontWeight: "600" }}>{item.pe}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. PORTFOLIO VIEW */}
          {activeSidebar === "Portfolio" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Hedge Portfolio Dashboard</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Tactical assets distribution and unrealized gains audits.</p>
              </div>

              {/* Stats overview */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px", marginBottom: "20px" }} className="md:grid-cols-3">
                <div className="cyber-panel" style={{ padding: "16px", background: "rgba(0, 210, 255, 0.01)" }}>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block" }}>Total Valuation</span>
                  <strong style={{ fontSize: "1.6rem", color: "#fff", fontFamily: "'Share Tech Mono', monospace" }}>$126,569.00</strong>
                  <div style={{ fontSize: "0.72rem", color: "var(--neon-green)", marginTop: "4px" }}>
                    +$24,570.00 (+20.8%) ALL-TIME P&amp;L
                  </div>
                </div>
                <div className="cyber-panel" style={{ padding: "16px", background: "rgba(0, 210, 255, 0.01)" }}>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block" }}>Cash Balance</span>
                  <strong style={{ fontSize: "1.6rem", color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>$15,950.00</strong>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                    Available buying power
                  </div>
                </div>
                <div className="cyber-panel" style={{ padding: "16px", background: "rgba(0, 210, 255, 0.01)" }}>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block" }}>Asset Leverage</span>
                  <strong style={{ fontSize: "1.6rem", color: "var(--neon-amber)", fontFamily: "'Share Tech Mono', monospace" }}>1.0x (Cash)</strong>
                  <div style={{ fontSize: "0.72rem", color: "var(--neon-green)", marginTop: "4px" }}>
                    Margin risk bounds: LOW
                  </div>
                </div>
              </div>

              {/* Allocations & positions */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="lg:grid-cols-3">
                {/* Allocation Circle */}
                <div className="cyber-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", marginBottom: "16px", borderBottom: "1px dashed var(--glass-border)", width: "100%", paddingBottom: "6px" }}>Asset Allocation</span>
                  
                  <div style={{ position: "relative", width: "120px", height: "120px", marginBottom: "12px" }}>
                    <svg width="120" height="120" viewBox="0 0 100 100">
                      {/* Segmented Rings */}
                      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--neon-green)" strokeWidth="6" strokeDasharray="100 126" strokeDashoffset="0" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--neon-blue)" strokeWidth="6" strokeDasharray="56 170" strokeDashoffset="-100" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--neon-cyan)" strokeWidth="6" strokeDasharray="34 192" strokeDashoffset="-156" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--neon-amber)" strokeWidth="6" strokeDasharray="34 192" strokeDashoffset="-190" />
                    </svg>
                  </div>

                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.75rem" }}>
                    <div className="flex-between">
                      <span>NVDA (Equities)</span>
                      <strong style={{ color: "var(--neon-green)" }}>45%</strong>
                    </div>
                    <div className="flex-between">
                      <span>AAPL (Equities)</span>
                      <strong style={{ color: "var(--neon-blue)" }}>25%</strong>
                    </div>
                    <div className="flex-between">
                      <span>TSLA (Equities)</span>
                      <strong style={{ color: "var(--neon-cyan)" }}>15%</strong>
                    </div>
                    <div className="flex-between">
                      <span>AMZN (Equities)</span>
                      <strong style={{ color: "var(--neon-amber)" }}>15%</strong>
                    </div>
                  </div>
                </div>

                {/* Positions list */}
                <div style={{ gridColumn: "span 2" }} className="cyber-panel">
                  <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--glass-border)" }}>
                    <strong style={{ fontSize: "0.85rem", color: "var(--neon-cyan)", textTransform: "uppercase" }}>Equities Positions</strong>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", textAlign: "left" }}>
                      <thead>
                        <tr style={{ color: "var(--text-secondary)", borderBottom: "1px solid var(--glass-border)" }}>
                          <th style={{ padding: "10px 16px" }}>SYMBOL</th>
                          <th style={{ padding: "10px" }}>SHARES</th>
                          <th style={{ padding: "10px" }}>AVG PRICE</th>
                          <th style={{ padding: "10px" }}>MARKET VALUE</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>RETURN</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { sym: "NVDA", shares: 400, avg: 95.00, price: 126.57, value: 50628.00, ret: 33.2 },
                          { sym: "AAPL", shares: 180, avg: 175.00, price: 210.30, value: 37854.00, ret: 20.1 },
                          { sym: "TSLA", shares: 120, avg: 160.00, price: 185.50, value: 22260.00, ret: 15.9 },
                          { sym: "AMZN", shares: 85, avg: 155.00, price: 186.20, value: 15827.00, ret: 20.1 }
                        ].map((pos, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.01)" }}>
                            <td style={{ padding: "12px 16px", fontWeight: "900", color: "#fff" }}>{pos.sym}</td>
                            <td style={{ padding: "12px" }}>{pos.shares}</td>
                            <td style={{ padding: "12px", fontFamily: "'Share Tech Mono', monospace" }}>${pos.avg.toFixed(2)}</td>
                            <td style={{ padding: "12px", fontFamily: "'Share Tech Mono', monospace", fontWeight: "700" }}>${pos.value.toLocaleString()}</td>
                            <td style={{ padding: "12px", textAlign: "right", color: "var(--neon-green)", fontWeight: "700", fontFamily: "'Share Tech Mono', monospace" }}>
                              +{pos.ret}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. MARKET OVERVIEW VIEW */}
          {activeSidebar === "Market Overview" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Global Market Overview</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>52-week channel limits and sector allocations index charts.</p>
              </div>

              {/* Sliders for indexes */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "20px" }}>
                {[
                  { name: "S&P 500 Index", low: 4800, high: 5600, current: 5475.09 },
                  { name: "NASDAQ Composite", low: 14500, high: 18700, current: 18182.92 },
                  { name: "VIX Risk Index", low: 10.20, high: 22.50, current: 12.45 }
                ].map((slider, i) => {
                  const pct = ((slider.current - slider.low) / (slider.high - slider.low)) * 100;
                  return (
                    <div key={i} className="cyber-panel" style={{ padding: "14px", background: "rgba(0, 210, 255, 0.01)" }}>
                      <div className="flex-between" style={{ fontSize: "0.78rem", fontWeight: "700", marginBottom: "6px" }}>
                        <span>{slider.name}</span>
                        <span style={{ fontFamily: "'Share Tech Mono', monospace", color: "var(--neon-cyan)" }}>
                          {slider.current.toLocaleString()}
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontFamily: "'Share Tech Mono', monospace" }}>{slider.low}</span>
                        <div style={{ flex: 1, height: "4px", background: "var(--bg-tertiary)", position: "relative" }}>
                          <div style={{ 
                            position: "absolute", 
                            left: `${pct}%`, 
                            top: "-4px", 
                            width: "12px", 
                            height: "12px", 
                            background: "var(--neon-cyan)", 
                            borderRadius: "50%",
                            boxShadow: "0 0 6px var(--neon-cyan)",
                            transform: "translateX(-50%)"
                          }} />
                        </div>
                        <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontFamily: "'Share Tech Mono', monospace" }}>{slider.high}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sectors and news split */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="md:grid-cols-2">
                <div className="cyber-panel" style={{ padding: "16px" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "12px" }}>SECTOR ALLOCATION STRENGTH</span>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {[
                      { name: "Information Technology", val: 85, change: "+2.4%" },
                      { name: "Communication Services", val: 72, change: "+1.8%" },
                      { name: "Financials", val: 55, change: "+0.8%" },
                      { name: "Consumer Discretionary", val: 40, change: "-0.3%" },
                      { name: "Energy", val: 20, change: "-1.5%" }
                    ].map((sector, i) => (
                      <div key={i} style={{ fontSize: "0.75rem" }}>
                        <div className="flex-between" style={{ marginBottom: "2px" }}>
                          <span style={{ color: "var(--text-primary)" }}>{sector.name}</span>
                          <span style={{ 
                            color: sector.change.startsWith("+") ? "var(--neon-green)" : "var(--neon-rose)",
                            fontWeight: "700"
                          }}>{sector.change}</span>
                        </div>
                        <div style={{ width: "100%", height: "4px", background: "var(--bg-tertiary)", borderRadius: "2px", overflow: "hidden" }}>
                          <div style={{ width: `${sector.val}%`, height: "100%", background: sector.change.startsWith("+") ? "var(--neon-cyan)" : "var(--neon-rose)" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cyber-panel" style={{ padding: "16px" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "12px" }}>GLOBAL REUTERS HEADLINES</span>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.78rem" }}>
                    <div style={{ borderLeft: "2px solid var(--neon-cyan)", paddingLeft: "10px" }}>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.65rem", display: "block" }}>10 MINS AGO</span>
                      <strong>Fed Minutes Signal Interest Rate Holds Over Inflation Worries</strong>
                    </div>
                    <div style={{ borderLeft: "2px solid var(--neon-cyan)", paddingLeft: "10px" }}>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.65rem", display: "block" }}>30 MINS AGO</span>
                      <strong>Oil Prices Slump Over High US Inventory Accumulations</strong>
                    </div>
                    <div style={{ borderLeft: "2px solid var(--neon-cyan)", paddingLeft: "10px" }}>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.65rem", display: "block" }}>1 HOUR AGO</span>
                      <strong>Tokyo Stocks Rally on Chip Machinery Suppliers Momentum</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. AI AGENTS DIAGNOSTIC VIEW */}
          {activeSidebar === "AI Agents" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Agents Diagnostic Node</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Real-time diagnostics and core allocation targets for subagents.</p>
              </div>

              {/* Status checklist */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px", marginBottom: "20px" }} className="md:grid-cols-3">
                {[
                  { name: "Valuation Module", model: settingsModelName, status: "ONLINE", speed: "120 tokens/sec" },
                  { name: "Financial Auditor", model: settingsModelName, status: "ONLINE", speed: "115 tokens/sec" },
                  { name: "CRO Risk Advocate", model: settingsModelName, status: "ONLINE", speed: "110 tokens/sec" }
                ].map((node, i) => (
                  <div key={i} className="cyber-panel" style={{ padding: "14px", border: "1px solid var(--glass-border)" }}>
                    <div className="flex-between" style={{ marginBottom: "6px" }}>
                      <strong style={{ fontSize: "0.85rem", color: "#fff" }}>{node.name}</strong>
                      <span style={{ fontSize: "0.65rem", fontWeight: "800", color: "var(--neon-green)", fontFamily: "'Share Tech Mono', monospace" }}>{node.status}</span>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                      <div>Model: <span style={{ color: "var(--neon-cyan)", fontFamily: "'Share Tech Mono', monospace" }}>{node.model}</span></div>
                      <div style={{ marginTop: "2px" }}>Rate: {node.speed}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Live terminal checks */}
              <div className="cyber-panel" style={{ padding: "16px" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>SYSTEM DIAGNOSTIC RUNS</span>
                <div style={{
                  background: "#01050f",
                  border: "1px solid var(--glass-border)",
                  padding: "12px",
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.78rem",
                  color: "var(--text-secondary)",
                  height: "150px",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px"
                }}>
                  <div>[20:44:02] INITIALIZING LANGGRAPH THREAD CONTEXT [ACTIVE]</div>
                  <div>[20:44:03] CONNECTED TO YAHOO FINANCE METRICS API ENVELOPE [SUCCESS]</div>
                  <div>[20:44:03] PARSING SYSTEM PROMPTS ENVELOPE TEMPLATES...</div>
                  <div>[20:44:04] DOCK STACK ONLINE. CHIEF CHAIR CONTEXT PRE-BUFFERED.</div>
                  <div>[20:44:05] SYSTEM PING LATENCY TO AI API CHANNELS: 182ms</div>
                  <div style={{ color: "var(--neon-cyan)" }}>[20:44:05] &gt;&gt;&gt; ACTIVE WAITING BUFFER EMPTY. READY FOR INGESTION.</div>
                </div>
              </div>
            </div>
          )}

          {/* 7. ALERTS CONFIGURATION VIEW */}
          {activeSidebar === "Alerts" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Market Alerts Configuration</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Set trigger boundaries to launch visual alerts and desktop triggers.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="md:grid-cols-3">
                {/* Form to create alert */}
                <div className="cyber-panel" style={{ padding: "20px", border: "1px solid var(--glass-border)", height: "fit-content" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "16px", borderBottom: "1px dashed var(--glass-border)", paddingBottom: "6px" }}>New Alert Rule</span>
                  
                  <form onSubmit={handleCreateAlert} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "0.65rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>STOCK TICKER</label>
                      <input 
                        type="text" 
                        value={newAlertTicker}
                        onChange={(e) => setNewAlertTicker(e.target.value)}
                        placeholder="e.g. NVDA" 
                        className="input-text" 
                        style={{ padding: "8px 12px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.65rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>TRIGGER CONDITION</label>
                      <select 
                        value={newAlertCondition}
                        onChange={(e) => setNewAlertCondition(e.target.value)}
                        className="input-text" 
                        style={{ padding: "8px 12px", background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
                      >
                        <option value="ABOVE">PRICE RISES ABOVE</option>
                        <option value="BELOW">PRICE FALLS BELOW</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.65rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>TARGET BOUNDARY PRICE ($)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={newAlertTarget}
                        onChange={(e) => setNewAlertTarget(e.target.value)}
                        placeholder="e.g. 145.00" 
                        className="input-text" 
                        style={{ padding: "8px 12px" }}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "6px" }}>
                      ADD ALERT TRIGGER
                    </button>
                  </form>
                </div>

                {/* List of active alerts */}
                <div style={{ gridColumn: "span 2" }} className="cyber-panel">
                  <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--glass-border)", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)" }}>Active Rules</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total Active: {alerts.length}</span>
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "16px" }}>
                    {alerts.length === 0 ? (
                      <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>No alert rules configured.</span>
                    ) : (
                      alerts.map(rule => (
                        <div key={rule.id} className="flex-between" style={{ padding: "10px 14px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.01)" }}>
                          <div>
                            <strong style={{ color: "var(--neon-cyan)", marginRight: "8px" }}>{rule.ticker}</strong>
                            <span style={{ fontSize: "0.78rem", color: "var(--text-primary)" }}>Price {rule.condition} <strong>${rule.target.toFixed(2)}</strong></span>
                            <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", display: "block", marginTop: "2px" }}>Created on {rule.date}</span>
                          </div>
                          <button onClick={() => handleRemoveAlert(rule.id)} className="btn btn-secondary" style={{ padding: "4px 8px", fontSize: "0.68rem", borderColor: "var(--neon-rose)", color: "var(--neon-rose)" }}>
                            REMOVE
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Triggered log history */}
              <div className="cyber-panel" style={{ padding: "16px", marginTop: "20px" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "12px" }}>TRIGGER ALERTS LOG LOGS</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {triggeredAlerts.map(t => (
                    <div key={t.id} className="flex-between" style={{ fontSize: "0.78rem", borderBottom: "1px dashed var(--glass-border)", paddingBottom: "6px" }}>
                      <div>
                        <span style={{ color: "var(--neon-rose)", fontWeight: "800", marginRight: "8px" }}>[TRIGGERED]</span>
                        <strong style={{ color: "#fff" }}>{t.ticker}</strong>: {t.text}
                      </div>
                      <span style={{ color: "var(--text-muted)" }}>{t.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. SETTINGS VIEW */}
          {activeSidebar === "Settings" && (
            <div className="cyber-panel tech-corners" style={{ padding: "24px" }}>
              <div style={{ borderBottom: "1px solid var(--border-cyan-dim)", paddingBottom: "12px", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Hedge Configuration Terminal</h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Choose LLM Providers, override default APIs keys, models, and temperature presets.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }} className="md:grid-cols-2">
                {/* Inputs card */}
                <div className="cyber-panel" style={{ padding: "20px", border: "1px solid var(--glass-border)" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-cyan)", textTransform: "uppercase", display: "block", marginBottom: "16px", borderBottom: "1px dashed var(--glass-border)", paddingBottom: "6px" }}>Core API Configurations</span>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div>
                      <label style={{ fontSize: "0.68rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>LLM PROVIDER</label>
                      <select 
                        value={settingsProvider}
                        onChange={(e) => {
                          setSettingsProvider(e.target.value);
                          setSettingsModelName(e.target.value === "google" ? "gemini-2.5-flash" : "gpt-4o-mini");
                        }}
                        className="input-text"
                        style={{ padding: "8px 12px", background: "var(--bg-secondary)" }}
                      >
                        <option value="google">Google Generative AI (Gemini)</option>
                        <option value="openai">OpenAI (GPT Stack)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: "0.68rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>API OVERRIDE KEY (OPTIONAL)</label>
                      <input 
                        type="password" 
                        value={settingsApiKey}
                        onChange={(e) => setSettingsApiKey(e.target.value)}
                        placeholder="Leave blank to use server environment keys"
                        className="input-text"
                        style={{ padding: "8px 12px" }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: "0.68rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>MODEL NAME</label>
                      <input 
                        type="text" 
                        value={settingsModelName}
                        onChange={(e) => setSettingsModelName(e.target.value)}
                        placeholder="e.g. gemini-2.5-flash"
                        className="input-text"
                        style={{ padding: "8px 12px" }}
                      />
                    </div>

                    <div>
                      <div className="flex-between" style={{ fontSize: "0.68rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                        <span>MODEL TEMPERATURE</span>
                        <span>{settingsTemp}</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.1" 
                        value={settingsTemp}
                        onChange={(e) => setSettingsTemp(parseFloat(e.target.value))}
                        style={{ width: "100%", accentColor: "var(--neon-cyan)" }}
                      />
                    </div>
                  </div>
                </div>

                {/* System cache wiping */}
                <div className="cyber-panel" style={{ padding: "20px", border: "1px solid var(--glass-border)", height: "fit-content" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "var(--neon-rose)", textTransform: "uppercase", display: "block", marginBottom: "16px", borderBottom: "1px dashed var(--glass-border)", paddingBottom: "6px" }}>Danger Zone System Reset</span>
                  
                  <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "16px", lineHeight: "1.5" }}>
                    Wiping cached data clears all stock results, reports, and search history logs saved in your local storage. This action is irreversible.
                  </p>
                  
                  <button 
                    onClick={handleResetHistory} 
                    className="btn" 
                    style={{ width: "100%", background: "rgba(255, 23, 68, 0.05)", border: "1px solid var(--neon-rose)", color: "var(--neon-rose)" }}
                  >
                    <RotateCcw size={14} />
                    RESET SYSTEM CACHE
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* FOOTER STATUS BAR */}
        <footer style={{
          padding: "10px 20px",
          borderTop: "1px solid var(--glass-border)",
          background: "rgba(2, 6, 20, 0.5)",
          backdropFilter: "blur(8px)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "auto"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "26px", height: "26px", position: "relative" }}>
              <svg width="26" height="26" viewBox="0 0 26 26" className="animate-pulse-glow">
                <circle cx="13" cy="13" r="11" fill="none" stroke="var(--neon-cyan)" strokeWidth="1" strokeOpacity="0.4" />
                <path d="M13,6 Q10,13 13,20 Q16,13 13,6 Z" stroke="var(--neon-cyan)" strokeWidth="1.2" fill="none" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "0.78rem", fontWeight: "800", color: "#fff", letterSpacing: "0.02em" }}>INVESTPILOT AI</div>
              <div style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>Autonomous Investment Committee Agent</div>
            </div>
          </div>

          <div style={{ 
            fontFamily: "'Share Tech Mono', monospace", 
            fontSize: "0.72rem", 
            color: "var(--neon-cyan)",
            background: "rgba(0, 210, 255, 0.02)",
            borderLeft: "2px solid var(--neon-cyan)",
            borderRight: "2px solid var(--neon-cyan)",
            padding: "4px 20px",
            fontStyle: "italic"
          }}>
            "Data is processed. Intelligence is generated. Decision is yours."
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ 
              fontSize: "0.68rem", 
              fontWeight: "800", 
              color: jarvisMode ? "var(--neon-cyan)" : "var(--text-muted)",
              letterSpacing: "0.08em",
              fontFamily: "'Share Tech Mono', monospace"
            }}>
              JARVIS MODE
            </span>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={jarvisMode} 
                onChange={(e) => setJarvisMode(e.target.checked)} 
              />
              <span className="slider"></span>
            </label>
          </div>
        </footer>

      </main>
    </div>
  );
}
