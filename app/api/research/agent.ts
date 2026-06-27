import { StateGraph, Annotation } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import YahooFinance from "yahoo-finance2";
const yahooFinance = new YahooFinance();

// Helper function to extract JSON from model output
function extractJson(text: string) {
  const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
  if (!match) return null;
  try {
    return JSON.parse(match[1] || match[0]);
  } catch (e) {
    console.error("JSON parse error:", e);
    return null;
  }
}

// Define the LangGraph State Annotation
export const AgentState = Annotation.Root({
  companyName: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  ticker: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  financials: Annotation<any>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  historicalData: Annotation<any[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  news: Annotation<any[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  financialAnalysis: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  sentimentAnalysis: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  riskAnalysis: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  recommendation: Annotation<any>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  errors: Annotation<string[]>({
    reducer: (x, y) => (x || []).concat(y || []),
    default: () => [],
  }),
  logs: Annotation<string[]>({
    reducer: (x, y) => (x || []).concat(y || []),
    default: () => [],
  }),
  currentStep: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "resolve_data",
  }),
});

// Helper to get LLM instance
function getLLM(provider: string, apiKey: string, modelName?: string) {
  if (provider === "google") {
    return new ChatGoogleGenerativeAI({
      apiKey: apiKey,
      model: modelName || "gemini-2.5-flash",
      temperature: 0.2,
    });
  } else {
    return new ChatOpenAI({
      apiKey: apiKey,
      model: modelName || "gpt-4o-mini",
      temperature: 0.2,
    });
  }
}

// Node 1: Resolve Ticker and Fetch Financial Data & News
async function resolveTickerAndData(state: typeof AgentState.State) {
  const company = state.companyName;
  const logs = [`🔍 Resolving company name: "${company}" to stock ticker...`];
  
  let ticker = "";
  try {
    const searchRes: any = await yahooFinance.search(company);
    const quote = searchRes.quotes?.[0];
    if (!quote || !quote.symbol) {
      throw new Error(`Could not find a stock ticker for "${company}".`);
    }
    ticker = quote.symbol;
  } catch (e: any) {
    return {
      errors: [`Failed to resolve ticker: ${e.message}`],
      logs: [...logs, `❌ Error: Failed to resolve ticker for "${company}".`],
      currentStep: "error",
    };
  }

  const newLogs = [...logs, `✅ Ticker resolved: ${ticker}. Ingesting stock metrics and financials...`];

  try {
    // Quote
    const quote: any = await yahooFinance.quote(ticker);
    
    // Summary Modules
    let summary: any = {};
    try {
      summary = await yahooFinance.quoteSummary(ticker, {
        modules: ["summaryDetail", "financialData", "defaultKeyStatistics"]
      });
    } catch (e) {
      console.warn("Failed to fetch quoteSummary:", e);
    }

    const financials = {
      price: quote.regularMarketPrice,
      changePercent: quote.regularMarketChangePercent,
      name: quote.shortName || quote.longName || ticker,
      symbol: ticker,
      currency: quote.currency,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
      marketCap: quote.marketCap,
      peRatio: summary.summaryDetail?.trailingPE?.raw || quote.trailingPE,
      forwardPE: summary.summaryDetail?.forwardPE?.raw || quote.forwardPE,
      pegRatio: summary.defaultKeyStatistics?.pegRatio?.raw,
      priceToSales: summary.summaryDetail?.priceToSalesTrailing12Months?.raw,
      eps: quote.trailingEps,
      dividendYield: quote.dividendYield,
      bookValue: quote.bookValue,
      priceToBook: quote.priceToBook,
      revenue: summary.financialData?.totalRevenue?.raw,
      revenueGrowth: summary.financialData?.revenueGrowth?.raw,
      earningsGrowth: summary.defaultKeyStatistics?.earningsQuarterlyGrowth?.raw,
      profitMargin: summary.financialData?.profitMargins?.raw,
      operatingMargin: summary.financialData?.operatingMargins?.raw,
      returnOnEquity: summary.financialData?.returnOnEquity?.raw,
      returnOnAssets: summary.financialData?.returnOnAssets?.raw,
      totalDebt: summary.financialData?.totalDebt?.raw,
      debtToEquity: summary.financialData?.debtToEquity?.raw,
      currentRatio: summary.financialData?.currentRatio?.raw,
      freeCashflow: summary.financialData?.freeCashflow?.raw,
      operatingCashflow: summary.financialData?.operatingCashflow?.raw,
    };

    // News
    let news: any[] = [];
    try {
      const searchRes: any = await yahooFinance.search(ticker);
      news = (searchRes.news || []).slice(0, 8).map((n: any) => ({
        title: n.title,
        publisher: n.publisher,
        link: n.link,
        pubDate: n.providerPublishTime ? new Date(n.providerPublishTime * 1000).toLocaleString() : ""
      }));
    } catch (newsError) {
      console.error("News search error:", newsError);
    }

    // RSS Fallback if news is empty
    if (news.length === 0) {
      try {
        const res = await fetch(`https://feeds.finance.yahoo.com/rss/2.0/headline?s=${ticker}&region=US&lang=en-US`);
        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
        news = items.slice(0, 6).map(item => {
          const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "";
          const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "";
          const pubDate = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "";
          return { title, link, pubDate, publisher: "Yahoo Finance" };
        });
      } catch (rssError) {
        console.error("RSS fetch error:", rssError);
      }
    }

    // Historical 1y
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    let historicalData: any[] = [];
    try {
      const hist: any = await yahooFinance.historical(ticker, {
        period1: oneYearAgo,
        period2: today,
        interval: '1d',
      });
      historicalData = hist.map((h: any) => ({
        date: h.date instanceof Date ? h.date.toISOString().split('T')[0] : String(h.date).split('T')[0],
        close: h.close,
      })).filter((h: any) => h.close !== undefined);
    } catch (histError) {
      console.error("Historical error:", histError);
    }

    return {
      ticker,
      financials,
      news,
      historicalData,
      logs: [...newLogs, `✅ Financial metrics, historical performance, and recent news fetched for ${financials.name} (${ticker}).`],
      currentStep: "financial_analyst",
    };
  } catch (e: any) {
    return {
      errors: [`Failed to load stock data: ${e.message}`],
      logs: [...newLogs, `❌ Error: Failed to load stock metrics. ${e.message}`],
      currentStep: "error",
    };
  }
}

