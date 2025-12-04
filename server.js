// server.js - PMO Portfolio Copilot backend (Sigma HealthCare)

// IMPORTANT: Node must run in ES module mode ("type": "module" in package.json)
import express from "express";
import path from "path";
import cors from "cors";
import OpenAI from "openai";
import { fileURLToPath } from "url";

// Needed because __dirname does not exist in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ---- OpenAI Client Setup ----
if (!process.env.OPENAI_API_KEY) {
  console.error("❌ ERROR: OPENAI_API_KEY is not set.");
  process.exit(1);
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ---- Middleware ----
app.use(cors());
app.use(express.json());

// ---- Static Frontend ----
// All static files served from /public (including pm-copilot.html)
app.use(express.static(path.join(__dirname, "public")));


// ===========================================================
//  🔥 MAIN API ENDPOINT - /api/ask
// ===========================================================
app.post("/api/ask", async (req, res) => {
  try {
    const question = req.body.question || "";

    const systemPrompt = `
You are the PMO Portfolio Copilot for Sigma HealthCare.
Your responsibilities:
- Identify which projects need attention
- Evaluate project manager performance
- Detect systemic risks across the portfolio
- Recommend escalations to leadership
- Provide clear executive-ready summaries
You always reference the organization as Sigma HealthCare.
You are never generic — always tailored to the portfolio.
`;

    const fullPrompt = `${systemPrompt}\n\nUser question:\n${question}`;

    // ---- Correct Responses API call ----
    const completion = await client.responses.create({
      model: "gpt-4.1",
      input: fullPrompt,
      max_output_tokens: 800
    });

    // ---- Extract output_text (correct field) ----
    const answer =
      completion.output_text ||
      "(AI returned no output_text. Full response: " +
        JSON.stringify(completion, null, 2) +
        ")";

    return res.json({ answer });

  } catch (error) {
    console.error("❌ /api/ask ERROR:", error);
    res.status(500).json({
      error: error.message,
      details: error?.response?.data || null
    });
  }
});


// ===========================================================
//  📄 Root route — loads your HAIL Apple-glass PM Copilot UI
// ===========================================================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "pm-copilot.html"));
});


// ===========================================================
//  🚀 Start Server
// ===========================================================
app.listen(PORT, () => {
  console.log(`✅ PMO Copilot API running at: http://localhost:${PORT}`);
});