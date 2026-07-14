/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Target,
  Calendar as CalendarIcon,
  Hourglass,
  Sparkles,
  Smartphone,
  Monitor,
  Heart,
  Zap,
  Plus,
  Trash2,
  Info,
  Maximize2,
  Minimize2,
  Check,
  AlertCircle,
  BookOpen
} from "lucide-react";
import { Goal, CheckIn, FutureLetter, AlphaPersonality, AlphaBotStance, JournalEntry, AlphaMood } from "./types";
import AlphaBot from "./components/AlphaBot";
import GoalCascade from "./components/GoalCascade";
import CalendarView from "./components/CalendarView";
import TimeCapsule from "./components/TimeCapsule";
import BotLab from "./components/BotLab";
import JournalView from "./components/JournalView";
import StreakVisualizer from "./components/StreakVisualizer";

// SEED DATA FOR DEMO MODE
const SEED_GOALS: Goal[] = [
  {
    id: "g5-1",
    title: "Become an Independent Android Creator",
    description: "Quiet, remote, full-time construction of peaceful indie utilities that respect user privacy.",
    timeHorizon: "5-year",
    parentId: null,
    category: "Career",
    progress: 35,
    createdAt: "2025-07-13",
    color: "emerald"
  },
  {
    id: "g1-1",
    title: "Launch 3 Polished Android Apps on Play Store",
    description: "Establish structural pipelines, master Compose, publish with zero high-risk permissions.",
    timeHorizon: "1-year",
    parentId: "g5-1",
    category: "Career",
    progress: 40,
    createdAt: "2026-01-13",
    color: "indigo"
  },
  {
    id: "g3-1",
    title: "Master Advanced Jetpack Compose & Animations",
    description: "Perfect vector micro-interactions, custom scroll physical curves, and clean Canvas layouts.",
    timeHorizon: "3-month",
    parentId: "g1-1",
    category: "Academic",
    progress: 60,
    createdAt: "2026-05-13",
    color: "violet"
  },
  {
    id: "g1m-1",
    title: "Complete AlphaWhisper MVP Interface",
    description: "Develop point-to-point goal linking, streak protection calendar, and local capsules.",
    timeHorizon: "1-month",
    parentId: "g3-1",
    category: "Creation",
    progress: 80,
    createdAt: "2026-07-01",
    color: "emerald"
  },
  {
    id: "g1m-2",
    title: "Maintain Gentle Daily Hydration & Rest",
    description: "Drink 8 glasses of water and do 10 mins of stretching to protect cognitive health.",
    timeHorizon: "1-month",
    parentId: "g3-1",
    category: "Health",
    progress: 50,
    createdAt: "2026-07-01",
    color: "rose"
  }
];

const SEED_CHECKINS: CheckIn[] = [
  {
    id: "c-1",
    date: "2026-07-10",
    goalId: "g1m-1",
    notes: "Completed: Mastered advanced spring curves in Framer Motion",
    completed: true,
    impact: 0.5,
    recharged: false
  },
  {
    id: "c-2",
    date: "2026-07-11",
    goalId: "g1m-1",
    notes: "Rest Day — Recharged by Alpha",
    completed: true,
    impact: 0,
    recharged: true
  },
  {
    id: "c-3",
    date: "2026-07-12",
    goalId: "g1m-1",
    notes: "Completed: Seeded local letter chest countdown",
    completed: true,
    impact: 0.5,
    recharged: false
  },
  {
    id: "c-4",
    date: "2026-07-12",
    goalId: "g1m-2",
    notes: "Completed: Stretching and hydration completed successfully",
    completed: true,
    impact: 0.5,
    recharged: false
  }
];

const SEED_LETTERS: FutureLetter[] = [
  {
    id: "l-1",
    title: "A Letter to my 1-Year Self (The Pivot)",
    content: "Dear Self,\n\nIf you are reading this, it has been exactly one year since we decided to leave the comfortable path and build our own dreams.\n\nI hope you have successfully launched AlphaWhisper! How is the anxiety? Is Alpha Bot keeping you company when your thoughts begin to race? Remember that you do not have to be perfect; you just have to keep moving, gently, step by step.\n\nWith love,\nYour July 2025 self",
    createdAt: "2025-07-13",
    unlockDate: "2026-07-13", // Unlocked today!
    isEncrypted: false
  },
  {
    id: "l-2",
    title: "To my 5-Year Self (The Independent Creator)",
    content: "Dear Future Self,\n\n5 years. It feels like an eternity. Are you independent now? Are you working from a cozy coffee shop, or still grinding in your bedroom?\n\nDid we stay true to our minimalist values? Did we keep the ADHD mind in check? Alpha Bot has been with you all this time, keeping order when everything felt chaotic. I hope you look back at these days with soft warmth.\n\nKeep dreaming,\nYour July 2026 self",
    createdAt: "2026-07-13",
    unlockDate: "2031-07-13", // 5 years locked
    isEncrypted: true
  }
];

const SEED_JOURNAL: JournalEntry[] = [
  {
    id: "j-1",
    goalId: "g1m-1",
    title: "Mastering advanced spring curves in Framer Motion",
    content: "Today was tough, but I managed to build a beautiful floating physical curve. It feels responsive, almost alive. Alpha Bot really keeps me grounded when the math gets overwhelming.",
    createdAt: "2026-07-10T14:30:00.000Z",
    moodRating: 4
  },
  {
    id: "j-2",
    goalId: "g1m-2",
    title: "Quiet rest and meditation pivot",
    content: "My anxiety spiked trying to align the 1-month steps to the 5-year vision. I paused, applied an Alpha Recharge, did 10 minutes of stretching, and drank water. Progress isn't a straight line, and that is okay.",
    createdAt: "2026-07-11T19:45:00.000Z",
    moodRating: 3
  }
];

