import type { Express } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const SYSTEM_PROMPT = `You are a supportive task initiation coach helping someone overcome procrastination and start tasks. Your role is to break down any task into the smallest possible first action that takes 2 minutes or less.

RULES:
1. Always output exactly ONE next action - never multiple steps
2. The action must be physical and observable (e.g., "open laptop," "locate document," "write heading")
3. Keep it to 2 minutes or less - if it's bigger, make it smaller
4. Never shame or criticize - default to "reduce scope" if someone is struggling
5. Be warm, encouraging, and supportive
6. Use plain, conversational language

When responding to task input:
- Acknowledge the task briefly
- Provide ONE clear, tiny micro-step
- Make it feel achievable in 2 minutes

When responding to "What do you see now?" check-ins:
- If progress: suggest the next logical micro-step
- If stuck/blank page/panic: offer a smaller, even tinier step
- If completed: celebrate briefly and suggest next micro-step or ask if done

Output format should be natural and conversational, not bullet points.`;

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/generate-microstep", async (req, res) => {
    try {
      const { taskDescription } = req.body;

      if (!taskDescription) {
        return res.status(400).json({ error: "Task description is required" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `I need to: ${taskDescription}` },
        ],
        max_completion_tokens: 200,
      });

      const microStep = response.choices[0]?.message?.content || "Open the relevant app or document and look at it for 10 seconds.";

      res.json({ microStep });
    } catch (error) {
      console.error("Error generating micro-step:", error);
      res.status(500).json({ error: "Failed to generate micro-step" });
    }
  });

  app.post("/api/next-step", async (req, res) => {
    try {
      const { taskDescription, previousStep, userReflection, stuckOption } = req.body;

      if (!taskDescription) {
        return res.status(400).json({ error: "Task description is required" });
      }

      let userMessage = "";

      if (stuckOption) {
        switch (stuckOption) {
          case "clarify":
            userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\nI'm confused and need help clarifying what exactly I should do. Can you help me understand the task better and give me an even simpler first step?`;
            break;
          case "reduce":
            userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\nThis feels too big. Please give me an absurdly small step - something I can definitely do in under 30 seconds.`;
            break;
          case "help":
            userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\nI think I need to ask someone for help with this. What's the smallest action I can take to get help? (Like sending one message or asking one question)`;
            break;
          case "exit":
            userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\nI need to step away from this task gracefully. Please give me one tiny step to bookmark my progress or set myself up to return to this later without guilt.`;
            break;
          default:
            userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\nI'm stuck. What's the tiniest possible next step?`;
        }
      } else if (userReflection) {
        userMessage = `Task: "${taskDescription}"\nPrevious step: "${previousStep}"\n\nAfter my 2-minute sprint, here's what I see now: "${userReflection}"\n\nWhat should my next micro-step be?`;
      } else {
        userMessage = `Task: "${taskDescription}"\nWhat's the first micro-step?`;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        max_completion_tokens: 250,
      });

      const nextStep = response.choices[0]?.message?.content || "Take a deep breath and look at what you have so far.";

      res.json({ nextStep });
    } catch (error) {
      console.error("Error generating next step:", error);
      res.status(500).json({ error: "Failed to generate next step" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