// Node 2: Financial Analyst Agent
async function financialAnalystNode(state: typeof AgentState.State, config?: any) {
  const provider = config?.configurable?.provider || "google";
  const apiKey = config?.configurable?.apiKey;
  const modelName = config?.configurable?.modelName;

  const logs = [`📊 Stage 2: Deploying Financial Analyst agent to audit balance sheets and growth trends...`];
  
  if (!state.financials) {
    return {
      errors: ["No financials available for analysis."],
      logs: [...logs, "❌ Error: Financial Analyst aborted due to missing financials."],
      currentStep: "error"
    };
  }

  const llm = getLLM(provider, apiKey, modelName);
  
  const systemPrompt = `You are a Senior Financial Analyst at a top-tier hedge fund. 
Your job is to analyze the financial health, valuation, growth, and liquidity of a target company based on its key financial metrics.
Be critical, objective, and quantitative. Highlight any red flags. Use Markdown formatting.`;

  const userPrompt = `Analyze the following financials for ${state.financials.name} (Ticker: ${state.ticker}):
${JSON.stringify(state.financials, null, 2)}

Provide a detailed financial analysis report covering:
1. **Valuation**: Analyze P/E, PEG, Price-to-Sales, and Price-to-Book. Is it cheap, fairly priced, or expensive relative to normal ranges (e.g. PEG > 2 is expensive)?
2. **Profitability**: Comment on operating margins, profit margins, ROE, and ROA. Is the business highly profitable and capital-efficient?
3. **Growth**: Assess revenue growth and earnings growth. Is growth accelerating, decelerating, or negative?
4. **Solvency & Liquidity**: Evaluate Total Debt, Debt-to-Equity, and Current Ratio. Is there bankruptcy or liquidity risk?
5. **Key Strength and Weakness Highlights**: Bullet points showing the top financial strengths and core quantitative weaknesses.

Be professional and concise.`;

  try {
    const response = await llm.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    return {
      financialAnalysis: response.content as string,
      logs: [...logs, `✅ Financial Analysis audit completed.`],
      currentStep: "sentiment_analyst",
    };
  } catch (e: any) {
    return {
      errors: [`Financial Analyst failed: ${e.message}`],
      logs: [...logs, `❌ Error in Financial Analyst agent: ${e.message}`],
      currentStep: "error",
    };
  }
}

