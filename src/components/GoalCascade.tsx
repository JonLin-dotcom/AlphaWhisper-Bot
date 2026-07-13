/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Goal, TimeHorizon, GoalCategory } from "../types";
import { Plus, ChevronDown, ChevronRight, Target, Link, Calendar, Trash2, Award, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GoalCascadeProps {
  goals: Goal[];
  onAddGoal: (goal: Omit<Goal, "id" | "createdAt" | "progress">) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateGoalProgress: (id: string, progress: number) => void;
  isPremium: boolean;
}

const CATEGORIES: GoalCategory[] = ["Career", "Academic", "Health", "Creation", "Personal"];

const HORIZONS: { value: TimeHorizon; label: string; duration: string; icon: string }[] = [
  { value: "5-year", label: "5-Year Dreams", duration: "Macro Vision", icon: "🌌" },
  { value: "3-year", label: "3-Year Landmarks", duration: "Strategic Direction", icon: "🏔️" },
  { value: "1-year", label: "1-Year Objectives", duration: "Yearly Milestones", icon: "🏹" },
  { value: "6-month", label: "6-Month Paths", duration: "Mid-Term Projects", icon: "🗺️" },
  { value: "3-month", label: "3-Month Sprints", duration: "Quarterly Targets", icon: "⏱️" },
  { value: "1-month", label: "1-Month Steps", duration: "Immediate Focus", icon: "🌱" }
];

export default function GoalCascade({
  goals,
  onAddGoal,
  onDeleteGoal,
  onUpdateGoalProgress,
  isPremium
}: GoalCascadeProps) {
  const [activeHorizonTab, setActiveHorizonTab] = useState<TimeHorizon>("1-year");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [expandedGoals, setExpandedGoals] = useState<Record<string, boolean>>({
    // Seed with true for common parent ids
  });

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>("1-month");
  const [category, setCategory] = useState<GoalCategory>("Career");
  const [parentId, setParentId] = useState<string>("");
  const [customColor, setCustomColor] = useState("emerald");

  // Premium goal limit checks
  const longTermGoalsCount = goals.filter(
    (g) => g.timeHorizon === "5-year" || g.timeHorizon === "3-year"
  ).length;
  
  const totalGoalsCount = goals.length;
  const isGoalLimitReached = !isPremium && longTermGoalsCount >= 2;

  const toggleExpand = (goalId: string) => {
    setExpandedGoals((prev) => ({ ...prev, [goalId]: !prev[goalId] }));
  };

  // Get parent candidates from the horizon tier above the selected one
  const getParentCandidates = (horizon: TimeHorizon): Goal[] => {
    switch (horizon) {
      case "1-month":
        return goals.filter((g) => g.timeHorizon === "3-month" || g.timeHorizon === "6-month");
      case "3-month":
        return goals.filter((g) => g.timeHorizon === "6-month" || g.timeHorizon === "1-year");
      case "6-month":
        return goals.filter((g) => g.timeHorizon === "1-year" || g.timeHorizon === "3-year");
      case "1-year":
        return goals.filter((g) => g.timeHorizon === "3-year" || g.timeHorizon === "5-year");
      case "3-year":
        return goals.filter((g) => g.timeHorizon === "5-year");
      case "5-year":
      default:
        return []; // Top level, no parents
    }
  };

  const handleHorizonChange = (h: TimeHorizon) => {
    setTimeHorizon(h);
    // Auto-select a suitable parent if available
    const parents = getParentCandidates(h);
    if (parents.length > 0) {
      setParentId(parents[0].id);
    } else {
      setParentId("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (isGoalLimitReached && (timeHorizon === "5-year" || timeHorizon === "3-year")) {
      alert("Free tier is limited to 2 long-term (3-year or 5-year) goals. Unlock Alpha Premium in the Bot Lab for infinite cascading!");
      return;
    }

    onAddGoal({
      title,
      description,
      timeHorizon,
      parentId: parentId || null,
      category,
      color: customColor
    });

    // Reset Form
    setTitle("");
    setDescription("");
    setParentId("");
    setIsAddModalOpen(false);
  };

  // Helper: Find child goals
  const getChildGoals = (id: string) => {
    return goals.filter((g) => g.parentId === id);
  };

  // Render tree recursively
  const renderGoalNode = (goal: Goal, depth = 0) => {
    const children = getChildGoals(goal.id);
    const isExpanded = !!expandedGoals[goal.id];
    const categoryColors = {
      Career: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
      Academic: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
      Health: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
      Creation: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
      Personal: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
    }[goal.category];

    // Card border gradient colors
    const borderAccent = {
      emerald: "border-l-emerald-500",
      indigo: "border-l-indigo-500",
      rose: "border-l-rose-500",
      violet: "border-l-violet-500",
      amber: "border-l-amber-500"
    }[goal.color] || "border-l-emerald-500";

    return (
      <div key={goal.id} className="mb-3" style={{ paddingLeft: `${depth * 16}px` }}>
        <div
          className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 border-l-4 ${borderAccent} rounded-xl p-4 transition-all hover:shadow-xs`}
          id={`goal-card-${goal.id}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-2.5">
              {children.length > 0 ? (
                <button
                  onClick={() => toggleExpand(goal.id)}
                  className="mt-0.5 p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
                  id={`btn-expand-${goal.id}`}
                >
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
              ) : (
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400">
                  <Target size={14} />
                </div>
              )}
              
              <div>
                <div className="flex items-center space-x-2 flex-wrap">
                  <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">{goal.title}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${categoryColors}`}>
                    {goal.category}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                    {goal.timeHorizon}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{goal.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => onDeleteGoal(goal.id)}
                className="p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                title="Remove Goal"
                id={`btn-delete-goal-${goal.id}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Linking Info */}
          {goal.parentId && (
            <div className="mt-2.5 flex items-center space-x-1 text-[10px] font-medium text-zinc-400">
              <Link size={10} className="text-zinc-300 dark:text-zinc-700" />
              <span>Supports Parent:</span>
              <span className="text-zinc-600 dark:text-zinc-300 italic truncate max-w-[200px]">
                {goals.find((g) => g.id === goal.parentId)?.title || "Unknown Goal"}
              </span>
            </div>
          )}

          {/* Progress Bar */}
          <div className="mt-3 flex items-center space-x-3">
            <div className="flex-1 bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className={`h-full ${
                  goal.progress >= 100
                    ? "bg-emerald-500"
                    : goal.color === "rose"
                    ? "bg-rose-500"
                    : goal.color === "violet"
                    ? "bg-violet-500"
                    : goal.color === "indigo"
                    ? "bg-indigo-500"
                    : goal.color === "amber"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${goal.progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-[11px] font-mono font-bold text-zinc-600 dark:text-zinc-300">
                {Math.round(goal.progress)}%
              </span>
              {goal.progress >= 100 && (
                <Award size={12} className="text-amber-500" />
              )}
            </div>
          </div>

          {/* Manual slider if no children are active, allowing granular control */}
          {children.length === 0 && (
            <div className="mt-3 pt-2.5 border-t border-dashed border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
              <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                Adjust Progress
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={goal.progress}
                onChange={(e) => onUpdateGoalProgress(goal.id, parseInt(e.target.value))}
                className="w-32 accent-emerald-500 h-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 cursor-pointer"
                id={`slider-${goal.id}`}
              />
            </div>
          )}
        </div>

        {/* Render children recursively */}
        <AnimatePresence>
          {isExpanded && children.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-dashed border-zinc-200 dark:border-zinc-800 ml-4 pl-1"
            >
              {children.map((child) => renderGoalNode(child, depth + 1))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="p-1 space-y-5" id="goal-cascade-container">
      {/* Header Panel */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
            <Target size={16} className="text-emerald-500" />
            <span>Cascading Dreams</span>
          </h2>
          <p className="text-[11px] text-zinc-400">
            Link small steps to grand visions
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="p-1.5 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-transform hover:scale-105 flex items-center space-x-1 text-[11px] font-semibold"
          id="btn-add-goal-modal"
        >
          <Plus size={12} />
          <span className="hidden sm:inline">Add Goal</span>
        </button>
      </div>

      {/* Free tier notification badge */}
      {!isPremium && (
        <div className="bg-amber-500/5 dark:bg-amber-500/5 border border-amber-500/10 dark:border-amber-500/10 rounded-xl p-2.5 flex items-start space-x-2">
          <Zap size={13} className="text-amber-500 mt-0.5 flex-shrink-0 animate-pulse" />
          <div className="text-[10px] text-zinc-500 leading-normal">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Free Tier:</span> {longTermGoalsCount}/2 long-term goals. Unlock <span className="font-semibold text-emerald-500">Premium</span> for unlimited cascades.
          </div>
        </div>
      )}

      {/* Time Horizons Horizon Slider / Grid Tabs */}
      <div className="bg-zinc-50 dark:bg-zinc-950 p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto scrollbar-none flex space-x-1">
        {HORIZONS.map((tab) => {
          const isActive = activeHorizonTab === tab.value;
          const tabGoals = goals.filter((g) => g.timeHorizon === tab.value);
          return (
            <button
              key={tab.value}
              onClick={() => setActiveHorizonTab(tab.value)}
              className={`flex-shrink-0 px-3 py-2 rounded-lg text-left transition-all ${
                isActive
                  ? "bg-white dark:bg-zinc-900 shadow-xs border border-zinc-200/50 dark:border-zinc-800/80 text-emerald-600 dark:text-emerald-400 font-semibold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/40"
              }`}
              id={`tab-horizon-${tab.value}`}
            >
              <div className="flex items-center space-x-1.5">
                <span className="text-xs">{tab.icon}</span>
                <span className="text-xs whitespace-nowrap">{tab.label.split(" ")[0]}</span>
                <span className="text-[10px] bg-zinc-200/60 dark:bg-zinc-800/80 px-1.5 py-0.2 rounded-full font-bold text-zinc-500 dark:text-zinc-400">
                  {tabGoals.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Cascade Render View */}
      <div className="space-y-3 min-h-[180px]">
        {goals.filter((g) => g.timeHorizon === activeHorizonTab && !g.parentId).length === 0 &&
        goals.filter((g) => g.timeHorizon === activeHorizonTab).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center bg-zinc-50/50 dark:bg-zinc-900/20 border border-dashed border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6">
            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/50 flex items-center justify-center text-zinc-400 mb-3">
              <Target size={18} />
            </div>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              No goals set for this horizon yet
            </p>
            <p className="text-xs text-zinc-400 mt-1 max-w-[240px] leading-relaxed">
              Every giant redwood tree begins as a single comforting seed. Tap 'Add Goal' to set your milestone.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Render top-level goals for this horizon */}
            {goals
              .filter((g) => g.timeHorizon === activeHorizonTab)
              .map((goal) => {
                // If it has a parent, we might still render it here if the user selected that horizon,
                // but usually we display the full recursive cascade from the parent!
                // To keep the layout clean, let's render it if it has no parent or if its parent is not in the current view
                return renderGoalNode(goal, 0);
              })}
          </div>
        )}
      </div>

      {/* Beautiful Create Goal Dialog Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-add-goal">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
                  <Target size={16} className="text-emerald-500" />
                  <span>Configure Lifepath Goal</span>
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-600 font-bold"
                  id="btn-close-goal-modal"
                >
                  ✕
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                {/* Time Horizon Slider Selector */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    Time Horizon
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {HORIZONS.map((h) => (
                      <button
                        key={h.value}
                        type="button"
                        onClick={() => handleHorizonChange(h.value)}
                        className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                          timeHorizon === h.value
                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold"
                            : "border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]"
                        }`}
                        id={`form-horizon-${h.value}`}
                      >
                        <div className="text-xs">{h.icon}</div>
                        <div className="text-[10px] whitespace-nowrap">{h.label.split(" ")[0]}</div>
                      </button>
                    ))}
                  </div>
                  {isGoalLimitReached && (timeHorizon === "5-year" || timeHorizon === "3-year") && (
                    <div className="mt-2 text-[10px] text-amber-500 font-medium flex items-center space-x-1">
                      <span>⚠️ Macro goal limit reached. Subscription required.</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Become an Independent Creator"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    id="input-goal-title"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                    Vision & Details
                  </label>
                  <textarea
                    placeholder="Describe what success looks like or the mindset behind it..."
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    id="input-goal-desc"
                  />
                </div>

                {/* Parent Linkage */}
                {getParentCandidates(timeHorizon).length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1 flex items-center space-x-1">
                      <Link size={10} />
                      <span>Link to Upper Vision (Cascade)</span>
                    </label>
                    <select
                      value={parentId}
                      onChange={(e) => setParentId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                      id="select-goal-parent"
                    >
                      <option value="">-- Support No Direct Parent --</option>
                      {getParentCandidates(timeHorizon).map((p) => (
                        <option key={p.id} value={p.id}>
                          [{p.timeHorizon.toUpperCase()}] {p.title}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      Linking makes sure today's micro progress ticks your larger milestones forward!
                    </p>
                  </div>
                )}

                {/* Category & Accent Color */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                      Life Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as GoalCategory)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                      id="select-goal-category"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                      Card Theme
                    </label>
                    <div className="flex items-center space-x-1.5 h-9">
                      {["emerald", "indigo", "rose", "violet", "amber"].map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setCustomColor(col)}
                          className={`w-5 h-5 rounded-full border transition-all ${
                            customColor === col ? "ring-2 ring-emerald-500 scale-110" : "opacity-80"
                          } ${
                            col === "emerald"
                              ? "bg-emerald-500 border-emerald-600"
                              : col === "indigo"
                              ? "bg-indigo-500 border-indigo-600"
                              : col === "rose"
                              ? "bg-rose-500 border-rose-600"
                              : col === "violet"
                              ? "bg-violet-500 border-violet-600"
                              : "bg-amber-500 border-amber-600"
                          }`}
                          id={`color-picker-${col}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    id="btn-cancel-goal"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                    id="btn-submit-goal"
                  >
                    Confirm Goal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
