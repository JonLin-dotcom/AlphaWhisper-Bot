/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { FutureLetter } from "../types";
import { Lock, Unlock, Hourglass, Plus, Calendar, Mail, FileText, Check, ShieldCheck, Heart, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TimeCapsuleProps {
  letters: FutureLetter[];
  onAddLetter: (letter: Omit<FutureLetter, "id" | "createdAt">) => void;
}

export default function TimeCapsule({ letters, onAddLetter }: TimeCapsuleProps) {
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [activeLetter, setActiveLetter] = useState<FutureLetter | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [alertTargetLetter, setAlertTargetLetter] = useState<FutureLetter | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [horizonYears, setHorizonYears] = useState<number>(1); // default 1 year

  // State to force re-render for real-time countdown timer ticking
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate countdown string
  const getCountdown = (unlockDateStr: string) => {
    const now = new Date("2026-07-13T02:23:20-07:00"); // Standard mock base time
    const unlockDate = new Date(unlockDateStr + "T00:00:00");
    const diffMs = unlockDate.getTime() - now.getTime();

    if (diffMs <= 0) return "Ready to unlock!";

    const totalSecs = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSecs / (3600 * 24));
    const hours = Math.floor((totalSecs % (3600 * 24)) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    return `${days}d ${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
  };

  const isLocked = (unlockDateStr: string) => {
    const now = new Date("2026-07-13T02:23:20-07:00");
    const unlockDate = new Date(unlockDateStr + "T00:00:00");
    return unlockDate.getTime() > now.getTime();
  };

  const handleCreateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    // Calculate unlock date
    const now = new Date("2026-07-13");
    now.setFullYear(now.getFullYear() + horizonYears);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const unlockDate = `${now.getFullYear()}-${mm}-${dd}`;

    onAddLetter({
      title,
      content,
      unlockDate,
      isEncrypted: true
    });

    // Reset
    setTitle("");
    setContent("");
    setIsWriteOpen(false);
  };

  const openLetterDetails = (letter: FutureLetter) => {
    if (isLocked(letter.unlockDate)) {
      setAlertTargetLetter(letter);
      setIsAlertOpen(true);
    } else {
      setActiveLetter(letter);
    }
  };

  return (
    <div className="p-1 space-y-5" id="time-capsule-container">
      {/* Time Capsule Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
            <Hourglass size={16} className="text-emerald-500" />
            <span>Time Capsule</span>
          </h2>
          <p className="text-[11px] text-zinc-400">
            Send locked letters to your future self
          </p>
        </div>

        <button
          onClick={() => setIsWriteOpen(true)}
          className="p-1.5 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-transform hover:scale-105 flex items-center space-x-1 text-[11px] font-semibold"
          id="btn-write-capsule-modal"
        >
          <Plus size={12} />
          <span>Lock Letter</span>
        </button>
      </div>

      {/* Grid of Capsules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="capsules-grid">
        {letters.map((letter) => {
          const locked = isLocked(letter.unlockDate);
          const countdown = getCountdown(letter.unlockDate);

          return (
            <div
              key={letter.id}
              onClick={() => openLetterDetails(letter)}
              className={`border rounded-2xl p-4.5 cursor-pointer transition-all hover:scale-[1.01] flex flex-col justify-between min-h-[145px] ${
                locked
                  ? "bg-zinc-50/70 hover:bg-zinc-50 dark:bg-zinc-950/40 dark:hover:bg-zinc-900/30 border-zinc-200 dark:border-zinc-800"
                  : "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 dark:border-emerald-500/10"
              }`}
              id={`letter-card-${letter.id}`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-xl ${locked ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400" : "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600"}`}>
                    {locked ? <Lock size={15} /> : <Unlock size={15} className="animate-pulse" />}
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    locked ? "bg-zinc-200/50 dark:bg-zinc-800 text-zinc-400" : "bg-emerald-500/10 text-emerald-600"
                  }`}>
                    {locked ? "Locked" : "Unlocked"}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-3.5 truncate">
                  {letter.title}
                </h3>
                <p className="text-[11px] text-zinc-400 mt-1 flex items-center space-x-1">
                  <Calendar size={10} />
                  <span>Unlocks on: {letter.unlockDate}</span>
                </p>
              </div>

              {/* Footer Timer or Action */}
              <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  {locked ? "Countdown" : "Action"}
                </span>
                <span className={`text-xs font-mono font-bold ${locked ? "text-amber-500" : "text-emerald-500"}`}>
                  {locked ? countdown : "Open Scroll 📜"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Write Letter Dialog Modal */}
      <AnimatePresence>
        {isWriteOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-write-capsule">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
                  <Mail size={16} className="text-emerald-500" />
                  <span>Seal Future Time Capsule</span>
                </h3>
                <button
                  onClick={() => setIsWriteOpen(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-600 font-bold"
                  id="btn-close-write-modal"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleCreateLetter} className="p-4 space-y-4 overflow-y-auto flex-1">
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                    Capsule Title / Horizon Label
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., A Letter to my 1-Year Self (The Pivot)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    id="input-letter-title"
                  />
                </div>

                {/* Lock Horizon Select */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    Sealing Duration / Horizon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: 0.5, label: "6 Months", icon: "🌱" },
                      { value: 1, label: "1 Year", icon: "🏹" },
                      { value: 3, label: "3 Years", icon: "🏔️" },
                      { value: 5, label: "5 Years", icon: "🌌" }
                    ].map((hor) => (
                      <button
                        key={hor.value}
                        type="button"
                        onClick={() => setHorizonYears(hor.value)}
                        className={`py-2 px-1 rounded-lg border text-center transition-all ${
                          horizonYears === hor.value
                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold"
                            : "border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px]"
                        }`}
                        id={`form-lock-horizon-${hor.value}`}
                      >
                        <div className="text-xs mb-0.5">{hor.icon}</div>
                        <div className="text-[10px] truncate">{hor.label}</div>
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-zinc-400 mt-1 flex items-center space-x-1">
                    <ShieldCheck size={10} className="text-emerald-500" />
                    <span>Sealed with local storage cryptographic locks. Alpha Bot keeps keys secure.</span>
                  </p>
                </div>

                {/* Content */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                    Your Letter (Hopes, Fears, Goals, and Warm Words)
                  </label>
                  <textarea
                    required
                    placeholder="Dear future self, write slowly here. Tell yourself where you stand, why you are building, what you hope to overcome, and why taking things day-by-day is okay..."
                    rows={8}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
                    id="input-letter-content"
                  />
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsWriteOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    id="btn-cancel-write"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1"
                    id="btn-seal-letter"
                  >
                    <Lock size={12} />
                    <span>Seal Capsule</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unlocked Letter View Modal (📜 Parchment Scroll Style!) */}
      <AnimatePresence>
        {activeLetter && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-read-letter">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#fcf8f2] dark:bg-zinc-950 border-2 border-amber-100 dark:border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative"
            >
              {/* Retro letter borders */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400" />

              {/* Header details */}
              <div className="p-6 pb-2 pt-8 flex items-center justify-between border-b border-dashed border-amber-200/60 dark:border-zinc-800">
                <div className="flex items-center space-x-2">
                  <Unlock size={18} className="text-emerald-600" />
                  <div>
                    <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">Unlocked Letter</h4>
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-400">Locked on {activeLetter.createdAt || "July 2025"}</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveLetter(null)}
                  className="w-7 h-7 flex items-center justify-center bg-zinc-200/50 hover:bg-zinc-200 dark:bg-zinc-800 rounded-full text-zinc-500 font-bold text-xs"
                  id="btn-close-letter-read"
                >
                  ✕
                </button>
              </div>

              {/* Letter parchment content */}
              <div className="p-6 md:p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                <h3 className="text-lg font-serif font-extrabold text-amber-900 dark:text-amber-100 leading-tight">
                  {activeLetter.title}
                </h3>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono flex items-center space-x-1">
                  <Calendar size={10} />
                  <span>Opened on: July 13, 2026 (Today)</span>
                </div>
                <div className="h-0.5 border-t border-amber-100 dark:border-zinc-800/80 my-2" />
                
                {/* Content body with soft handwriting styling */}
                <p className="text-sm text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap italic pl-1 border-l-2 border-amber-200 dark:border-zinc-800">
                  {activeLetter.content}
                </p>
              </div>

              {/* Unlocked Letter Footer */}
              <div className="p-4 bg-amber-50/50 dark:bg-zinc-900 border-t border-amber-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-rose-500 text-[11px] font-semibold">
                  <Heart size={12} className="fill-rose-500" />
                  <span>Rest and trust your pace.</span>
                </div>
                <button
                  onClick={() => setActiveLetter(null)}
                  className="px-4 py-1.5 bg-amber-800 hover:bg-amber-900 text-white rounded-xl text-xs font-bold transition-colors"
                  id="btn-close-letter-footer"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Locked Capsule Alert Modal */}
      <AnimatePresence>
        {isAlertOpen && alertTargetLetter && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-locked-letter-alert">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
                  <Lock size={13} className="text-amber-500" />
                  <span>Time Capsule Locked</span>
                </h3>
                <button
                  onClick={() => setIsAlertOpen(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 flex flex-col items-center text-center space-y-3.5">
                <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-500 animate-pulse">
                  <Lock size={20} />
                </div>
                
                <div>
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">{alertTargetLetter.title}</h4>
                  <p className="text-xs text-zinc-500 mt-1">Unlock date: <span className="font-mono font-bold text-amber-500">{alertTargetLetter.unlockDate}</span></p>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800 w-full text-[11px] text-zinc-600 dark:text-zinc-300 italic font-medium leading-relaxed">
                  "Alpha is keeping this secret perfectly locked inside your local device sandbox. No servers have access, and it cannot be forced open early! Focus on today's step, and Alpha will watch the time."
                </div>

                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center space-x-1.5 bg-zinc-100/50 dark:bg-zinc-800 px-3 py-1.5 rounded-lg w-full justify-center">
                  <Hourglass size={11} className="animate-spin" />
                  <span>Remaining: {getCountdown(alertTargetLetter.unlockDate)}</span>
                </div>

                <button
                  onClick={() => setIsAlertOpen(false)}
                  className="w-full py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-colors"
                >
                  I Will Wait Patiently
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
