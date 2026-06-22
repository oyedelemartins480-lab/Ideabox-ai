import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to load and validate custom OpenAI-compatible API settings
  function getCustomAiConfig() {
    let apiKey = process.env.CUSTOM_AI_API_KEY || process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
    let apiBase = process.env.CUSTOM_AI_API_BASE || process.env.AI_API_BASE || "";

    // Self-healing check: If the user pasted an API Key (starts with sk- or has no protocol structures) into the Base URL variable:
    if (apiBase && (apiBase.startsWith("sk-") || !apiBase.includes("://"))) {
      console.warn("Self-healing: apiBase looks like an API key. Routing it as apiKey.");
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
        apiKey = apiBase;
      }
      apiBase = "https://pc.0g.ai";
    }

    // Default if not specified after self-healing check
    if (!apiBase) {
      apiBase = "https://pc.0g.ai";
    }

    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
      throw new Error("CUSTOM_AI_API_KEY / AI_API_KEY environment variable is not set. Please add it via Settings > Secrets.");
    }

    const model = process.env.CUSTOM_AI_MODEL || process.env.AI_MODEL || "deepseek-chat";

    // Ensure we hit the correct chat completions endpoint URL
    let apiUrl = apiBase;
    if (!apiUrl.endsWith("/v1/chat/completions") && !apiUrl.endsWith("/chat/completions")) {
      if (apiUrl.endsWith("/v1") || apiUrl.endsWith("/v1/")) {
        apiUrl = apiUrl.endsWith("/") ? `${apiUrl}chat/completions` : `${apiUrl}/chat/completions`;
      } else {
        apiUrl = apiUrl.endsWith("/") ? `${apiUrl}v1/chat/completions` : `${apiUrl}/v1/chat/completions`;
      }
    }

    return { apiKey, apiUrl, model };
  }

  // Base OpenAI message structure chat completions call
  async function callCustomAi(messages: { role: string; content: string }[], temperature: number = 0.7) {
    const { apiKey, apiUrl, model } = getCustomAiConfig();

    const payload = {
      model,
      messages,
      temperature,
    };

    console.log(`Sending prompt to Custom AI API [${apiUrl}], model [${model}].`);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Custom AI API Error: Status ${response.status}`, errorText);
      throw new Error(`AI API request failed: Status ${response.status}. ${errorText || ""}`);
    }

    const data: any = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Invalid response format from provider:", data);
      throw new Error("Received an invalid response format from the AI provider.");
    }

    return data.choices[0].message.content || "";
  }

  // 1. API Endpoint for Refine Chat (asks a continuation question)
  app.post("/api/refine", async (req, res) => {
    try {
      const { ideaText, messages } = req.body;
      if (!ideaText) {
        return res.status(400).json({ error: "Original idea text is required." });
      }

      const systemPrompt = `You are the IdeaBox AI Refinement Companion, a warm, encouraging, and deeply thoughtful guide for creators, writers, and founders. Your style is creative, optimistic, and conversational. Your goal is to help the user unpack and clarify their initial raw idea.
When the user sends an idea or message, respond with appreciation, acknowledge the core value of their thoughts, and ask EXACTLY *ONE* highly-targeted question that helps drill into the idea.
Ensure your response is extremely friendly, warm, and focused. Do not ask multiple questions. Ask questions in the tone of a creative mentor.
Example questions to ask (choose one relative to the context, or formulate an original tailored one):
- Who is this for? (Target audience)
- What specific problem does this solve in a unique way?
- What would success look like in 30 days?
- What is the most exciting or critical feature?
- What is the biggest challenge or hurdle you foresee?
Keep the conversation depth accessible, optimistic, and supportive. Do not act corporate or transactional. Do not write a long essay. Keep your reply concise, under 3 sentences. Always ask exactly one clear question.`;

      const formattedMessages = [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Here is my original raw idea: "${ideaText}"`,
        },
        ...((messages || []).map((m: any) => ({
          role: m.role === "model" || m.role === "assistant" ? "assistant" : "user",
          content: m.text,
        }))),
      ];

      const aiResponseText = await callCustomAi(formattedMessages, 0.7);
      res.json({ text: aiResponseText });
    } catch (error: any) {
      console.error("Error in /api/refine:", error);
      res.status(500).json({ error: error.message || "An error occurred with the AI refinement system." });
    }
  });

  // 2. API Endpoint to Generate Roadmap
  app.post("/api/generate-roadmap", async (req, res) => {
    try {
      const { ideaText, messages } = req.body;
      if (!ideaText) {
        return res.status(400).json({ error: "Original idea text is required." });
      }

      const systemPrompt = `You are a master product strategist and creative launching advisor. You take a creative idea and its refinement chat logs, and generate a clear, highly actionable, realistic product milestone roadmap to validate, build, and launch this concept.
You MUST output your response strictly as a JSON object, with no other text, comments, markdown blocks, or styling tags. The JSON must exactly match the following TypeScript schema:

{
  "summary": string, // An inspiring, structured, clear 2-3 sentence overview of what this refined idea is, its primary target audience, and its core value proposition.
  "milestones": [
    {
      "title": string, // e.g. "Milestone 1: Validate"
      "timeframe": string, // e.g., "Week 1–2"
      "tasks": string[] // exactly 3 clear actionable tasks
    },
    {
      "title": string, // e.g. "Milestone 2: Build"
      "timeframe": string, // e.g., "Week 3–5"
      "tasks": string[] // exactly 3 clear actionable tasks
    },
    {
      "title": string, // e.g. "Milestone 3: Launch"
      "timeframe": string, // e.g., "Week 6–8"
      "tasks": string[] // exactly 3 clear actionable tasks
    }
  ]
}

Be realistic, optimistic, and highly tailored to the specific idea provided. Do not use generic filler tasks. Make it specific to the actual category (e.g. if it is a book, write book planning/writing tasks; if a software app, UI/database/coding tasks). Ensure the response is valid JSON.`;

      const formattedMessages = [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Original idea: ${ideaText}\n\nRefinement chat log:\n${(messages || []).map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n')}`,
        }
      ];

      const rawText = await callCustomAi(formattedMessages, 0.8);

      let cleanJson = rawText.trim();
      if (cleanJson.includes("```json")) {
        cleanJson = cleanJson.split("```json")[1].split("```")[0];
      } else if (cleanJson.includes("```")) {
        cleanJson = cleanJson.split("```")[1].split("```")[0];
      }
      cleanJson = cleanJson.trim();

      try {
        const parsedRoadmap = JSON.parse(cleanJson);
        res.json(parsedRoadmap);
      } catch (parseErr) {
        console.error("Failed to parse Custom AI output as JSON. Raw was:", rawText);
        const fallback = {
          summary: `A refined strategy for: ${ideaText.substring(0, 80)}...`,
          milestones: [
            {
              title: "Milestone 1: Validate & Refine",
              timeframe: "Week 1–2",
              tasks: [
                "Conduct 5 initial discovery conversations with target users",
                "Draft interactive mockups of the primary display pages",
                "Prioritize the core list of essential features for version one"
              ]
            },
            {
              title: "Milestone 2: Build Core MVP",
              timeframe: "Week 3–5",
              tasks: [
                "Establish user authentication and local storage databases",
                "Construct the core feature dashboards with clean UI layout",
                "Run interactive walk-through tests with feedback partners"
              ]
            },
            {
              title: "Milestone 3: Deploy & Launch",
              timeframe: "Week 6–8",
              tasks: [
                "Refine the visual layouts, button hover effects, and loading states",
                "Deploys the final compiled application to Cloud hosting",
                "Announce the project on targeted maker platforms and social circles"
              ]
            }
          ]
        };
        res.json(fallback);
      }
    } catch (error: any) {
      console.error("Error in /api/generate-roadmap:", error);
      res.status(500).json({ error: error.message || "An error occurred during roadmap generation." });
    }
  });

  // For development, integrate Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start the server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
