/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { AlphaBotStance, AlphaPersonality } from "../types";

interface AlphaBotProps {
  stance: AlphaBotStance;
  personality: AlphaPersonality;
  message?: string;
  isGenerating?: boolean;
  mood?: "cheerful" | "balanced" | "recovery";
  onCycleMood?: () => void;
  hideBubble?: boolean;
  size?: "sm" | "md";
}

export default function AlphaBot({
  stance,
  personality,
  message,
  isGenerating = false,
  mood = "balanced",
  onCycleMood,
  hideBubble = false,
  size = "md"
}: AlphaBotProps) {
  // Color presets based on personality skin
  const colors = {
    classic: {
      primary: "fill-emerald-400 stroke-emerald-600",
      secondary: "fill-emerald-100 stroke-emerald-600",
      accent: "fill-amber-300",
      bgGradient: "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/20 dark:to-emerald-900/10",
      border: "border-emerald-200 dark:border-emerald-800/50",
      bubbleBg: "bg-white dark:bg-zinc-900 border-emerald-100 dark:border-emerald-800/60",
      text: "text-zinc-700 dark:text-zinc-300"
    },
    healer: {
      primary: "fill-rose-300 stroke-rose-500",
      secondary: "fill-rose-50 dark:fill-rose-950/50 stroke-rose-500",
      accent: "fill-amber-200",
      bgGradient: "from-rose-50 to-rose-100/40 dark:from-rose-950/20 dark:to-rose-900/10",
      border: "border-rose-200 dark:border-rose-900/30",
      bubbleBg: "bg-white dark:bg-zinc-900 border-rose-100 dark:border-rose-900/40",
      text: "text-zinc-700 dark:text-zinc-300"
    },
    drill: {
      primary: "fill-amber-500 stroke-zinc-700",
      secondary: "fill-zinc-300 stroke-zinc-600",
      accent: "fill-yellow-400",
      bgGradient: "from-amber-50/70 to-amber-100/30 dark:from-zinc-800/20 dark:to-zinc-900/10",
      border: "border-amber-200 dark:border-zinc-700/50",
      bubbleBg: "bg-zinc-900 dark:bg-zinc-950 border-amber-500/30",
      text: "text-zinc-100 dark:text-zinc-100"
    },
    quirky: {
      primary: "fill-cyan-400 stroke-cyan-600",
      secondary: "fill-cyan-50 dark:fill-cyan-950/40 stroke-cyan-600",
      accent: "fill-fuchsia-400",
      bgGradient: "from-cyan-50 to-cyan-100/40 dark:from-cyan-950/20 dark:to-cyan-900/10",
      border: "border-cyan-200 dark:border-cyan-900/40",
      bubbleBg: "bg-white dark:bg-zinc-900 border-cyan-100 dark:border-cyan-900/40",
      text: "text-zinc-700 dark:text-zinc-300"
    }
  }[personality];

  // Vibe overrides based on Mood to support different colors and expressions
  const moodOverrides = {
    balanced: {},
    cheerful: {
      bgGradient: "from-amber-500/15 via-rose-500/5 to-amber-500/25 dark:from-amber-500/5 dark:via-rose-500/5 dark:to-amber-500/10",
      border: "border-amber-400/40 dark:border-amber-600/30",
      bubbleBg: "bg-amber-50/75 dark:bg-zinc-900 border-amber-200/50 dark:border-amber-800/40",
    },
    recovery: {
      bgGradient: "from-indigo-500/15 via-violet-500/5 to-purple-500/25 dark:from-indigo-500/5 dark:via-violet-500/5 dark:to-purple-500/10",
      border: "border-indigo-400/40 dark:border-indigo-600/30",
      bubbleBg: "bg-indigo-50/75 dark:bg-zinc-900 border-indigo-200/50 dark:border-indigo-800/40",
    }
  }[mood];

  const activeColors = {
    ...colors,
    ...moodOverrides
  };

  // Helper values for drawing components based on stance/skin
  const isSleepy = stance === "recharge";
  const isTelescope = stance === "telescope";
  const isCheering = stance === "cheer";
  const isFocusing = stance === "focus";
  const isWorking = stance === "work";

  const primaryFill = mood === "cheerful"
    ? "url(#cheerfulPrimaryGrad)"
    : mood === "recovery"
    ? "url(#recoveryPrimaryGrad)"
    : {
        classic: "url(#classicPrimaryGrad)",
        healer: "url(#healerPrimaryGrad)",
        drill: "url(#drillPrimaryGrad)",
        quirky: "url(#quirkyPrimaryGrad)"
      }[personality];

  const secondaryFill = mood === "cheerful"
    ? "url(#cheerfulSecondaryGrad)"
    : mood === "recovery"
    ? "url(#recoverySecondaryGrad)"
    : {
        classic: "url(#classicSecondaryGrad)",
        healer: "url(#healerSecondaryGrad)",
        drill: "url(#drillSecondaryGrad)",
        quirky: "url(#quirkySecondaryGrad)"
      }[personality];

  const strokeColor = mood === "cheerful"
    ? "#b45309"
    : mood === "recovery"
    ? "#5b21b6"
    : {
        classic: "#047857",
        healer: "#be123c",
        drill: "#52525b",
        quirky: "#0369a1"
      }[personality];

  // Animated float variants
  const floatVariants = {
    idle: {
      y: [0, -10, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    cheer: {
      y: [0, -22, 0],
      scale: [1, 1.05, 1],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    sleepy: {
      y: [0, -4, 0],
      rotate: [-1, 1, -1],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    cheerfulMood: {
      y: [0, -24, -3, -24, 0],
      scale: [1, 1.07, 0.96, 1.07, 1],
      rotate: [-3, 3, -1, 3, -3],
      transition: {
        duration: 3.0,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    recoveryMood: {
      y: [0, -5, 0],
      scale: [1, 1.03, 1],
      transition: {
        duration: 7.2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const getActiveFloat = () => {
    if (isSleepy) return "sleepy";
    if (isCheering) return "cheer";
    if (mood === "cheerful") return "cheerfulMood";
    if (mood === "recovery") return "recoveryMood";
    return "idle";
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full select-none" id="alpha-bot-container">
      {/* Conversational Speech Bubble */}
      {!hideBubble && (
        <div className="w-full max-w-md min-h-[85px] mb-6 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            key={message + "-" + personality}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className={`p-4 rounded-2xl shadow-sm border ${activeColors.bubbleBg} relative`}
            id="alpha-speech-bubble"
          >
            {isGenerating ? (
              <div className="flex items-center space-x-2 py-2">
                <div className="text-sm text-zinc-400 font-medium">Alpha is whispering</div>
                <div className="flex space-x-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-220"></span>
                </div>
              </div>
            ) : (
              <div>
                <p className={`text-xs leading-relaxed font-bold ${
                  mood === "cheerful"
                    ? "text-amber-900 dark:text-amber-100"
                    : mood === "recovery"
                    ? "text-indigo-950 dark:text-indigo-100"
                    : personality === "drill"
                    ? "text-zinc-100 dark:text-zinc-100"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}>
                  {message || "Alpha is here to witness your journey. Tell me about your steps today."}
                </p>
              
              <div className="flex flex-wrap gap-1.5 mt-2">
                {personality === "drill" && (
                  <div className="text-[9px] font-mono uppercase bg-zinc-100 dark:bg-zinc-800 text-amber-500 font-bold tracking-wider px-1.5 py-0.5 rounded border border-zinc-200/50 dark:border-zinc-700/50">
                    ✦ DRILL ACTIVE ✦
                  </div>
                )}
                {personality === "healer" && (
                  <div className="text-[9px] font-sans bg-rose-50 dark:bg-rose-950/30 text-rose-400 italic font-bold px-1.5 py-0.5 rounded border border-rose-100/40 dark:border-rose-900/30">
                    🌿 Healer
                  </div>
                )}
                {personality === "quirky" && (
                  <div className="text-[9px] font-sans bg-cyan-50 dark:bg-cyan-950/30 text-cyan-400 font-bold px-1.5 py-0.5 rounded border border-cyan-100/40 dark:border-cyan-900/30">
                    👾 Quirky
                  </div>
                )}
                {personality === "classic" && (
                  <div className="text-[9px] font-sans bg-emerald-50 dark:bg-emerald-950/30 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-100/40 dark:border-emerald-900/30">
                    🍃 Classic
                  </div>
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-zinc-150/50 dark:border-zinc-800/50 pt-2.5 text-[10px]">
                <div className="flex items-center space-x-1 text-zinc-400 dark:text-zinc-500">
                  <span className="relative flex h-1.5 w-1.5 mr-1">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                  </span>
                  <span className="font-bold tracking-wider uppercase font-mono text-[9px]">Trajectory Synced</span>
                </div>
                
                <motion.span 
                  whileHover={{ scale: 1.05 }}
                  className={`px-2 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[8px] flex items-center gap-1 shadow-xs ${
                    mood === "cheerful"
                      ? "bg-amber-500 text-amber-950 border border-amber-400"
                      : mood === "recovery"
                      ? "bg-indigo-600 text-white border border-indigo-500"
                      : "bg-zinc-800 text-zinc-100 border border-zinc-700"
                  }`}
                >
                  <span>{mood === "cheerful" ? "⚡ CHEERFUL" : mood === "recovery" ? "☕ RECOVERY" : "🍃 BALANCED"}</span>
                </motion.span>
              </div>
            </div>
          )}

            {/* Chat bubble pointer */}
            <div className="absolute bottom-[-8px] left-1/2 transform -translate-x-1/2 w-4 h-4 rotate-45 border-r border-b bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800/60" />
          </motion.div>
        </div>
      )}

      {/* Alpha Bot Stage */}
      <div 
        onClick={onCycleMood}
        className={`relative ${
          size === "sm" ? "w-28 h-28" : "w-48 h-48"
        } rounded-full flex items-center justify-center bg-gradient-to-b ${activeColors.bgGradient} border ${activeColors.border} transition-all duration-500 shadow-inner cursor-pointer hover:scale-[1.03] active:scale-[0.98] group`} 
        id="alpha-bot-stage"
        title={size === "sm" ? undefined : "Click to shift Alpha's look!"}
      >
        {/* Dynamic particles based on mood */}
        {mood === "cheerful" && (
          <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
            <motion.div 
              animate={{ y: [-10, -40], x: [-5, 5, -5], opacity: [0, 1, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: 0 }}
              className="absolute text-[10px] text-amber-400 font-bold" 
              style={{ left: "20%", bottom: "25%" }}
            >✨</motion.div>
            <motion.div 
              animate={{ y: [-15, -45], x: [5, -5, 5], opacity: [0, 1, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 0.8 }}
              className="absolute text-[12px] text-yellow-300 font-bold" 
              style={{ right: "18%", bottom: "35%" }}
            >✨</motion.div>
            <motion.div 
              animate={{ y: [-12, -42], x: [-3, 3, -3], opacity: [0, 0.8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, delay: 1.5 }}
              className="absolute text-[9px] text-rose-400 font-bold" 
              style={{ left: "45%", top: "15%" }}
            >🌸</motion.div>
          </div>
        )}

        {mood === "recovery" && (
          <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
            <motion.div 
              animate={{ y: [0, -30], x: [0, 10], scale: [0.7, 1.1], opacity: [0, 0.8, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: 0 }}
              className="absolute text-[11px] font-mono text-indigo-400 font-bold select-none" 
              style={{ right: "22%", top: "25%" }}
            >z</motion.div>
            <motion.div 
              animate={{ y: [0, -35], x: [0, 12], scale: [0.6, 1.0], opacity: [0, 0.7, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: 1.5 }}
              className="absolute text-[9px] font-mono text-purple-400 font-semibold select-none" 
              style={{ right: "32%", top: "18%" }}
            >z</motion.div>
            <motion.div 
              animate={{ y: [0, -25], x: [0, -8], scale: [0.8, 1.2], opacity: [0, 0.6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, delay: 2.5 }}
              className="absolute text-[12px] font-mono text-violet-400 font-bold select-none" 
              style={{ left: "20%", top: "35%" }}
            >☕</motion.div>
          </div>
        )}

        {/* Click helper tooltip overlay */}
        {size !== "sm" && (
          <div className="absolute bottom-2 bg-zinc-800/85 dark:bg-zinc-900/90 text-[8px] font-extrabold tracking-widest text-white px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 uppercase pointer-events-none z-20">
            Tap to Shift Look
          </div>
        )}
        
        {/* Decorative elements based on personality */}
        {personality === "healer" && (
          <div className="absolute inset-0 overflow-hidden rounded-full opacity-60">
            <div className="absolute top-4 left-6 w-3 h-3 bg-rose-200 rounded-full blur-xs animate-ping" />
            <div className="absolute bottom-6 right-6 w-4 h-4 bg-amber-100 rounded-full blur-xs animate-pulse" />
          </div>
        )}
        {personality === "quirky" && (
          <div className="absolute inset-0 overflow-hidden rounded-full font-mono text-[9px] text-cyan-300/30 p-2 pointer-events-none select-none">
            <div>01000001</div>
            <div className="text-right">01001100</div>
          </div>
        )}

        {/* Dynamic SVG Alpha Bot */}
        <motion.svg
          width={size === "sm" ? "80" : "130"}
          height={size === "sm" ? "80" : "130"}
          viewBox="0 0 100 100"
          variants={floatVariants}
          animate={getActiveFloat()}
          className="relative z-10 filter drop-shadow-md"
        >
          <defs>
            {/* Gradients for Classic (Emerald) */}
            <radialGradient id="classicPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="60%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>
            <radialGradient id="classicSecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </radialGradient>

            {/* Gradients for Healer (Rose) */}
            <radialGradient id="healerPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fecdd3" />
              <stop offset="60%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#be123c" />
            </radialGradient>
            <radialGradient id="healerSecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fff1f2" />
              <stop offset="100%" stopColor="#fecdd3" />
            </radialGradient>

            {/* Gradients for Drill (Amber/Zinc) */}
            <radialGradient id="drillPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <radialGradient id="drillSecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f4f4f5" />
              <stop offset="100%" stopColor="#d4d4d8" />
            </radialGradient>

            {/* Gradients for Quirky (Cyan/Fuchsia) */}
            <radialGradient id="quirkyPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#cffafe" />
              <stop offset="60%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#0369a1" />
            </radialGradient>
            <radialGradient id="quirkySecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ecfeff" />
              <stop offset="100%" stopColor="#cffafe" />
            </radialGradient>

            {/* Gradients for Cheerful Mood */}
            <radialGradient id="cheerfulPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
            <radialGradient id="cheerfulSecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#fef08a" />
            </radialGradient>

            {/* Gradients for Recovery Mood */}
            <radialGradient id="recoveryPrimaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="60%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#7c3aed" />
            </radialGradient>
            <radialGradient id="recoverySecondaryGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="100%" stopColor="#e9d5ff" />
            </radialGradient>
          </defs>

          {/* HEALER WINGS */}
          {personality === "healer" && (
            <g id="healer-wings">
              {/* Left wing */}
              <motion.path
                d="M 30,50 C 15,40 10,55 25,60 C 12,62 14,70 32,65"
                fill="#fecdd3"
                stroke="#fda4af"
                strokeWidth="1.5"
                animate={{ rotate: [-4, 6, -4], x: [0, -2, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "35px 55px" }}
              />
              {/* Right wing */}
              <motion.path
                d="M 70,50 C 85,40 90,55 75,60 C 88,62 86,70 68,65"
                fill="#fecdd3"
                stroke="#fda4af"
                strokeWidth="1.5"
                animate={{ rotate: [4, -6, 4], x: [0, 2, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "65px 55px" }}
              />
            </g>
          )}

          {/* HAMMOCK (For recharge state) */}
          {isSleepy && (
            <path
              d="M 10,75 Q 50,95 90,75"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
          )}

          {/* MAIN BODY GROUP */}
          <g>
            {/* Elf Ears */}
            {/* Left Ear */}
            <motion.path
              d="M 33,38 C 22,34 18,22 28,30"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              animate={isSleepy ? { rotate: [0, -3, 0] } : { rotate: [0, 4, -2, 0] }}
              transition={{ duration: 5, repeat: Infinity }}
              style={{ transformOrigin: "31px 36px" }}
            />
            {/* Right Ear */}
            <motion.path
              d="M 67,38 C 78,34 82,22 72,30"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              animate={isSleepy ? { rotate: [0, 3, 0] } : { rotate: [0, -4, 2, 0] }}
              transition={{ duration: 5, repeat: Infinity, delay: 0.3 }}
              style={{ transformOrigin: "69px 36px" }}
            />

            {/* Floating Body/Pod */}
            <path
              d="M 38,55 C 38,48 62,48 62,55 C 62,68 56,76 50,80 C 44,76 38,68 38,55 Z"
              fill={secondaryFill}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Specular glossy highlights on body */}
            <ellipse cx="44" cy="56" rx="1.5" ry="3.5" fill="#ffffff" opacity="0.4" />

            {/* DYNAMIC OUTFIT BASED ON MOOD */}
            {mood === "cheerful" ? (
              // Cheerful Outfit: Festive golden-orange vest with buttons, and a golden crown/star on top of the hat
              <g id="outfit-cheerful">
                {/* Golden Vest */}
                <path
                  d="M 38,55 C 38,55 42,75 50,78 C 58,75 62,55 62,55 C 62,68 56,76 50,80 C 44,76 38,68 38,55 Z"
                  fill="#f97316"
                  stroke="#c2410c"
                  strokeWidth="1.5"
                />
                {/* Vest Lapels */}
                <path d="M 38,55 L 45,66 M 62,55 L 55,66" stroke="#ca8a04" strokeWidth="1.2" />
                {/* Shiny Gold Buttons */}
                <circle cx="50" cy="62" r="1.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.5" />
                <circle cx="50" cy="69" r="1.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.5" />
                {/* Crown on Pointy Hat (rendered near top of hat, cx 50, cy 6) */}
                <path
                  d="M 45,6 L 47,2 L 50,5 L 53,2 L 55,6 Z"
                  fill="#facc15"
                  stroke="#ca8a04"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </g>
            ) : mood === "recovery" ? (
              // Recovery Outfit: Cozy warm lavender scarf with dangling tail, and sleepy night-cap pompom!
              <g id="outfit-recovery">
                {/* Snug Scarf around neck */}
                <path
                  d="M 34,53 C 34,53 50,60 66,53 C 68,57 66,62 50,62 C 34,62 32,57 34,53 Z"
                  fill="#818cf8"
                  stroke="#4f46e5"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                {/* Scarf Tail */}
                <path
                  d="M 54,58 L 57,72 L 63,71 L 60,58 Z"
                  fill="#6366f1"
                  stroke="#4f46e5"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                {/* Scarf Fringes */}
                <line x1="57" y1="72" x2="56" y2="75" stroke="#4f46e5" strokeWidth="1" />
                <line x1="59" y1="72" x2="59" y2="75" stroke="#4f46e5" strokeWidth="1" />
                <line x1="61" y1="72" x2="62" y2="75" stroke="#4f46e5" strokeWidth="1" />
                
                {/* Sleepy pompom on top of pointy hat (cy 6) */}
                <circle cx="50" cy="5" r="2.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              </g>
            ) : (
              // Balanced Outfit: Elegant green nature collar with overlapping leaves
              <g id="outfit-balanced">
                {/* Nature Collar */}
                <path
                  d="M 36,54 Q 50,59 64,54"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Overlapping leaves */}
                {/* Center Leaf */}
                <path
                  d="M 50,57 C 47,61 48,66 50,69 C 52,66 53,61 50,57 Z"
                  fill="#34d399"
                  stroke="#059669"
                  strokeWidth="1"
                />
                {/* Left Leaf */}
                <path
                  d="M 43,56 C 40,59 40,64 43,67 C 45,64 45,59 43,56 Z"
                  fill="#059669"
                  stroke="#047857"
                  strokeWidth="1"
                />
                {/* Right Leaf */}
                <path
                  d="M 57,56 C 55,59 55,64 57,67 C 59,64 59,59 57,56 Z"
                  fill="#059669"
                  stroke="#047857"
                  strokeWidth="1"
                />
              </g>
            )}

            {/* Head */}
            <rect
              x="31"
              y="28"
              width="38"
              height="30"
              rx="15"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Specular glossy highlights on head */}
            <ellipse cx="38" cy="34" rx="4" ry="2" fill="#ffffff" opacity="0.45" />

            {/* Cute Pointy Hood / Hat */}
            <path
              d="M 31,34 C 31,18 45,10 50,6 C 55,10 69,18 69,34 Z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Specular highlights on pointy hat */}
            <path d="M 33,26 Q 42,12 50,6" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />

            {/* Hood Trim */}
            <path
              d="M 31,34 Q 50,38 69,34"
              fill="none"
              stroke={personality === "drill" ? "#52525b" : "#10b981"}
              strokeWidth="1.5"
            />
            {/* Hat Accent (Little leaf/star) */}
            <motion.path
              d="M 50,6 Q 52,2 50,0 Q 48,2 50,6"
              className={activeColors.accent}
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "50px 6px" }}
            />

            {/* DRILL SERGEANT HELMET COVER */}
            {personality === "drill" && (
              <path
                d="M 32,29 C 32,22 40,20 50,20 C 60,20 68,22 68,29 C 68,31 32,31 32,29 Z"
                fill="#3f6212"
                stroke="#1a2e05"
                strokeWidth="1.5"
              />
            )}

            {/* QUIRKY ROBOT ANTENNA */}
            {personality === "quirky" && (
              <g>
                <line x1="50" y1="6" x2="50" y2="-4" stroke="#0891b2" strokeWidth="2" />
                <circle cx="50" cy="-4" r="3" className="fill-fuchsia-400 stroke-cyan-600 animate-pulse" />
              </g>
            )}

            {/* Eyes */}
            {isSleepy || mood === "recovery" ? (
              // Sleeping / Recovery resting eyes
              <g id="eyes-sleeping">
                <path d="M 36,42 Q 41,45 44,42" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 56,42 Q 59,45 64,42" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ) : mood === "cheerful" ? (
              // Happy / Cheerful squinting eyes
              <g id="eyes-cheerful">
                <path d="M 35,44 Q 40,39 44,44" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 56,44 Q 60,39 65,44" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ) : isFocusing ? (
              // Focused/Squinting eyes (happy reading)
              <g id="eyes-focusing">
                <path d="M 37,44 Q 41,40 44,44" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 56,44 Q 59,40 63,44" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ) : personality === "quirky" ? (
              // Retro pixelated robot eyes
              <g id="eyes-quirky">
                <rect x="36" y="38" width="8" height="6" rx="1" className="fill-cyan-100 stroke-cyan-600" strokeWidth="1" />
                <rect x="56" y="38" width="8" height="6" rx="1" className="fill-cyan-100 stroke-cyan-600" strokeWidth="1" />
                {/* Glowing neon core */}
                <rect x="39" y="40" width="2" height="2" className="fill-fuchsia-500 animate-ping" />
                <rect x="59" y="40" width="2" height="2" className="fill-fuchsia-500 animate-ping" />
              </g>
            ) : (
              // Standard wide eyes (observing, chewing, etc.)
              <g id="eyes-standard">
                <circle cx="40" cy="42" r="3" fill="#1f2937" />
                <circle cx="60" cy="42" r="3" fill="#1f2937" />
                {/* Eye sparkles */}
                <circle cx="39" cy="41" r="1" fill="#ffffff" />
                <circle cx="59" cy="41" r="1" fill="#ffffff" />
              </g>
            )}

            {/* Rosy Cheeks (Classic / Healer) */}
            {(personality === "classic" || personality === "healer") && (
              <g id="cheeks">
                <circle cx="34" cy="46" r="3" className="fill-rose-300/60" />
                <circle cx="66" cy="46" r="3" className="fill-rose-300/60" />
              </g>
            )}

            {/* Mouth / Whisper Hand */}
            {isSleepy || mood === "recovery" ? (
              // Little cute "o" mouth for soft snoring
              <circle cx="50" cy="48" r="1.5" fill="#4b5563" />
            ) : mood === "cheerful" || isCheering ? (
              // Smiling open mouth
              <path d="M 47,47 Q 50,52 53,47 Z" fill="#ef4444" stroke="#1f2937" strokeWidth="1" />
            ) : (
              // Shy line smile
              <path d="M 47,48 Q 50,50 53,48" fill="none" stroke="#1f2937" strokeWidth="1.5" strokeLinecap="round" />
            )}

            {/* ARM LEFT */}
            {isCheering ? (
              // Cheering arms raised high
              <motion.path
                d="M 38,55 C 28,52 20,40 22,35"
                fill="none"
                stroke={personality === "drill" ? "#d97706" : "#34d399"}
                strokeWidth="4.5"
                strokeLinecap="round"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            ) : isSleepy ? (
              // Sleeping, tucked in
              <path d="M 38,58 Q 50,62 62,58" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            ) : isWorking ? (
              // Roll up sleeves / working stance
              <g>
                <path d="M 38,56 Q 28,62 34,70" fill="none" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" />
                {/* Holding a tiny hammer / blueprint icon */}
                <circle cx="34" cy="70" r="2.5" className={activeColors.accent} />
              </g>
            ) : (
              // Standard cute dangling arm
              <path d="M 38,56 C 30,58 32,66 36,68" fill="none" stroke={personality === "drill" ? "#d97706" : "#34d399"} strokeWidth="4.5" strokeLinecap="round" />
            )}

            {/* ARM RIGHT / WHISPER HAND */}
            {isCheering ? (
              // Right arm raised
              <motion.path
                d="M 62,55 C 72,52 80,40 78,35"
                fill="none"
                stroke={personality === "drill" ? "#d97706" : "#34d399"}
                strokeWidth="4.5"
                strokeLinecap="round"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1, repeat: Infinity, delay: 0.1 }}
              />
            ) : isTelescope ? (
              // Holding a telescope stance!
              <g id="telescope-stance">
                <path d="M 62,56 Q 74,52 80,46" fill="none" stroke="#34d399" strokeWidth="4.5" strokeLinecap="round" />
                {/* Copper Telescope */}
                <motion.path
                  d="M 76,48 L 88,40 L 92,42 L 80,50 Z"
                  fill="#d97706"
                  stroke="#b45309"
                  strokeWidth="1.5"
                  animate={{ rotate: [-2, 3, -2] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformOrigin: "78px 49px" }}
                />
              </g>
            ) : isSleepy ? (
              null // Already covered by tucked-in chest pose
            ) : (
              // Default "Whisper" gesture (hand touching cheek in quiet gossip/secret sharing)
              <motion.path
                d="M 62,56 C 70,58 66,48 64,47"
                fill="none"
                stroke={personality === "drill" ? "#d97706" : "#34d399"}
                strokeWidth="4.5"
                strokeLinecap="round"
                animate={isGenerating ? { x: [0, -2, 0], y: [0, 1, 0] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </g>

          {/* Floating magical sparkles around bot */}
          {!isSleepy && (
            <g id="sparkles">
              <motion.circle
                cx="18"
                cy="28"
                r="1.5"
                className="fill-amber-300"
                animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.circle
                cx="82"
                cy="48"
                r="2"
                className="fill-amber-300"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.3, 0.9] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
              />
              <motion.circle
                cx="50"
                cy="92"
                r="1.5"
                className="fill-rose-300"
                animate={{ opacity: [0.1, 0.8, 0.1] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              />
            </g>
          )}

          {/* Zzz Snoring Letters for recharge */}
          {isSleepy && (
            <g id="snore-zzz">
              <motion.text
                x="80"
                y="30"
                fontSize="8"
                fontWeight="bold"
                fill="#94a3b8"
                animate={{ opacity: [0, 1, 0], y: [30, 20], scale: [0.7, 1.1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                z
              </motion.text>
              <motion.text
                x="86"
                y="24"
                fontSize="11"
                fontWeight="bold"
                fill="#cbd5e1"
                animate={{ opacity: [0, 1, 0], y: [24, 12], scale: [0.8, 1.2] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              >
                Z
              </motion.text>
            </g>
          )}
        </motion.svg>
      </div>

      {/* Active Stance Badge */}
      <div className="mt-4 flex items-center space-x-1.5" id="alpha-stance-badge">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="text-xs font-mono uppercase text-zinc-400 font-semibold tracking-wider">
          Stance: {stance}
        </span>
      </div>
    </div>
  );
}
