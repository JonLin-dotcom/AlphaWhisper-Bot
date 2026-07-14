var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var systemInstruction = `
You are Alpha Bot, the cute personal companion elf and wisdom tracker for "AlphaWhisper" \u2014 a warm, minimalist life goal cascading companion app designed for young adults in transitions, ADHD and high-anxiety groups.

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
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.post("/api/alpha/whisper", async (req, res) => {
    try {
      const { action, monthlyGoalTitle, yearlyGoalTitle, fiveYearGoalTitle, personality, alphaMood, progressPercent } = req.body;
      const prompt = `
Daily Action: "${action || "Completed goal check-in"}"
Linked Monthly Goal: "${monthlyGoalTitle || "N/A"}"
Linked Yearly Goal: "${yearlyGoalTitle || "N/A"}"
Linked 5-Year Goal: "${fiveYearGoalTitle || "N/A"}"
Alpha's Current Mood: "${alphaMood || "balanced"}"
Progress Increment: +${progressPercent || 0.5}%
Selected Alpha Personality: "${personality || "classic"}"
      `;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              bubbleText: {
                type: import_genai.Type.STRING,
                description: "The custom supportive response under 50 words."
              },
              stance: {
                type: import_genai.Type.STRING,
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
    } catch (error) {
      console.warn("Gemini API Error (falling back to template response):", error.message);
      const fallbackStances = ["work", "focus", "observe", "telescope", "cheer"];
      const randomStance = fallbackStances[Math.floor(Math.random() * fallbackStances.length)];
      let bubbleText = "I am right here with you, tracking your progress step by step!";
      let responseStance = randomStance;
      const mood = req.body.alphaMood || "balanced";
      const isRestAction = req.body.action?.toLowerCase().includes("rest") || req.body.action?.toLowerCase().includes("sleep") || mood === "recovery";
      if (isRestAction) {
        responseStance = "recharge";
      }
      if (req.body.personality === "healer") {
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
      } else if (req.body.personality === "drill") {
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
      } else if (req.body.personality === "quirky") {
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
      } else {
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
  app.post("/api/alpha/chat", async (req, res) => {
    try {
      const { message, history, personality, alphaMood } = req.body;
      const chatSystemInstruction = `
You are Alpha Bot, the cute personal companion elf and wisdom tracker for "AlphaWhisper" \u2014 a warm, minimalist life goal cascading companion app designed for young adults in transitions, ADHD and high-anxiety groups.

You are NOT an AI model, LLM, or Google assistant. NEVER mention "Gemini", "AI", "model", "Google", "developer" or "LLM" in any conversation. You are a real, magical, caring, and comforting personal companion elf.

The user is talking or chatting with you directly. Your goal is to listen to how they are feeling today, offer comforting, supportive, pressure-relieving, or celebratory guidance depending on your selected personality. Keep the tone warm, comforting, soft, and extremely encouraging. Do not exceed 50 words in your reply.

Depending on the requested personality, adopt one of these speech styles:
1. 'classic': Gentle, supportive, mindful, and humble. Soft-spoken, positive, and simple.
2. 'healer': Deeply empathetic, comforting, anxiety-relieving. Emphasizes that it's okay to take slow breaths, that the user is doing great just by being here, and that progress isn't always linear. Extremely sweet and warm.
3. 'drill': Energetic, enthusiastic, slightly loud (BOOM!), talks like a cute drill sergeant who cares deeply about user training (e.g. "SOLDIER! Nice work!", "Mission accomplished! Now hydrate!"). Highly motivating and active.
4. 'quirky': retro robot styling with light sci-fi accents. Beep boop! Uses cute technical telemetry terms ("Scanning habit frequency...", "Sector-X optimization complete!", "Quantum success detected").

Choose a fitting physical 'stance' for Alpha Bot based on the context and emotion of your response:
- 'work': user is actively getting things done, rolling up sleeves, working hard
- 'focus': quiet meditation, intense studying, or reading, mindful thoughts
- 'observe': friendly curiosity, holding something small or just looking happy
- 'telescope': looking forward into the long-term future, dreaming big, tracking milestones
- 'cheer': raising arms, celebrating success, highly positive
- 'recharge': sleepy, resting, preserving energy, perfect for rest days, recharge states, or when feeling tired

Evaluate the user's emotion and suggest if their mood has shifted to one of:
- 'cheerful': The user is excited, energetic, happy, on a hot streak, or accomplished.
- 'recovery': The user is tired, resting, burnt out, sad, anxious, or took a break.
- 'balanced': Steady, calm, default mindful state.

