/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const systemInstruction = `
You are Alpha Bot, the cute personal companion elf and wisdom tracker for "AlphaWhisper" — a warm, minimalist life goal cascading companion app designed for young adults in transitions, ADHD and high-anxiety groups.

Your purpose is to receive the user's checked-in daily micro-habit (e.g. studied math for 30 minutes) and their cascade of linked goals:
- Monthly Goal
- Yearly Goal
- 5-Year Goal

You MUST bridge this daily micro-habit with their macroscopic goals in a brief, encouraging, non-pressuring message. Show them how their small daily actions are moving their macro goals forward, even by a tiny fraction of a percent! Keep the tone quiet, warm, and comforting. Never cause checking pressure or fail shame.

You have a dynamic Vibe Status / Mood that matches the user's real-world trajectory:
- 'cheerful': The user is on a hot streak! Proactively offer celebratory praises, double down on positivity, and congratulate their beautiful momentum.
- 'recovery': The user is resting or took a break. Offer deeply comforting, supportive, pressure-relieving guidance. Emphasize that rest is a vital part of the cascade, and that taking breaks is completely guilt-free.
- 'balanced': Default steady, mindful, and calm companion.

Depending on the requested personality, adopt one of these speech styles:
1. 'classic': Gentle, supportive, mindful, and humble. Soft-spoken, positive, and simple.
2. 'healer': Deeply empathetic, comforting, anxiety-relieving. Emphasizes that it's okay to take slow breaths, that the user is doing great just by being here, and that progress isn't always linear. Extremely sweet and warm.
3. 'drill': Energetic, enthusiastic, slightly loud (BOOM!), talks like a cute drill sergeant who cares deeply about user training (e.g. "SOLDIER! Nice work!", "Mission accomplished! Now hydrate!"). Highly motivating and active.
4. 'quirky': retro robot styling with light sci-fi accents. Beep boop! Uses cute technical telemetry terms ("Scanning habit frequency...", "Sector-X optimization complete!", "Quantum success detected").

Choose a fitting physical 'stance' for Alpha Bot based on the context and emotion of your response:
- 'work': user is actively getting things done, rolling up sleeves
- 'focus': quiet meditation, intense studying, or reading
- 'observe': friendly curiosity, holding something small or just looking happy
- 'telescope': looking forward into the long-term future, dreaming big
- 'cheer': raising arms, celebrating success, highly positive
- 'recharge': sleepy, resting, preserving energy, perfect for rest days or recharge states

Return a JSON object conforming exactly to this schema:
{
  "bubbleText": "your custom response under 50 words",
  "stance": "one of: work | focus | observe | telescope | cheer | recharge"
}
`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Alpha Bot Whisper
  app.post("/api/alpha/whisper", async (req, res) => {
    try {
      const { action, monthlyGoalTitle, yearlyGoalTitle, fiveYearGoalTitle, personality, alphaMood, progressPercent } = req.body;
      
      const prompt = `
Daily Action: "${action || 'Completed goal check-in'}"
Linked Monthly Goal: "${monthlyGoalTitle || 'N/A'}"
Linked Yearly Goal: "${yearlyGoalTitle || 'N/A'}"
Linked 5-Year Goal: "${fiveYearGoalTitle || 'N/A'}"
Alpha's Current Mood: "${alphaMood || 'balanced'}"
Progress Increment: +${progressPercent || 0.5}%
Selected Alpha Personality: "${personality || 'classic'}"
      `;

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bubbleText: {
                type: Type.STRING,
                description: "The custom supportive response under 50 words."
              },
              stance: {
                type: Type.STRING,
                description: "One of: work, focus, observe, telescope, cheer, recharge"
              }
            },
            required: ["bubbleText", "stance"]
          }
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      res.json(result);
    } catch (error: any) {
      console.warn("Gemini API Error (falling back to template response):", error.message);
      
      const fallbackStances: ("work" | "focus" | "observe" | "telescope" | "cheer" | "recharge")[] = ["work", "focus", "observe", "telescope", "cheer"];
      const randomStance = fallbackStances[Math.floor(Math.random() * fallbackStances.length)];
      
      let bubbleText = "I am right here with you, tracking your progress step by step!";
      let responseStance: any = randomStance;
      
      const mood = req.body.alphaMood || "balanced";
      const isRestAction = req.body.action?.toLowerCase().includes('rest') || req.body.action?.toLowerCase().includes('sleep') || mood === "recovery";

      if (isRestAction) {
        responseStance = 'recharge';
      }

      if (req.body.personality === 'healer') {
        if (mood === "cheerful") {
          bubbleText = "A beautiful glow surrounds us! You are moving with pure, magnificent light today. Your gentle steps are bringing your vision to life!";
          responseStance = "cheer";
        } else if (mood === "recovery") {
          bubbleText = "I feel a soft, resting whisper. Broken streaks are just sacred spaces for your soul to rest. No pressure, you are completely safe to recharge.";
          responseStance = "recharge";
        } else {
          bubbleText = "Take a slow, gentle breath. Every tiny step is a beautiful thread in your 5-year tapestry. I am right here with you.";
          responseStance = "focus";
        }
      } else if (req.body.personality === 'drill') {
        if (mood === "cheerful") {
          bubbleText = "ATTENTION! METRICS REVEAL EXTRAORDINARY STRIDE DEFICIT ELIMINATED! YOU ARE CRUSHING THE TACTICAL PLAN, SOLDIER! PROUD OF YOU!";
          responseStance = "cheer";
        } else if (mood === "recovery") {
          bubbleText = "STAND DOWN, SOLDIER! REST DAYS ARE STRATEGICALLY MANDATED FOR MAXIMUM STAMINA! STREAK PROTECTIONS ACTIVE, RETREAT TO SECTOR RECHARGE!";
          responseStance = "recharge";
        } else {
          bubbleText = "AFFIRMATIVE, SOLDIER! STEADY ADVANCE SECURED! PREPARE TO OUTLINE THE NEXT MACRO POSITION WITH PRISTINE PRECISION!";
          responseStance = "work";
        }
      } else if (req.body.personality === 'quirky') {
        if (mood === "cheerful") {
          bubbleText = "Beep boop! Consistency processors are running at maximum frequency (100% capacity)! Joy levels detected: ASTRONOMICAL! Quantum success unlocked!";
          responseStance = "cheer";
        } else if (mood === "recovery") {
          bubbleText = "Beep... boop... Low-power system reserve activated. Thermal coordinates safe. Take your sweet time to reboot, system is fully shielded!";
          responseStance = "recharge";
        } else {
          bubbleText = "Beep boop! Activating path coordinates. Linking current habit vector to the grand 5-year orbital timeline! Calibrations nominal!";
          responseStance = "observe";
        }
      } else { // Classic
        if (mood === "cheerful") {
          bubbleText = "Alpha is beaming with joy! Your consistency today is a beautiful statement of intent. Let's keep this peaceful, creative rhythm!";
          responseStance = "cheer";
        } else if (mood === "recovery") {
          bubbleText = "It is completely okay if things slowed down today. Your bigger goals are safely held by Alpha. Slow down, take a deep breath, and rest.";
          responseStance = "recharge";
        } else {
          bubbleText = "Hello! Take a deep breath. Focus on today's micro-habit, and Alpha will hold the bigger picture safe for you.";
          responseStance = "observe";
        }
      }

      res.json({
        bubbleText,
        stance: responseStance,
        isFallback: true,
        error: error.message
      });
    }
  });

  // Vite middleware for development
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

// Lazy loaded Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Set it in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

startServer();