// Node 3: Market Sentiment Analyst Agent
async function sentimentAnalystNode(state: typeof AgentState.State, config?: any) {
  const provider = config?.configurable?.provider || "google";
  const apiKey = config?.configurable?.apiKey;
  const modelName = config?.configurable?.modelName;

  const logs = [`📰 Stage 3: Deploying Market Sentiment agent to aggregate media, press, and macro positioning...`];

  const llm = getLLM(provider, apiKey, modelName);

  const systemPrompt = `You are a Senior Market Sentiment Analyst. 
Your job is to evaluate news sentiment, competitive landscape, product-market fit, and broader market sentiment for the target company based on recent news headlines. Use Markdown formatting.`;

  const userPrompt = `Analyze the recent news headlines for ${state.financials?.name || state.companyName} (Ticker: ${state.ticker}):
Recent News:
${state.news && state.news.length > 0 ? state.news.map((n: any, idx: number) => `${idx+1}. [${n.publisher}] ${n.title} (${n.pubDate || ""})`).join("\n") : "No recent news found."}

Provide a detailed market sentiment report covering:
1. **News Sentiment Analysis**: Synthesize the recent headlines. Are they positive, negative, or neutral? What are the key themes and concerns?
2. **Competitive Moat**: Based on news/company knowledge, assess their competitive position. Do they have a strong moat or are they losing share to key competitors?
3. **Macroeconomic Fit**: How does the current macro environment (interest rates, consumer spend, trade) affect their business?
4. **Key Catalysts**: What upcoming events (earnings, product launches, regulatory updates, lawsuits) could move the stock?

Be professional and concise.`;

  try {
    const response = await llm.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    return {
      sentimentAnalysis: response.content as string,
      logs: [...logs, `✅ Market Sentiment report compiled successfully.`],
      currentStep: "risk_analyst",
    };
  } catch (e: any) {
    return {
      errors: [`Sentiment Analyst failed: ${e.message}`],
      logs: [...logs, `❌ Error in Market Sentiment agent: ${e.message}`],
      currentStep: "error",
    };
  }
}

// Node 4: Risk Analyst Agent
async function riskAnalystNode(state: typeof AgentState.State, config?: any) {
  const provider = config?.configurable?.provider || "google";
  const apiKey = config?.configurable?.apiKey;
  const modelName = config?.configurable?.modelName;

  const logs = [`⚠️ Stage 4: Deploying Risk Assessment agent as Devil's Advocate for potential threats...`];

  const llm = getLLM(provider, apiKey, modelName);

  const systemPrompt = `You are a Chief Risk Officer (CRO) at an investment fund. 
Your job is to play devil's advocate, identifying all possible reasons NOT to invest in this company. 
Look for financial anomalies, high debt, regulatory hurdles, intense competition, supply chain issues, and key person risks. Use Markdown formatting.`;

  const userPrompt = `Evaluate risks for ${state.financials?.name || state.companyName} (Ticker: ${state.ticker}) based on the financials and analyst reports:
Financials:
${JSON.stringify(state.financials, null, 2)}

Financial Analyst Summary:
${state.financialAnalysis}

Market Sentiment Analyst Summary:
${state.sentimentAnalysis}

Provide a comprehensive Risk Assessment report covering:
1. **Financial Risks**: Debt burden, cash burn, valuation bubbles, or margin compression.
2. **Operational & Competitive Risks**: Competitors encroaching, supply chain vulnerabilities, or cost inflation.
3. **Regulatory & Macro Risks**: Legal battles, government scrutiny, interest rate hikes, or geopolitical exposure.
4. **Worst-Case Scenario**: What could cause a 50%+ drawdown in the stock price?
5. **Risk Rating**: Categorize risks (High, Medium, Low) and assign an overall risk level (Conservative, Moderate, Speculative, High Risk).

Be extremely critical, realistic, and objective.`;

  try {
    const response = await llm.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    return {
      riskAnalysis: response.content as string,
      logs: [...logs, `✅ Devil's advocate risk review completed.`],
      currentStep: "investment_committee",
    };
  } catch (e: any) {
    return {
      errors: [`Risk Analyst failed: ${e.message}`],
      logs: [...logs, `❌ Error in Risk Assessment agent: ${e.message}`],
      currentStep: "error",
    };
  }
}

