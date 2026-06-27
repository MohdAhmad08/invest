import { NextRequest } from "next/server";
import { agentGraph } from "./agent";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyName, provider, apiKey, modelName } = body;

    if (!companyName) {
      return new Response(JSON.stringify({ error: "Company name is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    let currentProvider = provider;
    if (!currentProvider) {
      if (process.env.GEMINI_API_KEY) {
        currentProvider = "google";
      } else if (process.env.OPENAI_API_KEY) {
        currentProvider = "openai";
      } else {
        currentProvider = "google";
      }
    }
    const resolvedApiKey = apiKey || (currentProvider === "google" ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);

    if (!resolvedApiKey) {
      return new Response(
        JSON.stringify({
          error: `API Key is missing. Please set GEMINI_API_KEY or OPENAI_API_KEY as environment variables.`,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Initialize LangGraph stream
          const eventStream = await agentGraph.stream(
            { companyName },
            {
              configurable: {
                provider: currentProvider,
                apiKey: resolvedApiKey,
                modelName: modelName,
              },
            }
          );

          for await (const chunk of eventStream) {
            // chunk is an object with updates, e.g. { resolve_data: { ticker: "...", financials: {...} } }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
          }
          controller.close();
        } catch (err: any) {
          console.error("Stream execution error:", err);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                error: err.message || "An unexpected error occurred during research graph execution.",
              })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
