/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Goal, JournalEntry } from "../types";
import { BookOpen, Calendar, Star, Trash2, Plus, Filter, MessageSquare, Check, X, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface JournalViewProps {
  entries: JournalEntry[];
  goals: Goal[];
  onAddEntry: (entry: Omit<JournalEntry, "id" | "createdAt">) => void;
  onDeleteEntry: (id: string) => void;
}

export default function JournalView({ entries, goals, onAddEntry, onDeleteEntry }: JournalViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [filterGoalId, setFilterGoalId] = useState<string>("all");

  // Form State
  const [title, setTitle] = useState("");
  const [goalId, setGoalId] = useState("general");
  const [content, setContent] = useState("");
  const [moodRating, setMoodRating] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onAddEntry({
      title: title.trim(),
      goalId,
      content: content.trim(),
      moodRating
    });

    // Reset Form
    setTitle("");
    setGoalId("general");
    setContent("");
    setMoodRating(3);
    setIsAdding(false);
  };

  const getMoodEmoji = (rating: number) => {
    switch (rating) {
      case 1: return { icon: "😭", label: "Overwhelmed / High Anxiety" };
      case 2: return { icon: "🙁", label: "Anxious / Lost stride" };
      case 3: return { icon: "😐", label: "Quiet / Rest state" };
      case 4: return { icon: "🙂", label: "Gently Focused" };
      case 5: return { icon: "🤩", label: "Calm Trajectory Peak" };
      default: return { icon: "😐", label: "Neutral" };
    }
  };

  const filteredEntries = entries.filter((entry) => {
    if (filterGoalId === "all") return true;
    return entry.goalId === filterGoalId;
  });

  // Sort latest first
  const sortedEntries = [...filteredEntries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-4" id="journal-view-container">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 sm:px-0">
        <div>
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
            <BookOpen size={16} className="text-emerald-500" />
            <span>Reflection Journal</span>
          </h2>
          <p className="text-[11px] text-zinc-400">
            Link reflections to your cascade
          </p>
        </div>

        {/* Floating Add Trigger */}
        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`flex items-center space-x-1 px-2 py-1.5 rounded-lg text-[11px] font-bold shadow-xs transition-all self-start sm:self-auto ${
            isAdding
              ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              : "bg-emerald-500 hover:bg-emerald-600 text-white"
          }`}
          id="btn-toggle-add-journal"
        >
          {isAdding ? <X size={11} /> : <Plus size={11} />}
          <span>{isAdding ? "Close" : "Reflect"}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm"
            id="journal-add-form-wrapper"
          >
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                Write a Reflection Entry
              </h3>

              {/* Title Input */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">
                  Entry Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Embracing Jetpack Compose micro-curves..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  id="journal-input-title"
                />
              </div>

              {/* Goal Link Dropdown */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">
                  Link to Milestone/Goal
                </label>
                <select
                  value={goalId}
                  onChange={(e) => setGoalId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold focus:outline-none focus:border-emerald-500 text-zinc-700 dark:text-zinc-300"
                  id="journal-input-goal"
                >
                  <option value="general">General Reflection (Unlinked)</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      [{g.timeHorizon}] {g.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Content Textarea */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">
                  What's on your mind? (Struggles, solutions, pivot alignment)
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Write your honest, non-linear thoughts here. There's no pressure to be perfectly productive..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold focus:outline-none focus:border-emerald-500 leading-relaxed"
                  id="journal-input-content"
                />
              </div>

              {/* Mood Rating System */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1.5">
                  Anxiety / Trajectory State
                </label>
                <div className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-150 dark:border-zinc-850">
                  <div className="flex space-x-1.5">
                    {[1, 2, 3, 4, 5].map((rating) => {
                      const mood = getMoodEmoji(rating);
                      return (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setMoodRating(rating)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-md transition-all ${
                            moodRating === rating
                              ? "bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 scale-110 shadow-xs"
                              : "opacity-45 hover:opacity-100"
                          }`}
                          title={mood.label}
                        >
                          {mood.icon}
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-6 border-l border-zinc-200 dark:border-zinc-800 mx-2" />
                  <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                    {getMoodEmoji(moodRating).label}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 shadow-xs"
                id="journal-btn-submit"
              >
                <Check size={13} strokeWidth={2.5} />
                <span>Lock Reflection in Vault</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goal Filter controls */}
      <div className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-900/40 p-2.5 rounded-2xl border border-zinc-150 dark:border-zinc-800/80">
        <Filter size={13} className="text-zinc-400" />
        <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wide select-none">
          Filter:
        </span>
        <select
          value={filterGoalId}
          onChange={(e) => setFilterGoalId(e.target.value)}
          className="flex-1 bg-transparent text-xs font-semibold focus:outline-none text-zinc-700 dark:text-zinc-300 cursor-pointer"
          id="journal-filter-select"
        >
          <option value="all">All Journal Vault Entries</option>
          <option value="general">General (Unlinked) Reflections</option>
          {goals.map((g) => (
            <option key={g.id} value={g.id}>
              [{g.timeHorizon}] {g.title}
            </option>
          ))}
        </select>
      </div>

      {/* Journal Entry List */}
      <div className="space-y-3" id="journal-entries-list">
        {sortedEntries.length > 0 ? (
          sortedEntries.map((entry) => {
            const linkedGoal = goals.find((g) => g.id === entry.goalId);
            const mood = getMoodEmoji(entry.moodRating);
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-4 shadow-2xs relative hover:shadow-xs transition-shadow flex flex-col justify-between"
                id={`journal-card-${entry.id}`}
              >
                <div>
                  {/* Top line with date & delete */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                      <Calendar size={11} />
                      <span>
                        {new Date(entry.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>

                    <button
                      onClick={() => onDeleteEntry(entry.id)}
                      className="text-zinc-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                      title="Delete entry"
                      id={`journal-btn-delete-${entry.id}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  {/* Title & Mood */}
                  <div className="flex items-start justify-between gap-2.5 mb-2.5">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-snug">
                      {entry.title}
                    </h4>
                    <span
                      className="text-md select-none leading-none shrink-0"
                      title={mood.label}
                    >
                      {mood.icon}
                    </span>
                  </div>

                  {/* Linked goal tag */}
                  {linkedGoal ? (
                    <div className="mb-3 inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[9px] font-bold text-zinc-500 dark:text-zinc-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Milestone:</span>
                      <span className="truncate max-w-[150px]">{linkedGoal.title}</span>
                    </div>
                  ) : (
                    <div className="mb-3 inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[9px] font-bold text-zinc-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                      <span>General Reflection</span>
                    </div>
                  )}

                  {/* Content paragraph */}
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 font-medium whitespace-pre-wrap">
                    {entry.content}
                  </p>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-4">
            <div className="w-9 h-9 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mx-auto mb-3">
              <FileText size={16} />
            </div>
            <p className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
              Your Reflection Journal is empty
            </p>
            <p className="text-[10px] text-zinc-400 mt-1 max-w-[200px] mx-auto leading-relaxed">
              When thoughts get overwhelming, writing them down brings external order and quiet peace. Click "Reflect" to start.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
