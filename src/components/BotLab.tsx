/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AlphaPersonality, Goal, CheckIn, FutureLetter } from "../types";
import { ShieldCheck, Download, Copy, Sparkles, User, FileText, Check, AlertCircle, Heart, Zap, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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

      {/* Grid of Bot Skins */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="skins-grid">
        {skins.map((skin) => {
          const isSelected = currentPersonality === skin.id;
          const isPremiumSkin = skin.type === "Alpha Premium";
          const canUse = !isPremiumSkin || isPremium;

          return (
            <div
              key={skin.id}
              onClick={() => handleSelectSkin(skin.id)}
              className={`border rounded-2xl p-4.5 cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-white dark:bg-zinc-900 border-emerald-500 shadow-md ring-1 ring-emerald-500"
                  : "bg-zinc-50/70 hover:bg-zinc-50 dark:bg-zinc-950/40 dark:hover:bg-zinc-900/30 border-zinc-200 dark:border-zinc-800"
              } ${!canUse ? "opacity-70" : ""}`}
              id={`skin-card-${skin.id}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-sm ${skin.avatarColor}`}>
                      {skin.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">{skin.name}</h3>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                        isPremiumSkin
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "bg-zinc-200/50 dark:bg-zinc-800 text-zinc-400"
                      }`}>
                        {skin.type}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-3 leading-relaxed">
                  {skin.desc}
                </p>
              </div>

              {/* Skin Perks */}
              <div className="mt-4 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80">
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Skin Capabilities
                </div>
                <div className="space-y-1">
                  {skin.perks.map((p, idx) => (
                    <div key={idx} className="flex items-center space-x-1.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                      <div className="w-1 h-1 rounded-full bg-emerald-500" />
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              {isPremiumSkin && !isPremium && (
                <div className="mt-4 p-2 bg-amber-50 dark:bg-zinc-950 border border-amber-200/50 dark:border-zinc-800 rounded-xl flex items-center space-x-2">
                  <AlertCircle size={13} className="text-amber-500 flex-shrink-0" />
                  <span className="text-[9px] text-zinc-600 dark:text-zinc-400 font-medium">
                    Pre-activated for Preview. Tap "Simulate Trial" to lock in full settings.
                  </span>
                </div>
              )}
            </div>
          );
        })}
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

        {/* Play Store Compliance / Privacy Audit Info */}
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
            🔒 Play Store Compliance Advantages (Privacy by Design)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-[11px]">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-xl p-3">
              <div className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1">
                <ShieldCheck size={13} className="text-emerald-500" />
                <span>Zero High-Risk Permissions</span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                No location trackers (`ACCESS_FINE_LOCATION`), no contacts scraping (`READ_CONTACTS`). Keeps review cycles instant.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-xl p-3">
              <div className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1">
                <ShieldCheck size={13} className="text-emerald-500" />
                <span>Private Local Sandbox</span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                All letters, cascade structures, and check-ins are handled as text assets within the app's isolated local SQL sandbox.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-xl p-3">
              <div className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1">
                <ShieldCheck size={13} className="text-emerald-500" />
                <span>No Account Registration</span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Declares "This app does not collect or share any user data" in the Play Console Safety declaration, acting as an automatic green light.
              </p>
            </div>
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