// Node 5: Investment Committee Synthesis Node
async function investmentCommitteeNode(state: typeof AgentState.State, config?: any) {
  const provider = config?.configurable?.provider || "google";
  const apiKey = config?.configurable?.apiKey;
  const modelName = config?.configurable?.modelName;

  const logs = [`⚖️ Stage 5: Convening Investment Committee for consensus synthesis and decision...`];

  const llm = getLLM(provider, apiKey, modelName);

  const systemPrompt = `You are the Investment Committee Chair at a prestigious family office. 
Your job is to review the research from the Financial Analyst, Market Sentiment Analyst, and Risk Analyst, and make a final, binding decision: INVEST or PASS.
You must output a structured JSON response. Your output MUST be valid JSON and NOTHING ELSE. Use the following JSON schema:
{
  "decision": "INVEST" | "PASS",
  "confidence": number, // between 0 and 100 representing how confident you are in this decision
  "thesis": "A comprehensive investment thesis summarizing why we should invest or pass (3-4 sentences)",
  "risks": [
    "critical risk 1",
    "critical risk 2",
    "critical risk 3"
  ],
  "grade": "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell",
  "targetPrice": number | null,
  "summary": "Executive summary of the debate and final synthesis (2 paragraphs)"
}`;

  const userPrompt = `Review the following analyst reports for ${state.financials?.name || state.companyName} (Ticker: ${state.ticker}):
Financial Analysis:
${state.financialAnalysis}

Market Sentiment Analysis:
${state.sentimentAnalysis}

Risk Assessment:
${state.riskAnalysis}

Based on these inputs, make a definitive decision (INVEST or PASS). Remember:
- INVEST means we believe this stock is positioned to outperform with a favorable risk-reward ratio.
- PASS means the risks, valuation, or structural headwinds are too high to justify an entry right now.

Return ONLY a valid JSON block enclosed in markdown code fences \`\`\`json ... \`\`\`.`;

  try {
    const response = await llm.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    
    const parsed = extractJson(response.content as string);
    if (!parsed || !parsed.decision) {
      throw new Error("Could not parse valid JSON from investment committee output.");
    }
    
    return {
      recommendation: parsed,
      logs: [...logs, `✅ Investment Committee decision: ${parsed.decision} (Grade: ${parsed.grade}, Confidence: ${parsed.confidence}%).`],
      currentStep: "complete",
    };
  } catch (e: any) {
    return {
      errors: [`Investment Committee failed: ${e.message}`],
      logs: [...logs, `❌ Error in Investment Committee decision: ${e.message}`],
      currentStep: "error",
    };
  }
}

// Compile the workflow StateGraph
const workflow = new StateGraph(AgentState)
  .addNode("resolve_data", resolveTickerAndData)
  .addNode("financial_analyst", financialAnalystNode)
  .addNode("sentiment_analyst", sentimentAnalystNode)
  .addNode("risk_analyst", riskAnalystNode)
  .addNode("investment_committee", investmentCommitteeNode);

workflow.addEdge("__start__", "resolve_data");

workflow.addConditionalEdges(
  "resolve_data",
  (state) => state.currentStep === "error" ? "__end__" : "financial_analyst"
);
workflow.addConditionalEdges(
  "financial_analyst",
  (state) => state.currentStep === "error" ? "__end__" : "sentiment_analyst"
);
workflow.addConditionalEdges(
  "sentiment_analyst",
  (state) => state.currentStep === "error" ? "__end__" : "risk_analyst"
);
workflow.addConditionalEdges(
  "risk_analyst",
  (state) => state.currentStep === "error" ? "__end__" : "investment_committee"
);
workflow.addEdge("investment_committee", "__end__");

export const agentGraph = workflow.compile();
