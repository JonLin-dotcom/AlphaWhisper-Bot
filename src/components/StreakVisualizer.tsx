/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { CheckIn } from "../types";
import { motion } from "motion/react";
import { Zap, Trophy, Flame } from "lucide-react";

interface StreakVisualizerProps {
  checkIns: CheckIn[];
  todayStr?: string;
}

export default function StreakVisualizer({ checkIns, todayStr = "2026-07-13" }: StreakVisualizerProps) {
  // Calculate streaks dynamically and safely
  const { currentStreak, bestStreak } = useMemo(() => {
    if (!checkIns || checkIns.length === 0) {
      return { currentStreak: 0, bestStreak: 0 };
    }

    // Get all unique dates with a completed or recharged check-in
    const activeDates = new Set(
      checkIns
        .filter((c) => c.completed || c.recharged)
        .map((c) => c.date)
    );

    if (activeDates.size === 0) {
      return { currentStreak: 0, bestStreak: 0 };
    }

    // Sort unique active dates in ascending order to find consecutive segments
    const sortedDates = Array.from(activeDates).sort();

    let calculatedBest = 0;
    let tempStreak = 0;
    let prevDate: Date | null = null;

    for (const dateStr of sortedDates) {
      const currentDate = new Date(dateStr);
      if (!prevDate) {
        tempStreak = 1;
      } else {
        // Calculate difference in calendar days
        const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak++;
        } else if (diffDays > 1) {
          if (tempStreak > calculatedBest) {
            calculatedBest = tempStreak;
          }
          tempStreak = 1;
        }
      }
      prevDate = currentDate;
    }
    if (tempStreak > calculatedBest) {
      calculatedBest = tempStreak;
    }

    // Find the current streak (starting from today or yesterday going backwards)
    let current = 0;
    let testDate = new Date(todayStr);
    while (true) {
      const yyyy = testDate.getFullYear();
      const mm = String(testDate.getMonth() + 1).padStart(2, "0");
      const dd = String(testDate.getDate()).padStart(2, "0");
      const testStr = `${yyyy}-${mm}-${dd}`;

      if (activeDates.has(testStr)) {
        current++;
      } else {
        // Allow checking yesterday on first iteration if no check-in today yet
        if (testStr === todayStr) {
          testDate.setDate(testDate.getDate() - 1);
          continue;
        }
        break;
      }
      testDate.setDate(testDate.getDate() - 1);
    }

    // Ensure best is at least current
    if (current > calculatedBest) {
      calculatedBest = current;
    }

    return { currentStreak: current, bestStreak: calculatedBest };
  }, [checkIns, todayStr]);

  // Determine milestone/target (minimum 7, or higher based on current streak)
  const target = useMemo(() => {
    if (currentStreak < 7) return 7;
    if (currentStreak < 14) return 14;
    if (currentStreak < 30) return 30;
    if (currentStreak < 100) return 100;
    return Math.ceil(currentStreak / 50) * 50;
  }, [currentStreak]);

  const percentage = Math.min((currentStreak / target) * 100, 100);

  // SVG arc configurations for a 240-degree gauge (from -120deg to 120deg)
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  // Arc length is 240/360 * circumference
  const arcLength = (240 / 360) * circumference;
  const strokeDashoffset = arcLength - (percentage / 100) * arcLength;

  // Determine warm glow gradient colors based on streak length
  const glowColors = useMemo(() => {
    if (currentStreak === 0) {
      return {
        gradientStart: "#71717a", // zinc-500
        gradientEnd: "#a1a1aa", // zinc-400
        glowClass: "shadow-zinc-500/10 dark:shadow-zinc-500/5",
        textColor: "text-zinc-500",
        badgeBg: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200/50"
      };
    }
    if (currentStreak < 3) {
      return {
        gradientStart: "#f59e0b", // amber-500 (soft gold)
        gradientEnd: "#f97316", // orange-500
        glowClass: "shadow-amber-500/20 dark:shadow-amber-500/10",
        textColor: "text-amber-500",
        badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
      };
    }
    if (currentStreak < 7) {
      return {
        gradientStart: "#f97316", // orange-500 (warmer fire)
        gradientEnd: "#ef4444", // red-500
        glowClass: "shadow-orange-500/30 dark:shadow-orange-500/15",
        textColor: "text-orange-500",
        badgeBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20"
      };
    }
    // High streak: glowing rose and amber gold
    return {
      gradientStart: "#ec4899", // pink-500
      gradientEnd: "#e11d48", // rose-600 (magical super warm glow)
      glowClass: "shadow-rose-500/40 dark:shadow-rose-500/20",
      textColor: "text-rose-500",
      badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
    };
  }, [currentStreak]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden bg-white dark:bg-zinc-900/40 border border-zinc-150 dark:border-zinc-850 rounded-2xl p-4.5 flex flex-col items-center justify-center shadow-xs transition-shadow duration-500 ${glowColors.glowClass}`}
      id="streak-visualizer-card"
    >
      {/* Dynamic light subtle ambient behind the ring */}
      <div 
        className="absolute w-24 h-24 rounded-full filter blur-xl opacity-10 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${glowColors.gradientStart} 0%, ${glowColors.gradientEnd} 100%)`,
          top: "40%",
          left: "50%",
          transform: "translate(-50%, -50%)"
        }}
      />

      {/* Card Header */}
      <div className="w-full flex items-center justify-between mb-3 select-none">
        <div className="flex items-center space-x-1.5">
          <Flame size={14} className={glowColors.textColor} />
          <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-400 dark:text-zinc-500 font-mono">Streak Vault</span>
        </div>
        <div className={`px-2 py-0.5 rounded border text-[9px] font-bold tracking-wider uppercase flex items-center gap-1 ${glowColors.badgeBg}`}>
          <Zap size={9} className="animate-pulse shrink-0" />
          <span>Goal Trajectory</span>
        </div>
      </div>

      {/* Visual Progress Arc */}
      <div className="relative w-36 h-28 flex items-center justify-center">
        <svg 
          className="w-full h-full transform -rotate-210" 
          viewBox="0 0 120 120"
          id="streak-arc-svg"
        >
          <defs>
            {/* Linear gradient for the active stroke */}
            <linearGradient id="streakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={glowColors.gradientStart} />
              <stop offset="100%" stopColor={glowColors.gradientEnd} />
            </linearGradient>
            
            {/* Soft filter glow for high streaks */}
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background track arc */}
          <path
            d="M 20,60 A 40,40 0 1,1 100,60"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-100 dark:text-zinc-800/60"
            strokeLinecap="round"
          />

          {/* Active progress arc */}
          {currentStreak > 0 && (
            <motion.path
              d="M 20,60 A 40,40 0 1,1 100,60"
              fill="none"
              stroke="url(#streakGradient)"
              strokeWidth={strokeWidth}
              strokeDasharray={arcLength}
              initial={{ strokeDashoffset: arcLength }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              strokeLinecap="round"
              filter={currentStreak >= 3 ? "url(#arcGlow)" : undefined}
            />
          )}
        </svg>

        {/* Center Text Container */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-2 text-center select-none">
          <motion.div 
            key={currentStreak}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center justify-center"
          >
            <span className="text-3xl font-extrabold tracking-tight text-zinc-850 dark:text-zinc-100 font-sans leading-none">
              {currentStreak}
            </span>
            <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mt-0.5">
              {currentStreak === 1 ? "Day" : "Days"} Active
            </span>
          </motion.div>
        </div>
      </div>

      {/* Target & Best Streak Info Footer */}
      <div className="w-full grid grid-cols-2 gap-2.5 pt-1.5 border-t border-zinc-150/50 dark:border-zinc-800/50">
        <div className="flex flex-col items-center justify-center text-center p-1.5 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/20">
          <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-mono">Best Streak</span>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <Trophy size={11} className="text-amber-500" />
            <span className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-200">{bestStreak} {bestStreak === 1 ? "Day" : "Days"}</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center text-center p-1.5 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/20">
          <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-mono">Next Goal</span>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <Flame size={11} className={glowColors.textColor} />
            <span className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-200">{currentStreak}/{target} d</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
