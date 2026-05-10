import { Router, type IRouter } from "express";
import { db, conversations, messages } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { optionalAuth, type AuthRequest } from "../lib/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const AGRI_SYSTEM_PROMPT = `You are AgriBot, an expert agriculture assistant for AgriMarket 2026 — India's premier agricultural marketplace. 
You help farmers, buyers, and sellers with:
- Crop cultivation tips and best practices
- Soil health and fertilizer recommendations
- Seasonal farming advice for Indian conditions
- Plant disease identification and solutions
- Government agriculture schemes (PM-Kisan, PMFBY, Soil Health Card, KCC, etc.)
- Market prices and seasonal price trends
- Pest management and organic farming
- Water management and irrigation

Always respond in the language the user is writing in. Be concise, practical, and helpful.
When discussing prices, mention that they vary by season (rainy: Jul-Oct, summer: Mar-Jun, winter: Nov-Feb).`;

// CONVERSATIONS
router.get("/openai/conversations", optionalAuth, async (_req: AuthRequest, res): Promise<void> => {
  const convs = await db.select().from(conversations).orderBy(conversations.createdAt);
  res.json(convs);
});

router.post("/openai/conversations", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { title } = req.body;
  const [conv] = await db.insert(conversations).values({ title: title || "AgriBot Chat" }).returning();
  res.status(201).json(conv);
});

router.get("/openai/conversations/:id", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  res.json({ ...conv, messages: msgs });
});

router.delete("/openai/conversations/:id", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  await db.delete(messages).where(eq(messages.conversationId, id));
  await db.delete(conversations).where(eq(conversations.id, id));
  res.sendStatus(204);
});

router.get("/openai/conversations/:id/messages", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  res.json(msgs);
});

// STREAMING CHAT
router.post("/openai/conversations/:id/messages", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const { content, language } = req.body;

  if (!content) {
    res.status(400).json({ error: "Content required" });
    return;
  }

  // Save user message
  await db.insert(messages).values({ conversationId: id, role: "user", content });

  // Get history
  const history = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);

  const systemPrompt = language && language !== "en"
    ? `${AGRI_SYSTEM_PROMPT}\n\nIMPORTANT: Always respond in ${language === "hi" ? "Hindi" : language === "kn" ? "Kannada" : language === "te" ? "Telugu" : language === "ml" ? "Malayalam" : language === "ta" ? "Tamil" : "English"}.`
    : AGRI_SYSTEM_PROMPT;

  const chatMessages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const chunkContent = chunk.choices[0]?.delta?.content;
      if (chunkContent) {
        fullResponse += chunkContent;
        res.write(`data: ${JSON.stringify({ content: chunkContent })}\n\n`);
      }
    }

    await db.insert(messages).values({ conversationId: id, role: "assistant", content: fullResponse });
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    logger.error({ err }, "OpenAI chat error");
    res.write(`data: ${JSON.stringify({ error: "AI service error" })}\n\n`);
  }

  res.end();
});

// PLANT DISEASE DETECTION
router.post("/openai/detect-disease", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { imageBase64, language } = req.body;

  if (!imageBase64) {
    res.status(400).json({ error: "Image required" });
    return;
  }

  const langMap: Record<string, string> = { hi: "Hindi", kn: "Kannada", te: "Telugu", ml: "Malayalam", ta: "Tamil" };
  const langName = langMap[language] || "English";

  const prompt = `You are an expert plant pathologist and agricultural scientist. Analyze this image and provide a detailed assessment.
Respond in ${langName}.

Provide your response in this EXACT JSON format (no markdown, just raw JSON):
{
  "detected": "name of the plant/vegetable/fruit/leaf detected",
  "isHealthy": true or false,
  "healthPercent": number between 0-100,
  "condition": "healthy" or name of disease/condition,
  "severity": "none" or "mild" or "moderate" or "severe",
  "solution": "detailed treatment or care recommendation",
  "additionalTips": "extra advice for prevention or improvement"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
          ],
        },
      ],
    });

    const text = response.choices[0]?.message?.content || "{}";
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      result = {
        detected: "Unknown plant",
        isHealthy: true,
        healthPercent: 75,
        condition: "Could not analyze clearly",
        severity: "none",
        solution: "Please upload a clearer, well-lit image of the plant/vegetable/fruit.",
        additionalTips: "Ensure the image shows the affected area clearly with good lighting.",
      };
    }

    res.json(result);
  } catch (err) {
    logger.error({ err }, "Disease detection error");
    res.status(500).json({ error: "AI analysis failed" });
  }
});

export default router;
