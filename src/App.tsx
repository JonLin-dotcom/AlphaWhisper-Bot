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

  const [selectedDate, setSelectedDate] = useState("2026-07-13"); // July 13, 2026 Today

  // Alpha Bot Interactive Dialogue State
  const [botMessage, setBotMessage] = useState("");
  const [botStance, setBotStance] = useState<AlphaBotStance>("observe");
  const [isGenerating, setIsGenerating] = useState(false);

  // Quick Daily task adding state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskGoalId, setNewTaskGoalId] = useState("");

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
        greet = "Alpha is beaming with joy today! You've maintained a beautiful stride. Let's make today another mindful, progress-filled chapter!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "It is okay if your stride slowed down. Take a deep, gentle breath. Alpha is here to protect your space while you rest.";
        stance = "recharge";
      } else {
        greet = "Hello! Take a deep breath. Focus on today's micro-habit, and Alpha will hold the bigger picture safe for you.";
        stance = "observe";
      }
    } else if (activePers === "healer") {
      if (activeMood === "cheerful") {
        greet = "A warm, bright light surrounds us today! You are moving with so much grace, my friend. I'm so proud of your consistency!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "I feel a soft, quiet energy. Please do not blame yourself for broken streaks. Healing occurs in the resting spaces. Take your time.";
        stance = "recharge";
      } else {
        greet = "Welcome back, beautiful soul. Breathe slowly. Remember, progress is not a straight line, but you are doing wonderfully just by being here.";
        stance = "focus";
      }
    } else if (activePers === "drill") {
      if (activeMood === "cheerful") {
        greet = "ATTENTION! RECENT PERFORMANCE METRICS ARE RED HOT! OUTSTANDING EXECUTION CONSTANTLY OBSERVED! KEEP CONQUERING YOUR STRATEGIC TARGETS!";
        stance = "cheer";
      } else if (activeMood === "recovery") {
        greet = "STAND DOWN, SOLDIER! THE STRATEGIC RESERVE REQUIRES MAINTENANCE! NO SHAME IN RECOUPING ENERGY. REST UP AND PREPARE FOR SALLY!";
        stance = "recharge";
      } else {
        greet = "A-TEN-HUT, SOLDIER! WELCOME BACK TO HEADQUARTERS! TODAY WE ADVANCE THE STRATEGIC FRONTIER! ARE YOU READY TO CRUSH YOUR METRICS?";
        stance = "cheer";
      }
    } else if (activePers === "quirky") {
      if (activeMood === "cheerful") {
        greet = "Beep boop! Optimization level: 100%. Joy processors operating at peak capacity! Your streak parameters are highly aesthetic!";
        stance = "work";
      } else if (activeMood === "recovery") {
        greet = "Beep... boop... Activating low-power battery preservation. Calibrating supportive sanctuary shielding. Take your time to reboot.";
        stance = "recharge";
      } else {
        greet = "Beep boop! Active trajectory parameters optimized. Initializing sector check-in protocols. Alpha Bot is fully calibrated!";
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
      createdAt: "2026-07-13"
    };
    setLetters((prev) => [...prev, created]);
    fetchAlphaMessage(`Successfully locked and sealed a future letter to be unlocked on ${newLetter.unlockDate}!`);
  };

  // Add Quick Daily task in dashboard
  const handleAddQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !newTaskGoalId) return;

    handleToggleCheckIn("2026-07-13", newTaskGoalId, newTaskTitle);
    setNewTaskTitle("");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-start py-6 px-4 font-sans antialiased text-zinc-800 dark:text-zinc-200 relative overflow-hidden transition-colors duration-500" id="alphawhisper-app-root">
      
      {/* Decorative ambient warm background glows */}
      <div className="absolute top-[-10%] left-[10%] w-[380px] h-[380px] rounded-full bg-amber-500/10 dark:bg-amber-500/5 pointer-events-none blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[-10%] right-[10%] w-[380px] h-[380px] rounded-full bg-rose-500/10 dark:bg-rose-500/5 pointer-events-none blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
      
      {/* Top App bar */}
      <header className="w-full max-w-5xl flex items-center justify-between mb-6 px-2">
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
          /* High-Fidelity Smartphone Mockup Bezel Frame */
          <div className="relative w-[375px] h-[780px] bg-white dark:bg-zinc-950 border-[10px] border-zinc-800 dark:border-zinc-900 rounded-[42px] shadow-2xl overflow-hidden flex flex-col justify-between" id="smartphone-bezel">
            {/* Camera Speaker Notch */}
            <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-28 h-5 bg-zinc-800 dark:bg-zinc-900 rounded-2xl z-50 flex items-center justify-center">
              <div className="w-10 h-1 bg-zinc-700 rounded-full" />
              <div className="w-2.5 h-2.5 bg-zinc-700 rounded-full ml-3" />
            </div>

            {/* Simulated Android Status Bar */}
            <div className="h-9 bg-zinc-50 dark:bg-zinc-950 px-6 pt-3 flex items-center justify-between text-[11px] font-bold text-zinc-500 dark:text-zinc-400 select-none z-30 border-b border-zinc-100 dark:border-zinc-900">
              <span>July 13, 02:23</span>
              <div className="flex items-center space-x-1.5">
                <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.2 rounded-md font-mono">Alpha 5G</span>
                <span className="w-2.5 h-2.5 bg-zinc-500 rounded-xs animate-pulse" />
              </div>
            </div>

            {/* Smartphone Scrollable View */}
            <div className="flex-1 overflow-y-auto px-4 py-3 bg-white dark:bg-zinc-950 scrollbar-none relative" id="smartphone-scroll-viewport">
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
                    <AlphaBot
                      stance={botStance}
                      personality={personality}
                      message={botMessage}
                      isGenerating={isGenerating}
                      mood={alphaMood}
                      onCycleMood={handleCycleMood}
                    />

                    {/* Streak Visualizer */}
                    <StreakVisualizer checkIns={checkIns} />

                    {/* Quick check-in checklist widget */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800/80 space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">Daily Steps</h3>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Toggle to log micro-habits</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                          {checkIns.filter((c) => c.date === "2026-07-13").length} Logged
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
                            const isDone = checkIns.some((c) => c.date === "2026-07-13" && c.goalId === g.id && c.completed);
                            const dayCheck = checkIns.find((c) => c.date === "2026-07-13" && c.goalId === g.id);
                            return (
                              <div
                                key={g.id}
                                onClick={() => handleToggleCheckIn("2026-07-13", g.id, dayCheck?.notes || `Recorded step for: ${g.title}`)}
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
            <nav className="h-16 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-150 dark:border-zinc-900 flex items-center justify-around px-2 pb-2.5 select-none z-30" id="smartphone-nav-bar">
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
                      <div className="bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-4 flex items-center justify-center">
                        <AlphaBot
                          stance={botStance}
                          personality={personality}
                          message={botMessage}
                          isGenerating={isGenerating}
                          mood={alphaMood}
                          onCycleMood={handleCycleMood}
                        />
                      </div>
                      <StreakVisualizer checkIns={checkIns} />
                    </div>

                    {/* Quick check-in checklist widget (7 cols) */}
                    <div className="md:col-span-7 bg-zinc-50/30 dark:bg-zinc-900/10 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                      <div>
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
                            const isDone = checkIns.some((c) => c.date === "2026-07-13" && c.goalId === g.id && c.completed);
                            const dayCheck = checkIns.find((c) => c.date === "2026-07-13" && c.goalId === g.id);
                            return (
                              <div
                                key={g.id}
                                onClick={() => handleToggleCheckIn("2026-07-13", g.id, dayCheck?.notes || `Completed step for: ${g.title}`)}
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
