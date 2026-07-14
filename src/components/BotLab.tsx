/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AlphaPersonality, Goal, CheckIn, FutureLetter } from "../types";
import { ShieldCheck, Download, Copy, Sparkles, User, FileText, Check, AlertCircle, Heart, Zap, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import AlphaBot from "./AlphaBot";

interface BotLabProps {
  currentPersonality: AlphaPersonality;
  onChangePersonality: (p: AlphaPersonality) => void;
  isPremium: boolean;
  onTogglePremium: () => void;
  goals: Goal[];
  checkIns: CheckIn[];
  letters: FutureLetter[];
}

export default function BotLab({
  currentPersonality,
  onChangePersonality,
  isPremium,
  onTogglePremium,
  goals,
  checkIns,
  letters
}: BotLabProps) {
  const [copied, setCopied] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const skins = [
    {
      id: "classic" as AlphaPersonality,
      name: "Classic Sage",
      type: "Free Tier",
      desc: "Alpha's native form. Soft spoken, highly mindful, gentle, and slow-paced. Ideal for quiet evenings and steady long-term vision building.",
      avatarColor: "bg-emerald-100 border-emerald-500 text-emerald-700",
      accentBg: "bg-emerald-500/10 border-emerald-500/20",
      perks: ["Mindful reflections", "Classic timeline animations", "Standard calendar check-ins"]
    },
    {
      id: "healer" as AlphaPersonality,
      name: "Gentle Healer",
      type: "Alpha Premium",
      desc: "Adorned with soft rose wings and a soothing aura. Deeply empathetic, anxiety-relieving, and focused on self-compassion. Excellent for high-stress times.",
      avatarColor: "bg-rose-100 border-rose-500 text-rose-700",
      accentBg: "bg-rose-500/10 border-rose-500/20",
      perks: ["Deeply soothing, anxiety-safe speech", "Healing angel wings theme", "Expanded streak protections"]
    },
    {
      id: "drill" as AlphaPersonality,
      name: "Hardcore Drill Sergeant",
      type: "Alpha Premium",
      desc: "Dressed in an olive-drab tactical helmet. High enthusiasm, loud motivation, and zero-compromise discipline (with a secret soft heart for your sleep schedule).",
      avatarColor: "bg-amber-100 border-amber-500 text-amber-700",
      accentBg: "bg-amber-500/10 border-amber-500/20",
      perks: ["High-energy military callouts", "Camo helmet visual theme", "Discipline-building check-in reminders"]
    },
    {
      id: "quirky" as AlphaPersonality,
      name: "Quirky AI Android",
      type: "Alpha Premium",
      desc: "Equipped with neon turquoise antennas and pixelated screen eyes. Uses cute telemetry data coordinates, retro sci-fi jargon, and diagnostic logs.",
      avatarColor: "bg-cyan-100 border-cyan-500 text-cyan-700",
      accentBg: "bg-cyan-500/10 border-cyan-500/20",
      perks: ["Cute retro-robot beep boops", "Turquoise antenna and pixel-eyes", "Diagnostic success scanning"]
    }
  ];

  // Compile data into beautiful Markdown
  const compileMarkdown = () => {
    const nowStr = "2026-07-13";
    let md = `# 🍃 AlphaWhisper - Wisdom Ledger\n`;
    md += `*Compiled on ${nowStr} | Locally Encrypted Private Archive*\n\n`;
    md += `AlphaWhisper is a private-by-design companion. This notebook contains your personal lifepath configurations, check-in histories, and future letters, exported securely in standard Markdown format.\n\n`;

    md += `## 🌌 Lifepath Goals Cascade\n`;
    const horizons = ["5-year", "3-year", "1-year", "6-month", "3-month", "1-month"];
    horizons.forEach((hor) => {
      const horGoals = goals.filter((g) => g.timeHorizon === hor);
      if (horGoals.length > 0) {
        md += `### ✦ ${hor.toUpperCase()} HORIZON\n`;
        horGoals.forEach((g) => {
          md += `- **${g.title}** (${g.category}) - *Progress: ${Math.round(g.progress)}%*\n`;
          if (g.description) md += `  > *Vision:* ${g.description}\n`;
          if (g.parentId) {
            const parent = goals.find((p) => p.id === g.parentId);
            if (parent) md += `  > *Linked Parent:* Supports "${parent.title}"\n`;
          }
          md += `\n`;
        });
      }
    });

    md += `## 📅 Consistency Ledger (Recent Check-Ins)\n`;
    if (checkIns.length === 0) {
      md += `*No check-ins recorded yet.*\n\n`;
    } else {
      const sortedCheckIns = [...checkIns].sort((a, b) => b.date.localeCompare(a.date));
      sortedCheckIns.forEach((c) => {
        const goal = goals.find((g) => g.id === c.goalId);
        const status = c.recharged ? "⚡ STREAK RECHARGED" : "✓ COMPLETED";
        md += `- **${c.date}**: ${c.notes || "Completed check-in"} [${status}]\n`;
        if (goal) md += `  *Connected Month Goal:* ${goal.title}\n`;
        md += `\n`;
      });
    }

    md += `## 📜 Sealed Future Time Capsules\n`;
    if (letters.length === 0) {
      md += `*No letters to future self sealed yet.*\n\n`;
    } else {
      letters.forEach((l) => {
        const isPast = new Date(l.unlockDate) <= new Date("2026-07-13");
        md += `### Letter: ${l.title}\n`;
        md += `- *Sealed Date:* ${l.createdAt || "July 2025"}\n`;
        md += `- *Unlock Date:* ${l.unlockDate} [${isPast ? "UNLOCKED" : "LOCKED - COUNTDOWN ACTIVE"}]\n\n`;
        if (isPast) {
          md += `#### Content:\n\`\`\`text\n${l.content}\n\`\`\`\n\n`;
        } else {
          md += `*This letter is encrypted locally. Content remains hidden by Alpha Bot until the specified date.*\n\n`;
        }
      });
    }

    md += `***\n*May your pace be gentle, and your actions steady. Alpha is right here with you.*`;
    return md;
  };

  const handleCopyMarkdown = () => {
    const mdText = compileMarkdown();
    navigator.clipboard.writeText(mdText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const mdText = compileMarkdown();
    const blob = new Blob([mdText], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "alphawhisper_wisdom_ledger.md");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSelectSkin = (skinId: AlphaPersonality) => {
    onChangePersonality(skinId);
  };

  return (
    <div className="p-1 space-y-6" id="bot-lab-container">
      {/* Bot Lab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
            <Sparkles size={16} className="text-emerald-500" />
            <span>Bot Evolution Lab</span>
          </h2>
          <p className="text-[11px] text-zinc-400">
            Customize Alpha's companion skin and personality
          </p>
        </div>

        {/* Premium Toggle (Freemium Simulation) */}
        <button
          onClick={onTogglePremium}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-xs flex items-center space-x-1 self-start sm:self-auto ${
            isPremium
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-500/30"
              : "bg-zinc-800 hover:bg-zinc-900 text-white dark:bg-zinc-950 dark:hover:bg-zinc-900"
          }`}
          id="btn-toggle-premium-simulation"
        >
          <Zap size={13} className={`${isPremium ? "text-amber-500 fill-amber-500" : "text-zinc-400"}`} />
          <span>{isPremium ? "Premium Active" : "Unlock Premium"}</span>
        </button>
      </div>

      {/* Premium Perks Section (Data Export, Markdown) */}
      <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-4" id="premium-features-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-250 dark:border-zinc-800/80">
          <div>
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
              <FileText size={16} className="text-emerald-500" />
              <span>Beautiful Markdown Export</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Compile your lifepath dreams, journal archives, and unlocked time capsules into clean notebooks
            </p>
          </div>

          <button
            onClick={() => setShowExportModal(true)}
            className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 self-start sm:self-auto ${
              isPremium
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
            }`}
            disabled={!isPremium}
            id="btn-export-markdown-modal"
          >
            <Download size={13} />
            <span>Compile Notebook</span>
          </button>
        </div>

        {/* Four Floating Spirits Grid */}
        <div className="space-y-3.5 border-t border-zinc-200 dark:border-zinc-800/80 pt-4" id="floating-spirits-section">
          <div>
            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center space-x-1.5">
              <span>🌌 The Four Floating Spirits of AlphaWhisper</span>
            </h4>
            <p className="text-[10px] text-zinc-400 mt-0.5">
              These elemental companion spirits guide your pace and visual aesthetics. Tap any spirit to set it as your active companion skin!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5" id="spirits-interactive-grid">
            {/* SPIRIT 1: Classic Sage */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              onClick={() => handleSelectSkin("classic")}
              className={`cursor-pointer bg-white dark:bg-zinc-900 border rounded-2xl p-3.5 flex flex-col items-center text-center space-y-2.5 relative transition-all ${
                currentPersonality === "classic"
                  ? "border-emerald-500 shadow-md ring-1 ring-emerald-500 bg-emerald-500/5 dark:bg-emerald-950/10"
                  : "border-zinc-150 dark:border-zinc-800"
              }`}
              id="spirit-card-balanced"
            >
              <div className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </div>
              
              {/* Classic Sage AlphaBot Representation */}
              <div className="w-28 h-28 flex items-center justify-center filter drop-shadow-md">
                <AlphaBot
                  stance="observe"
                  personality="classic"
                  mood="balanced"
                  hideBubble={true}
                  size="sm"
                />
              </div>

              <div>
                <h5 className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">Classic Sage</h5>
              </div>
            </motion.div>

            {/* SPIRIT 2: Gentle Healer */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              onClick={() => handleSelectSkin("healer")}
              className={`cursor-pointer bg-white dark:bg-zinc-900 border rounded-2xl p-3.5 flex flex-col items-center text-center space-y-2.5 relative transition-all ${
                currentPersonality === "healer"
                  ? "border-rose-500 shadow-md ring-1 ring-rose-500 bg-rose-500/5 dark:bg-rose-950/10"
                  : "border-zinc-150 dark:border-zinc-800"
              }`}
              id="spirit-card-cheerful"
            >
              <div className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </div>

              {/* Gentle Healer AlphaBot Representation */}
              <div className="w-28 h-28 flex items-center justify-center filter drop-shadow-md">
                <AlphaBot
                  stance="focus"
                  personality="healer"
                  mood="balanced"
                  hideBubble={true}
                  size="sm"
                />
              </div>

              <div>
                <h5 className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">Gentle Healer</h5>
              </div>
            </motion.div>

            {/* SPIRIT 3: Hardcore Drill Sergeant */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              onClick={() => handleSelectSkin("drill")}
              className={`cursor-pointer bg-white dark:bg-zinc-900 border rounded-2xl p-3.5 flex flex-col items-center text-center space-y-2.5 relative transition-all ${
                currentPersonality === "drill"
                  ? "border-amber-500 shadow-md ring-1 ring-amber-500 bg-amber-500/5 dark:bg-amber-950/10"
                  : "border-zinc-150 dark:border-zinc-800"
              }`}
              id="spirit-card-recovery"
            >
              <div className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </div>

              {/* Hardcore Drill Sergeant AlphaBot Representation */}
              <div className="w-28 h-28 flex items-center justify-center filter drop-shadow-md">
                <AlphaBot
                  stance="cheer"
                  personality="drill"
                  mood="balanced"
                  hideBubble={true}
                  size="sm"
                />
              </div>

              <div>
                <h5 className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">Hardcore Drill Sergeant</h5>
              </div>
            </motion.div>

            {/* SPIRIT 4: Quirky Alpha */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              onClick={() => handleSelectSkin("quirky")}
              className={`cursor-pointer bg-white dark:bg-zinc-900 border rounded-2xl p-3.5 flex flex-col items-center text-center space-y-2.5 relative transition-all ${
                currentPersonality === "quirky"
                  ? "border-cyan-500 shadow-md ring-1 ring-cyan-500 bg-cyan-500/5 dark:bg-cyan-950/10"
                  : "border-zinc-150 dark:border-zinc-800"
              }`}
              id="spirit-card-cosmic"
            >
              <div className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </div>

              {/* Quirky Alpha AlphaBot Representation */}
              <div className="w-28 h-28 flex items-center justify-center filter drop-shadow-md">
                <AlphaBot
                  stance="work"
                  personality="quirky"
                  mood="balanced"
                  hideBubble={true}
                  size="sm"
                />
              </div>

              <div>
                <h5 className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-wider font-mono">Quirky Alpha</h5>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Markdown Export Preview Modal */}
      <AnimatePresence>
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-export-notebook">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
                  <Download size={16} className="text-emerald-500" />
                  <span>Wisdom Ledger Compilation</span>
                </h3>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-600 font-bold"
                  id="btn-close-export-modal"
                >
                  ✕
                </button>
              </div>

              {/* Code block Preview */}
              <div className="p-4 overflow-y-auto flex-1 font-mono text-[11px] bg-zinc-950 text-zinc-300 space-y-3 leading-relaxed">
                <div className="flex items-center justify-between bg-zinc-900 px-3.5 py-1.5 rounded-lg border border-zinc-800">
                  <span className="text-zinc-400">wisdom_ledger_compilation.md</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCopyMarkdown}
                      className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-1 rounded hover:bg-zinc-700 flex items-center space-x-1 font-sans font-bold"
                    >
                      {copied ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
                      <span>{copied ? "Copied!" : "Copy Raw"}</span>
                    </button>
                    <button
                      onClick={handleDownloadFile}
                      className="text-[10px] bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-500 flex items-center space-x-1 font-sans font-bold"
                    >
                      <Download size={10} />
                      <span>Download .md</span>
                    </button>
                  </div>
                </div>

                <pre className="whitespace-pre-wrap select-text p-2 max-h-[50vh] overflow-y-auto border border-zinc-800 rounded-lg bg-zinc-950">
                  {compileMarkdown()}
                </pre>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4.5 py-1.5 bg-zinc-800 hover:bg-zinc-950 text-white rounded-xl text-xs font-bold"
                  id="btn-close-export-footer"
                >
                  Close Ledger Preview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