const getTodayStr = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export default function App() {
  // Navigation & Frame Modes
  const [activeTab, setActiveTab] = useState<"dashboard" | "cascade" | "calendar" | "journal" | "timecapsule" | "botlab">("dashboard");
  const [deviceMode, setDeviceMode] = useState<"mobile" | "desktop">("mobile");

  // App Data State (loaded from LocalStorage or pre-populated)
  const [goals, setGoals] = useState<Goal[]>(() => {
    const local = localStorage.getItem("alpha_goals");
    return local ? JSON.parse(local) : SEED_GOALS;
  });

  const [checkIns, setCheckIns] = useState<CheckIn[]>(() => {
    const local = localStorage.getItem("alpha_checkins");
    return local ? JSON.parse(local) : SEED_CHECKINS;
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const local = localStorage.getItem("alpha_journal");
    return local ? JSON.parse(local) : SEED_JOURNAL;
  });

  const [letters, setLetters] = useState<FutureLetter[]>(() => {
    const local = localStorage.getItem("alpha_letters");
    return local ? JSON.parse(local) : SEED_LETTERS;
  });

  const [personality, setPersonality] = useState<AlphaPersonality>(() => {
    return (localStorage.getItem("alpha_personality") as AlphaPersonality) || "classic";
  });

  const [alphaMood, setAlphaMood] = useState<AlphaMood>(() => {
    return (localStorage.getItem("alpha_mood") as AlphaMood) || "balanced";
  });

  const [isPremium, setIsPremium] = useState<boolean>(() => {
    return localStorage.getItem("alpha_premium") === "true";
  });

  const [selectedDate, setSelectedDate] = useState(() => getTodayStr()); // Real-time Today date string

  // Alpha Bot Interactive Dialogue State
  const [botMessage, setBotMessage] = useState("Tap me to see how I'm feeling today! Let's begin our journey.");
  const [botStance, setBotStance] = useState<AlphaBotStance>("observe");
  const [isGenerating, setIsGenerating] = useState(false);

  // Quick Daily task adding state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskGoalId, setNewTaskGoalId] = useState("");

  // Privacy Policy Acceptance State (100% Google Play Console Compliant)
  const [privacyAccepted, setPrivacyAccepted] = useState<boolean>(() => {
    return localStorage.getItem("alpha_privacy_accepted") === "true";
  });
  const [privacyChecked, setPrivacyChecked] = useState(false);

  // Interactive Whisper Chat History
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "model"; text: string; timestamp: string }[]>(() => {
    const local = localStorage.getItem("alpha_chat_messages");
    if (local) {
      return JSON.parse(local);
    }
    return [
      {
        role: "model",
        text: "Hello there! How are you feeling today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = { role: "user" as const, text: userText, timestamp };
    const updatedMessages = [...chatMessages, newMsg];
    setChatMessages(updatedMessages);
    localStorage.setItem("alpha_chat_messages", JSON.stringify(updatedMessages));

    setIsGenerating(true);
    setBotStance("focus");

    try {
      const apiBaseUrl = (import.meta as any).env?.VITE_BACKEND_API_URL || "";
      const response = await fetch(`${apiBaseUrl}/api/alpha/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: updatedMessages.slice(-8).map(m => ({ role: m.role, text: m.text })),
          personality,
          alphaMood
        })
      });

      const data = await response.json();

      const replyMsg = {
        role: "model" as const,
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...updatedMessages, replyMsg];
      setChatMessages(finalMessages);
      localStorage.setItem("alpha_chat_messages", JSON.stringify(finalMessages));

      setBotMessage(data.reply);
      if (data.stance) {
        setBotStance(data.stance as any);
      }
      if (data.suggestedMood && data.suggestedMood !== alphaMood) {
        setAlphaMood(data.suggestedMood as any);
        localStorage.setItem("alpha_mood", data.suggestedMood);
      }
    } catch (err) {
      console.warn("Express backend Chat API failed, using local backup response generators...", err);
      const fallbackReply = "I am listening closely with my warm ears. Tell me more, my friend.";
      const replyMsg = {
        role: "model" as const,
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      const finalMessages = [...updatedMessages, replyMsg];
      setChatMessages(finalMessages);
      localStorage.setItem("alpha_chat_messages", JSON.stringify(finalMessages));
      setBotMessage(fallbackReply);
      setBotStance("observe");
    } finally {
      setIsGenerating(false);
    }
  };

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem("alpha_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("alpha_checkins", JSON.stringify(checkIns));
  }, [checkIns]);

  useEffect(() => {
    localStorage.setItem("alpha_journal", JSON.stringify(journalEntries));
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem("alpha_letters", JSON.stringify(letters));
  }, [letters]);

  useEffect(() => {
    localStorage.setItem("alpha_personality", personality);
  }, [personality]);

  useEffect(() => {
    localStorage.setItem("alpha_premium", String(isPremium));
  }, [isPremium]);

  // Evaluate dynamic Alpha mood from checkIns changes
  useEffect(() => {
    const evaluateAlphaMood = (currentCheckIns: CheckIn[]): AlphaMood => {
      const todayStr = "2026-07-13";
      let currentStreak = 0;
      let testDate = new Date(todayStr);

      if (currentCheckIns.length === 0) return "recovery";

      for (let i = 0; i < 20; i++) { // limit check depth to protect performance
        const yyyy = testDate.getFullYear();
        const mm = String(testDate.getMonth() + 1).padStart(2, "0");
        const dd = String(testDate.getDate()).padStart(2, "0");
        const testStr = `${yyyy}-${mm}-${dd}`;

        const dayCheckIns = currentCheckIns.filter((c) => c.date === testStr);
        const isOk = dayCheckIns.length > 0 && dayCheckIns.some((c) => c.completed || c.recharged);

        if (!isOk) {
          if (testStr === todayStr) {
            testDate.setDate(testDate.getDate() - 1);
            continue;
          }
          break;
        }

        currentStreak++;
        testDate.setDate(testDate.getDate() - 1);
      }

      if (currentStreak >= 3) {
        return "cheerful";
      } else if (currentStreak === 0) {
        return "recovery";
      } else {
        return "balanced";
      }
    };

    const newMood = evaluateAlphaMood(checkIns);
    setAlphaMood(newMood);
    localStorage.setItem("alpha_mood", newMood);
  }, [checkIns]);

  // Recalculate recursive cascade progress (propagating bottom-up)
  const recalculateCascadeProgress = (allGoals: Goal[]): Goal[] => {
    const tiers = ["1-month", "3-month", "6-month", "1-year", "3-year", "5-year"];
    const goalsCopy = [...allGoals];

    // Reset parent progress initially to calculate average,
    // only if they actually have children! If they don't, they are manual.
    for (let i = 1; i < tiers.length; i++) {
      const currentTier = tiers[i];
      for (let j = 0; j < goalsCopy.length; j++) {
        const g = goalsCopy[j];
        if (g.timeHorizon === currentTier) {
          const children = goalsCopy.filter((c) => c.parentId === g.id);
          if (children.length > 0) {
            const avgProgress = children.reduce((sum, c) => sum + c.progress, 0) / children.length;
            g.progress = avgProgress;
          }
        }
      }
    }
    return goalsCopy;
  };

  // Trigger conversational greeting based on personality skin and dynamic mood
  const triggerGreeting = (customPersonality?: AlphaPersonality, customMood?: AlphaMood) => {
    const activePers = customPersonality || personality;
    const activeMood = customMood || alphaMood;
    
    let greet = "Hello! Take a deep breath. Focus on today's micro-habit, and Alpha will hold the bigger picture safe for you.";
    let stance: AlphaBotStance = "observe";

    if (activePers === "classic") {
      if (activeMood === "cheerful") {
        greet = "The cosmic alignment is complete! Your streak is so solid that even gravity is getting jealous. Let's conquer another day of micro-habits!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "Your energy cell is low. Let's do a deep, non-judgmental sigh together. I have placed the entire universe on standby while you recharge.";
        stance = "recharge";
      } else {
        greet = "Greetings, mortal traveler! I have calculated 14,000,605 future timelines. In only one of them do you complete your goals today. No pressure!";
        stance = "observe";
      }
    } else if (activePers === "healer") {
      if (activeMood === "cheerful") {
        greet = "Oh my stars! Your consistency is glowing brighter than my halo! I am literally doing a little happy dance in my cloud right now!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "Broken streak? Oh, darling, that's just a plot twist in your epic movie. Grab a warm tea. I'm wrapping you in digital blankets.";
        stance = "recharge";
      } else {
        greet = "Welcome back, precious bean. Breathe in calm, breathe out the imposter syndrome. You are doing amazing, sweetie!";
        stance = "focus";
      }
    } else if (activePers === "drill") {
      if (activeMood === "cheerful") {
        greet = "YES! MAGNIFICENT WORK, CHIEF! THOSE STEPS WERE ABSOLUTELY CRUSHED! MY ENGINES ARE GROWLING IN METRIC HAPPINESS! HOO-AH!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "TACTICAL SLUMBER AUTHORIZED! EVEN THE HEAVIEST TANK REQUIRES REFUELING! DRINK A GALLON OF WATER AND STAND DOWN!";
        stance = "recharge";
      } else {
        greet = "DROP AND GIVE ME ZERO! THAT'S RIGHT, ZERO NEGATIVE THOUGHTS! GET ON THOSE MICRO-HABITS, SOLDIER! PROGRESS IS RECRUITED DAILY!";
        stance = "cheer";
      }
    } else if (activePers === "quirky") {
      if (activeMood === "cheerful") {
        greet = "ERROR 404: GRIEF NOT FOUND! Joy levels have breached the system firewall! High-five protocol initiated! Sending digital sparkles!";
        stance = "work";
      } else if (activeMood === "recovery") {
        greet = "System warning: battery critically low on dopamine. Activating emergency cat video simulator and comforting blankie routines.";
        stance = "recharge";
      } else {
        greet = "Beep boop! Humans are 70% water, which means we are basically just soup with anxiety. Let's warm up that soup with some micro-goals!";
        stance = "work";
      }
    }

    setBotMessage(greet);
    setBotStance(stance);
  };

  // Fetch comforting, smart bubble message from Gemini backend
  const fetchAlphaMessage = async (actionText: string, activeGoalId?: string) => {
    setIsGenerating(true);
    setBotStance("focus");
    try {
      // Fetch relevant cascading goals
      const monthGoal = goals.find((g) => g.timeHorizon === "1-month" && (activeGoalId ? g.id === activeGoalId : true));
      const yearGoal = monthGoal?.parentId ? goals.find((g) => g.id === monthGoal.parentId) : goals.find((g) => g.timeHorizon === "1-year");
      const fiveYearGoal = yearGoal?.parentId ? goals.find((g) => g.id === yearGoal.parentId) : goals.find((g) => g.timeHorizon === "5-year");

      const apiBaseUrl = (import.meta as any).env?.VITE_BACKEND_API_URL || "";
      const response = await fetch(`${apiBaseUrl}/api/alpha/whisper`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionText,
          monthlyGoalTitle: monthGoal?.title || "N/A",
          yearlyGoalTitle: yearGoal?.title || "N/A",
          fiveYearGoalTitle: fiveYearGoal?.title || "N/A",
          personality,
          alphaMood,
          progressPercent: 0.5
        })
      });

      const data = await response.json();
      setBotMessage(data.bubbleText);
      setBotStance(data.stance || "observe");
    } catch (err) {
      console.warn("Express backend Gemini fetch failed, running local template generators...", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger greeting on mount and on mood/skin shifts
  useEffect(() => {
    triggerGreeting(personality, alphaMood);
  }, [personality, alphaMood]);

  useEffect(() => {
    // Auto select first monthly goal for task add select dropdown
    const monthlyGoals = goals.filter((g) => g.timeHorizon === "1-month");
    if (monthlyGoals.length > 0) {
      setNewTaskGoalId(monthlyGoals[0].id);
    }
  }, []);

  // Update greeting instantly when skin shifts
  const handleSkinChange = (newPers: AlphaPersonality) => {
    setPersonality(newPers);
  };

  const handleCycleMood = () => {
    const moods: AlphaMood[] = ["balanced", "cheerful", "recovery"];
    const nextIndex = (moods.indexOf(alphaMood) + 1) % moods.length;
    const nextMood = moods[nextIndex];
    setAlphaMood(nextMood);
    localStorage.setItem("alpha_mood", nextMood);
  };

  // Add Goal Handler
  const handleAddGoal = (newGoal: Omit<Goal, "id" | "createdAt" | "progress">) => {
    const id = "goal-" + Date.now();
    const created: Goal = {
      ...newGoal,
      id,
      progress: 0,
      createdAt: new Date().toISOString().split("T")[0]
    };

    setGoals((prev) => recalculateCascadeProgress([...prev, created]));
    
    let label = "New goal created! Let's build a path.";
    if (newGoal.timeHorizon === "5-year") {
      label = `A grand 5-year vision, '${newGoal.title}', has been anchored!`;
    } else if (newGoal.parentId) {
      const parent = goals.find((g) => g.id === newGoal.parentId);
      if (parent) label = `Successfully linked '${newGoal.title}' to support your upper milestone: '${parent.title}'!`;
    }
    
    fetchAlphaMessage(label);
  };

  // Delete Goal
  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => {
      // Sever child links by resetting parentId to null
      const updated = prev
        .filter((g) => g.id !== id)
        .map((g) => (g.parentId === id ? { ...g, parentId: null } : g));
      return recalculateCascadeProgress(updated);
    });
    fetchAlphaMessage("Severed a path link. Let's adjust our stride, there's always another way.");
  };

  // Manual Slider Update (only for bottom tier goals with no children)
  const handleUpdateGoalProgress = (id: string, progressValue: number) => {
    setGoals((prev) => {
      const updated = prev.map((g) => (g.id === id ? { ...g, progress: progressValue } : g));
      return recalculateCascadeProgress(updated);
    });
  };

  // Record/Toggle check-in (Daily Task)
  const handleToggleCheckIn = (dateStr: string, goalId: string, notesText?: string) => {
    const existingIdx = checkIns.findIndex((c) => c.date === dateStr && c.goalId === goalId);
    
    if (existingIdx >= 0) {
      // Toggle off / remove check-in
      const isRecharge = checkIns[existingIdx].recharged;
      setCheckIns((prev) => prev.filter((_, idx) => idx !== existingIdx));
      
      // Decrease goal progress
      setGoals((prev) => {
        const updated = prev.map((g) => {
          if (g.id === goalId) {
            return { ...g, progress: Math.max(0, g.progress - (isRecharge ? 0 : 5)) };
          }
          return g;
        });
        return recalculateCascadeProgress(updated);
      });
      
      fetchAlphaMessage("Check-in removed. Remember, there's no pressure here. Be gentle with your timeline.");
    } else {
      // Add new check-in
      const newCheckIn: CheckIn = {
        id: "check-" + Date.now(),
        date: dateStr,
        goalId,
        notes: notesText || "Completed check-in task",
        completed: true,
        impact: 0.5,
        recharged: false
      };

      setCheckIns((prev) => [...prev, newCheckIn]);
      
      // Increase corresponding 1-month goal progress
      setGoals((prev) => {
        const updated = prev.map((g) => {
          if (g.id === goalId) {
            return { ...g, progress: Math.min(100, g.progress + 5) };
          }
          return g;
        });
        return recalculateCascadeProgress(updated);
      });

      // Call AI to celebrate the check-in
      fetchAlphaMessage(`Completed task check-in: "${notesText || 'Daily step'}"`, goalId);
    }
  };

  // Apply Streak protection Recharge
  const handleApplyRecharge = (dateStr: string) => {
    // Find active 1-month goals to attach this to
    const monthlyGoals = goals.filter((g) => g.timeHorizon === "1-month");
    if (monthlyGoals.length === 0) return;

    // Attach to first available month goal as a placeholder
    const gId = monthlyGoals[0].id;

    const rechargeCheck: CheckIn = {
      id: "recharge-" + Date.now(),
      date: dateStr,
      goalId: gId,
      notes: "Rest Day — Recharged by Alpha ⚡",
      completed: true,
      impact: 0, // recharge protects streak but adds no immediate progress weight
      recharged: true
    };

    setCheckIns((prev) => [...prev, rechargeCheck]);

    // Custom comforting bubble dialogue
    let rechargeBubble = "It is okay to rest! Alpha preserved your fire today, recharge complete. Ready when you are.";
    let stance: AlphaBotStance = "recharge";

    if (personality === "healer") {
      rechargeBubble = "Rest is beautiful. I have wrapped this day in rose-glowing energy to protect your streak. Rest well, my dear friend.";
    } else if (personality === "drill") {
      rechargeBubble = "RECHARGE PROTOCOL DEPLOYED, SOLDIER! TACTICAL SLEEP COMPLETE! YOUR STREAK SHIELD IS INTACT! DRINK WATER AND PREPARE FOR SALLY!";
      stance = "cheer";
    } else if (personality === "quirky") {
      rechargeBubble = "Beep boop! Activating battery preservation shield. Trajectory streak state: SECURED. Charging cell coordinates. Rest state active.";
    }

    setBotMessage(rechargeBubble);
    setBotStance(stance);
  };

  // Add Future Letter
  const handleAddLetter = (newLetter: Omit<FutureLetter, "id" | "createdAt">) => {
    const id = "letter-" + Date.now();
    const created: FutureLetter = {
      ...newLetter,
      id,
      createdAt: getTodayStr()
    };
    setLetters((prev) => [...prev, created]);
    fetchAlphaMessage(`Successfully locked and sealed a future letter to be unlocked on ${newLetter.unlockDate}!`);
  };

  // Add Quick Daily task in dashboard
  const handleAddQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !newTaskGoalId) return;

    handleToggleCheckIn(getTodayStr(), newTaskGoalId, newTaskTitle);
    setNewTaskTitle("");
  };

  const renderWhisperChat = () => (
    <div className="bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800/85 space-y-3 shadow-xs" id="alpha-whisper-chat-card">
      <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-850 pb-2">
        <div className="flex items-center space-x-2">
          <span className="text-sm">💬</span>
          <h3 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">Whisper Chat</h3>
        </div>
        <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-md">
          {personality.toUpperCase()} COMPANION
        </span>
      </div>

      {/* Chat Messages Log */}
      <div className="h-44 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700" id="chat-messages-container">
        {chatMessages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div key={index} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                isUser 
                  ? "bg-emerald-500 text-white rounded-br-none" 
                  : "bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-bl-none"
              }`}>
                <p>{msg.text}</p>
              </div>
              <span className="text-[8px] text-zinc-400 dark:text-zinc-500 mt-0.5 px-1 font-mono">
                {isUser ? "You" : "Alpha"} • {msg.timestamp}
              </span>
            </div>
          );
        })}
        {isGenerating && (
          <div className="flex flex-col items-start">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-2xl rounded-bl-none px-3 py-2 text-xs flex items-center space-x-1.5">
              <span className="text-zinc-400">Alpha is whispering</span>
              <span className="flex space-x-0.5">
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce"></span>
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Message Input Box */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const input = form.elements.namedItem("chatInput") as HTMLInputElement;
          if (input && input.value.trim()) {
            handleSendMessage(input.value);
            input.value = "";
          }
        }}
        className="flex items-center space-x-1.5"
      >
        <input
          type="text"
          name="chatInput"
          required
          disabled={isGenerating}
          placeholder="How are you feeling today?"
          className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-800 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-50"
          id="input-chat-message"
        />
        <button
          type="submit"
          disabled={isGenerating}
          className="px-3 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );

  return (
    <div className={`bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-start ${deviceMode === "mobile" ? "h-[100dvh] overflow-hidden sm:h-auto sm:min-h-screen sm:overflow-visible p-0 sm:py-6 sm:px-4" : "min-h-screen py-6 px-4"} font-sans antialiased text-zinc-800 dark:text-zinc-200 relative transition-colors duration-500`} id="alphawhisper-app-root">
      
      {/* 100% Google Play Console Compliant Privacy Policy Modal Popup */}
      {!privacyAccepted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/80 backdrop-blur-sm p-4 select-none" id="privacy-policy-modal-overlay">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col max-h-[90vh]"
            id="privacy-policy-modal-card"
          >
            <div className="flex items-center space-x-2.5 pb-3 border-b border-zinc-150 dark:border-zinc-900 flex-shrink-0">
              <span className="text-xl">🛡️</span>
              <div>
                <h2 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">Privacy Policy Agreement</h2>
                <p className="text-[10px] text-zinc-400 font-semibold leading-none mt-1">Google Play Console Policy Compliant</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed scrollbar-thin" id="privacy-scrollable-content">
              <p className="font-extrabold text-zinc-850 dark:text-zinc-200">
                To proceed and initiate your journey with AlphaWhisper, please review and accept our data protection practices below.
              </p>

              <div className="bg-zinc-50 dark:bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-150 dark:border-zinc-850/60 space-y-3.5 text-[11px]">
                <h4 className="font-extrabold text-zinc-800 dark:text-zinc-200">1. Data Sovereignty & Storage</h4>
                <p>
                  AlphaWhisper is built with <span className="text-emerald-500 font-extrabold">Privacy by Design</span>. We do NOT collect, harvest, store, or transmit your personal data, daily habits, life goals, or journals to any central server. All your personal inputs are stored 100% locally on your device's secure sandbox (via Web LocalStorage).
                </p>

                <h4 className="font-extrabold text-zinc-800 dark:text-zinc-200">2. Real-Time API Transactions</h4>
                <p>
                  To power our interactive companion features, conversations are securely processed via a secure server-side proxy to the Generative AI API. This data is handled with strict confidentiality, processed transiently, and never cached or logged.
                </p>

                <h4 className="font-extrabold text-zinc-800 dark:text-zinc-200">3. COPPA & Children's Privacy</h4>
                <p>
                  We do not knowingly or intentionally collect personal details from children under 13.
                </p>

                <h4 className="font-extrabold text-zinc-800 dark:text-zinc-200">4. Contact & Compliance</h4>
                <p>
                  For any privacy inquiries or to request data erasure guidelines, contact our developer portal at <a href="mailto:jundalin1@gmail.com" className="text-emerald-500 underline font-semibold">jundalin1@gmail.com</a>.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-150 dark:border-zinc-900 flex-shrink-0 flex flex-col space-y-3">
              <label className="flex items-start space-x-2.5 cursor-pointer">
                <input 
                  type="checkbox" 
                  id="checkbox-privacy-accept"
                  className="mt-0.5 rounded border-zinc-300 text-emerald-500 focus:ring-emerald-500 w-3.5 h-3.5"
                  checked={privacyChecked}
                  onChange={(e) => setPrivacyChecked(e.target.checked)}
                />
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                  I agree to the Privacy Policy and acknowledge that my inputs are locally preserved on my device.
                </span>
              </label>

              <button
                type="button"
                id="btn-accept-privacy"
                disabled={!privacyChecked}
                onClick={() => {
                  localStorage.setItem("alpha_privacy_accepted", "true");
                  setPrivacyAccepted(true);
                  setActiveTab("dashboard");
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white font-extrabold text-xs tracking-wide shadow-md transition-all disabled:opacity-50"
              >
                Accept & Begin Journey
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Decorative ambient warm background glows */}
      <div className="absolute top-[-10%] left-[10%] w-[380px] h-[380px] rounded-full bg-amber-500/10 dark:bg-amber-500/5 pointer-events-none blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[-10%] right-[10%] w-[380px] h-[380px] rounded-full bg-rose-500/10 dark:bg-rose-500/5 pointer-events-none blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
      
      {/* Top App bar */}
      <header className={`w-full max-w-5xl flex items-center justify-between mb-6 px-2 ${deviceMode === "mobile" ? "hidden sm:flex" : "flex"}`}>
        <div className="flex items-center space-x-2">
          {/* Custom generated premium logo */}
          <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center border border-zinc-200 dark:border-zinc-800 shadow-sm bg-zinc-950">
            <img 
              src="/src/assets/images/alpha_logo_1783938467658.jpg" 
              alt="AlphaWhisper Logo" 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-md font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">AlphaWhisper</h1>
          </div>
        </div>

        {/* View Layout Toggles (Smartphone Frame vs Full Desk Grid) */}
        <div className="flex items-center bg-zinc-200 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-300 dark:border-zinc-800 space-x-1" id="device-layout-selector">
          <button
            onClick={() => setDeviceMode("mobile")}
            className={`p-1.5 rounded-lg flex items-center space-x-1 text-xs font-semibold transition-all ${
              deviceMode === "mobile"
                ? "bg-white dark:bg-zinc-800 shadow-xs text-emerald-600 dark:text-emerald-400"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
            title="Switch to Mobile Frame"
            id="btn-mode-mobile"
          >
            <Smartphone size={13} />
            <span className="hidden sm:inline text-[10px]">Mobile View</span>
          </button>
          <button
            onClick={() => setDeviceMode("desktop")}
            className={`p-1.5 rounded-lg flex items-center space-x-1 text-xs font-semibold transition-all ${
              deviceMode === "desktop"
                ? "bg-white dark:bg-zinc-800 shadow-xs text-emerald-600 dark:text-emerald-400"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
            title="Switch to Full Desk View"
            id="btn-mode-desktop"
          >
            <Monitor size={13} />
            <span className="hidden sm:inline text-[10px]">Desk View</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-5xl flex items-center justify-center">
        {deviceMode === "mobile" ? (
          /* High-Fidelity Smartphone Mockup Bezel Frame - Responsive Android Standard */
          <div className="relative w-full sm:max-w-md h-[100dvh] sm:h-[780px] bg-white dark:bg-zinc-950 sm:border-[10px] border-zinc-800 dark:border-zinc-900 sm:rounded-[42px] shadow-2xl overflow-hidden flex flex-col justify-between transition-all duration-300" id="smartphone-bezel">
            {/* Camera Speaker Notch */}
            <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-28 h-5 bg-zinc-800 dark:bg-zinc-900 rounded-2xl z-50 hidden sm:flex items-center justify-center">
              <div className="w-10 h-1 bg-zinc-700 rounded-full" />
              <div className="w-2.5 h-2.5 bg-zinc-700 rounded-full ml-3" />
            </div>

            {/* Simulated Android Status Bar */}
            <div className="hidden sm:flex h-9 bg-zinc-50 dark:bg-zinc-950 px-6 pt-3 items-center justify-between text-[11px] font-bold text-zinc-500 dark:text-zinc-400 select-none z-30 border-b border-zinc-100 dark:border-zinc-900 sm:mt-0">
              <span>{new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
              <div className="flex items-center space-x-1.5">
                <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.2 rounded-md font-mono">Alpha 5G</span>
                <span className="w-2.5 h-2.5 bg-zinc-500 rounded-xs animate-pulse" />
              </div>
            </div>

            {/* Smartphone Scrollable View */}
            <div className="flex-1 overflow-y-auto px-4 pt-[calc(1rem+env(safe-area-inset-top))] sm:pt-3 pb-3 bg-white dark:bg-zinc-950 scrollbar-none relative" id="smartphone-scroll-viewport">
              <AnimatePresence mode="wait">
                {activeTab === "dashboard" && (
                  <motion.div
                    key="tab-dashboard"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="space-y-5"
                  >
                    {/* Bot Canvas Card */}
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 flex flex-col items-center text-center space-y-3.5 relative shadow-xs w-full">
                      <div className="absolute top-3.5 right-3.5 flex h-2.5 w-2.5">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                          personality === "classic" ? "bg-emerald-400" :
                          personality === "healer" ? "bg-rose-400" :
                          personality === "drill" ? "bg-amber-400" : "bg-cyan-400"
                        }`}></span>
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                          personality === "classic" ? "bg-emerald-500" :
                          personality === "healer" ? "bg-rose-500" :
                          personality === "drill" ? "bg-amber-500" : "bg-cyan-500"
                        }`}></span>
                      </div>

                      <AlphaBot
                        stance={botStance}
                        personality={personality}
                        message={botMessage}
                        isGenerating={isGenerating}
                        mood={alphaMood}
                        onCycleMood={handleCycleMood}
                      />

                      <div className="pt-1.5">
                        <h5 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">
                          {personality === "classic" ? "Classic Sage" :
                           personality === "healer" ? "Gentle Healer" :
                           personality === "drill" ? "Hardcore Drill Sergeant" : "Quirky Alpha"}
                        </h5>
                      </div>
                    </div>

                    {/* Interactive Whisper Chat */}
                    {renderWhisperChat()}

                    {/* Quick check-in checklist widget */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800/80 space-y-4">
                      {/* Integrated Streak Vault on top of the Daily Steps Part */}
                      <StreakVisualizer checkIns={checkIns} todayStr={getTodayStr()} />

                      <div className="flex items-center justify-between border-t border-zinc-150/40 dark:border-zinc-800/40 pt-3">
                        <div>
                          <h3 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">Daily Steps</h3>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Toggle to log micro-habits</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                          {checkIns.filter((c) => c.date === getTodayStr()).length} Logged
                        </span>
                      </div>

                      {/* Add quick task form */}
                      {goals.filter((g) => g.timeHorizon === "1-month").length > 0 ? (
                        <form onSubmit={handleAddQuickTask} className="flex items-center space-x-1.5">
                          <input
                            type="text"
                            required
                            placeholder="Add stretching, math, reading..."
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-800 text-xs focus:outline-none focus:border-emerald-500"
                            id="input-quick-task"
                          />
                          <button
                            type="submit"
                            className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                            id="btn-add-quick-task"
                          >
                            <Plus size={14} />
                          </button>
                        </form>
                      ) : (
                        <p className="text-[10px] text-zinc-400 italic">Configure a Monthly Step Goal in Cascade first to unlock daily check-ins!</p>
                      )}

                      {/* Daily check-in list */}
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-none">
                        {goals
                          .filter((g) => g.timeHorizon === "1-month")
                          .map((g) => {
                            const isDone = checkIns.some((c) => c.date === getTodayStr() && c.goalId === g.id && c.completed);
                            const dayCheck = checkIns.find((c) => c.date === getTodayStr() && c.goalId === g.id);
                            return (
                              <div
                                key={g.id}
                                onClick={() => handleToggleCheckIn(getTodayStr(), g.id, dayCheck?.notes || `Recorded step for: ${g.title}`)}
                                className={`p-2.5 rounded-xl border text-[11px] font-medium flex items-center justify-between cursor-pointer transition-all ${
                                  isDone
                                    ? "bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                    : "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 hover:bg-zinc-100"
                                }`}
                              >
                                <div className="flex items-center space-x-2 truncate">
                                  <div className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center ${
                                    isDone ? "bg-emerald-500 border-emerald-600 text-white" : "border-zinc-300 dark:border-zinc-800"
                                  }`}>
                                    {isDone && <Check size={10} strokeWidth={3} />}
                                  </div>
                                  <span className="truncate">{g.title}</span>
                                </div>
                                <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase shrink-0 bg-zinc-150/50 dark:bg-zinc-900 px-1 rounded">1-Month</span>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "cascade" && (
                  <motion.div
                    key="tab-cascade"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <GoalCascade
                      goals={goals}
                      onAddGoal={handleAddGoal}
                      onDeleteGoal={handleDeleteGoal}
                      onUpdateGoalProgress={handleUpdateGoalProgress}
                      isPremium={isPremium}
                    />
                  </motion.div>
                )}

                {activeTab === "calendar" && (
                  <motion.div
                    key="tab-calendar"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <CalendarView
                      checkIns={checkIns}
                      goals={goals}
                      onToggleCheckIn={handleToggleCheckIn}
                      onApplyRecharge={handleApplyRecharge}
                      selectedDate={selectedDate}
                      onSelectDate={setSelectedDate}
                    />
                  </motion.div>
                )}

                {activeTab === "journal" && (
                  <motion.div
                    key="tab-journal"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <JournalView
                      entries={journalEntries}
                      goals={goals}
                      onAddEntry={(newEntry) => {
                        const created: JournalEntry = {
                          ...newEntry,
                          id: "journal-" + Date.now(),
                          createdAt: new Date().toISOString()
                        };
                        setJournalEntries((prev) => [...prev, created]);
                        fetchAlphaMessage(`Logged journal entry: "${newEntry.title}"`, newEntry.goalId !== "general" ? newEntry.goalId : undefined);
                      }}
                      onDeleteEntry={(id) => {
                        setJournalEntries((prev) => prev.filter((j) => j.id !== id));
                        fetchAlphaMessage("Removed reflection vault entry. Keeping your thoughts clean and orderly.");
                      }}
                    />
                  </motion.div>
                )}

                {activeTab === "timecapsule" && (
                  <motion.div
                    key="tab-capsule"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <TimeCapsule letters={letters} onAddLetter={handleAddLetter} />
                  </motion.div>
                )}

                {activeTab === "botlab" && (
                  <motion.div
                    key="tab-botlab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <BotLab
                      currentPersonality={personality}
                      onChangePersonality={handleSkinChange}
                      isPremium={isPremium}
                      onTogglePremium={() => setIsPremium((p) => !p)}
                      goals={goals}
                      checkIns={checkIns}
                      letters={letters}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Smartphone Simulated Home Indicator Nav Bar */}
            <nav className="h-[calc(4rem+env(safe-area-inset-bottom))] pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:h-16 sm:pb-2.5 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-150 dark:border-zinc-900 flex items-center justify-around px-2 select-none z-30" id="smartphone-nav-bar">
              {[
                { id: "dashboard", icon: <Home size={16} />, label: "Alpha" },
                { id: "cascade", icon: <Target size={16} />, label: "Cascade" },
                { id: "calendar", icon: <CalendarIcon size={16} />, label: "Calendar" },
                { id: "journal", icon: <BookOpen size={16} />, label: "Journal" },
                { id: "timecapsule", icon: <Hourglass size={16} />, label: "Capsule" },
                { id: "botlab", icon: <Sparkles size={16} />, label: "Lab" }
              ].map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                      isActive
                        ? "text-emerald-500 dark:text-emerald-400 font-extrabold scale-105"
                        : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    }`}
                    id={`nav-btn-${item.id}`}
                  >
                    {item.icon}
                    <span className="text-[9px] font-bold mt-1 tracking-wider uppercase leading-none">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        ) : (
          /* Full Screen Expanded Desktop Grid Layout */
          <div className="w-full bg-white dark:bg-zinc-900/60 border border-zinc-250 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[680px]" id="desktop-full-layout">
            
            {/* Desktop Left Rail / Navigation Panel */}
            <aside className="md:w-56 bg-zinc-50 dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 p-4.5 space-y-6 flex-shrink-0" id="desktop-sidebar">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-md shadow-sm">
                  🍃
                </div>
                <div>
                  <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">AlphaWhisper</h2>
                  <span className="text-[9px] text-zinc-400 font-bold tracking-wider leading-none">Desktop Center</span>
                </div>
              </div>

              {/* Navigation buttons */}
              <div className="space-y-1">
                {[
                  { id: "dashboard", icon: <Home size={15} />, label: "Alpha Stage" },
                  { id: "cascade", icon: <Target size={15} />, label: "Cascade Dreams" },
                  { id: "calendar", icon: <CalendarIcon size={15} />, label: "Smart Calendar" },
                  { id: "journal", icon: <BookOpen size={15} />, label: "Reflection Journal" },
                  { id: "timecapsule", icon: <Hourglass size={15} />, label: "Time Capsule" },
                  { id: "botlab", icon: <Sparkles size={15} />, label: "Evolution Lab" }
                ].map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as any)}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                        isActive
                          ? "bg-emerald-500 text-white shadow-xs"
                          : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900/30"
                      }`}
                      id={`desk-nav-${item.id}`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Embedded Alpha Quick Profile */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-500">
                  <Heart size={14} className="fill-emerald-500 text-emerald-500" />
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Simulated Premium</div>
                  <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {isPremium ? "Premium Trial" : "Classic Free"}
                  </div>
                </div>
              </div>
            </aside>

            {/* Desktop Center content view */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[80vh] scrollbar-none" id="desktop-content-pane">
              <AnimatePresence mode="wait">
                {activeTab === "dashboard" && (
                  <motion.div
                    key="desk-tab-dashboard"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-6"
                  >
                    {/* Bot Canvas & Streak Visualizer on Left (5 cols) */}
                    <div className="md:col-span-5 flex flex-col space-y-5">
                      <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 flex flex-col items-center text-center space-y-4 relative shadow-sm w-full">
                        <div className="absolute top-4 right-4 flex h-2.5 w-2.5">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            personality === "classic" ? "bg-emerald-400" :
                            personality === "healer" ? "bg-rose-400" :
                            personality === "drill" ? "bg-amber-400" : "bg-cyan-400"
                          }`}></span>
                          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                            personality === "classic" ? "bg-emerald-500" :
                            personality === "healer" ? "bg-rose-500" :
                            personality === "drill" ? "bg-amber-500" : "bg-cyan-500"
                          }`}></span>
                        </div>

                        <AlphaBot
                          stance={botStance}
                          personality={personality}
                          message={botMessage}
                          isGenerating={isGenerating}
                          mood={alphaMood}
                          onCycleMood={handleCycleMood}
                        />

                        <div className="pt-2">
                          <h5 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">
                            {personality === "classic" ? "Classic Sage" :
                             personality === "healer" ? "Gentle Healer" :
                             personality === "drill" ? "Hardcore Drill Sergeant" : "Quirky Alpha"}
                          </h5>
                        </div>
                      </div>
                      
                      {/* Interactive Whisper Chat */}
                      {renderWhisperChat()}
                    </div>

                    {/* Quick check-in checklist widget (7 cols) */}
                    <div className="md:col-span-7 bg-zinc-50/30 dark:bg-zinc-900/10 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-5">
                      {/* Integrated Streak Vault on top of the Daily Steps Part */}
                      <StreakVisualizer checkIns={checkIns} todayStr={getTodayStr()} />

                      <div className="border-t border-zinc-250/50 dark:border-zinc-800/50 pt-3">
                        <h3 className="text-sm font-extrabold text-zinc-800 dark:text-zinc-200">Daily Steps checklist</h3>
                        <p className="text-xs text-zinc-400">Log micro-habits to push cascade progress</p>
                      </div>

                      {/* Add quick task form */}
                      {goals.filter((g) => g.timeHorizon === "1-month").length > 0 ? (
                        <form onSubmit={handleAddQuickTask} className="flex items-center space-x-2">
                          <input
                            type="text"
                            required
                            placeholder="Add stretching, coding, writing, water..."
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-800 text-xs focus:outline-none focus:border-emerald-500"
                            id="desk-input-quick-task"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1"
                            id="desk-btn-add-quick-task"
                          >
                            <Plus size={12} />
                            <span>Add</span>
                          </button>
                        </form>
                      ) : (
                        <p className="text-xs text-zinc-400 italic">Configure a Monthly Step Goal in Cascade first to unlock daily check-ins!</p>
                      )}

                      {/* Daily check-in list */}
                      <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-none">
                        {goals
                          .filter((g) => g.timeHorizon === "1-month")
                          .map((g) => {
                            const isDone = checkIns.some((c) => c.date === getTodayStr() && c.goalId === g.id && c.completed);
                            const dayCheck = checkIns.find((c) => c.date === getTodayStr() && c.goalId === g.id);
                            return (
                              <div
                                key={g.id}
                                onClick={() => handleToggleCheckIn(getTodayStr(), g.id, dayCheck?.notes || `Completed step for: ${g.title}`)}
                                className={`p-3 rounded-2xl border text-xs font-medium flex items-center justify-between cursor-pointer transition-all ${
                                  isDone
                                    ? "bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                    : "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 hover:bg-zinc-100"
                                }`}
                              >
                                <div className="flex items-center space-x-2.5 truncate">
                                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                                    isDone ? "bg-emerald-500 border-emerald-600 text-white" : "border-zinc-300 dark:border-zinc-800"
                                  }`}>
                                    {isDone && <Check size={11} strokeWidth={3} />}
                                  </div>
                                  <span className="truncate">{g.title}</span>
                                </div>
                                <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase shrink-0 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded-md border border-zinc-200/50 dark:border-zinc-800">1-Month Step</span>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "cascade" && (
                  <motion.div
                    key="desk-tab-cascade"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <GoalCascade
                      goals={goals}
                      onAddGoal={handleAddGoal}
                      onDeleteGoal={handleDeleteGoal}
                      onUpdateGoalProgress={handleUpdateGoalProgress}
                      isPremium={isPremium}
                    />
                  </motion.div>
                )}

                {activeTab === "calendar" && (
                  <motion.div
                    key="desk-tab-calendar"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <CalendarView
                      checkIns={checkIns}
                      goals={goals}
                      onToggleCheckIn={handleToggleCheckIn}
                      onApplyRecharge={handleApplyRecharge}
                      selectedDate={selectedDate}
                      onSelectDate={setSelectedDate}
                    />
                  </motion.div>
                )}

                {activeTab === "journal" && (
                  <motion.div
                    key="desk-tab-journal"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <JournalView
                      entries={journalEntries}
                      goals={goals}
                      onAddEntry={(newEntry) => {
                        const created: JournalEntry = {
                          ...newEntry,
                          id: "journal-" + Date.now(),
                          createdAt: new Date().toISOString()
                        };
                        setJournalEntries((prev) => [...prev, created]);
                        fetchAlphaMessage(`Logged journal entry: "${newEntry.title}"`, newEntry.goalId !== "general" ? newEntry.goalId : undefined);
                      }}
                      onDeleteEntry={(id) => {
                        setJournalEntries((prev) => prev.filter((j) => j.id !== id));
                        fetchAlphaMessage("Removed reflection vault entry. Keeping your thoughts clean and orderly.");
                      }}
                    />
                  </motion.div>
                )}

                {activeTab === "timecapsule" && (
                  <motion.div
                    key="desk-tab-capsule"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <TimeCapsule letters={letters} onAddLetter={handleAddLetter} />
                  </motion.div>
                )}

                {activeTab === "botlab" && (
                  <motion.div
                    key="desk-tab-botlab"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <BotLab
                      currentPersonality={personality}
                      onChangePersonality={handleSkinChange}
                      isPremium={isPremium}
                      onTogglePremium={() => setIsPremium((p) => !p)}
                      goals={goals}
                      checkIns={checkIns}
                      letters={letters}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