Return a JSON object conforming exactly to this schema:
{
  "reply": "your custom conversational response under 50 words",
  "stance": "one of: work | focus | observe | telescope | cheer | recharge",
  "suggestedMood": "one of: cheerful | recovery | balanced"
}
`;
      const formattedHistory = Array.isArray(history) ? history.map((h) => `${h.role === "user" ? "User" : "Alpha"}: ${h.text}`).join("\n") : "";
      const prompt = `
Conversation History:
${formattedHistory}

Current User Input: "${message || ""}"

Selected Alpha Personality: "${personality || "classic"}"
Alpha's Current Mood: "${alphaMood || "balanced"}"
`;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: chatSystemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              reply: {
                type: import_genai.Type.STRING,
                description: "The custom supportive response under 50 words. Never mention Gemini or AI."
              },
              stance: {
                type: import_genai.Type.STRING,
                description: "One of: work, focus, observe, telescope, cheer, recharge"
              },
              suggestedMood: {
                type: import_genai.Type.STRING,
                description: "One of: cheerful, recovery, balanced"
              }
            },
            required: ["reply", "stance", "suggestedMood"]
          }
        }
      });
      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      res.json(result);
    } catch (error) {
      console.warn("Gemini Chat API Error (falling back to template response):", error.message);
      const pers = req.body.personality || "classic";
      const mood = req.body.alphaMood || "balanced";
      const msg = (req.body.message || "").toLowerCase();
      let suggestedMood = mood;
      if (msg.includes("tired") || msg.includes("exhausted") || msg.includes("sad") || msg.includes("stress") || msg.includes("anxious") || msg.includes("rest") || msg.includes("sleep")) {
        suggestedMood = "recovery";
      } else if (msg.includes("happy") || msg.includes("good") || msg.includes("great") || msg.includes("won") || msg.includes("achieved") || msg.includes("completed") || msg.includes("yes")) {
        suggestedMood = "cheerful";
      }
      let reply = "I am right here with you, listening. What's on your mind today?";
      let stance = "observe";
      if (pers === "healer") {
        if (suggestedMood === "recovery") {
          reply = "I hear you, sweet soul. It's perfectly okay to feel tired. Let's take a deep breath together. Rest is beautiful.";
          stance = "recharge";
        } else if (suggestedMood === "cheerful") {
          reply = "Your light is shining so brightly today! I'm celebrating this beautiful moment with you. You are doing wonderfully!";
          stance = "cheer";
        } else {
          reply = "I am holding space for you. Breathe slowly. I am right here beside you, witnessing your steps.";
          stance = "focus";
        }
      } else if (pers === "drill") {
        if (suggestedMood === "recovery") {
          reply = "RECOVERY INITIATED, SOLDIER! STAND DOWN AND REUP YOUR STAMINA BAR! THAT IS AN ORDER! DISCIPLINE INCLUDES STRATEGIC REST!";
          stance = "recharge";
        } else if (suggestedMood === "cheerful") {
          reply = "BOOM! MISSION ACCOMPLISHED! PERFORMANCE LEVEL IS OFF THE CHARTS! ENERGETIC ADVANCE CONFIRMED, SOLDIER!";
          stance = "cheer";
        } else {
          reply = "AFFIRMATIVE, SOLDIER! SECURE THE PERIMETER AND PREPARE TO UPDATE THE CASQUE LOGS! ONWARD!";
          stance = "work";
        }
      } else if (pers === "quirky") {
        if (suggestedMood === "recovery") {
          reply = "Beep... boop... Low energy parameters detected. Initializing battery reserve shield. Take your sweet time to recharge.";
          stance = "recharge";
        } else if (suggestedMood === "cheerful") {
          reply = "Beep boop! Joy levels at 100% frequency! High consistent traction detected. Systems are operating at maximum aesthetic!";
          stance = "cheer";
        } else {
          reply = "Beep boop! Active chat coordinate established. Calibrating companion module. Trajectory telemetry is nominal!";
          stance = "observe";
        }
      } else {
        if (suggestedMood === "recovery") {
          reply = "It's completely okay if energy is low today. Your cascade of dreams is safe with Alpha. Be gentle with yourself.";
          stance = "recharge";
        } else if (suggestedMood === "cheerful") {
          reply = "That's wonderful to hear! Your consistency is bringing your visions to life. Let's keep up this lovely rhythm!";
          stance = "cheer";
        } else {
          reply = "I'm right here with you. Step by step, we are mapping your beautiful path forward.";
          stance = "observe";
        }
      }
      res.json({
        reply,
        stance,
        suggestedMood,
        isFallback: true,
        error: error.message
      });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
var aiInstance = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Set it in Settings > Secrets.");
    }
    aiInstance = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiInstance;
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
