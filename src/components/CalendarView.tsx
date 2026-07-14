/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CheckIn, Goal } from "../types";
import { Calendar as CalendarIcon, ShieldAlert, Heart, Zap, Sparkles, Check, ChevronLeft, ChevronRight, MessageSquareHeart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CalendarViewProps {
  checkIns: CheckIn[];
  goals: Goal[];
  onToggleCheckIn: (date: string, goalId: string, notes?: string) => void;
  onApplyRecharge: (date: string) => void;
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
}

const getTodayStr = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export default function CalendarView({
  checkIns,
  goals,
  onToggleCheckIn,
  onApplyRecharge,
  selectedDate,
  onSelectDate
}: CalendarViewProps) {
  // Real-time dynamic year and month initialization
  const todayDate = new Date();
  const [currentYear, setCurrentYear] = useState(todayDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(todayDate.getMonth());

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Get number of days in current month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday, 1 = Monday...)
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  // Month navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Formatting helper YYYY-MM-DD
  const formatDateString = (day: number) => {
    const mm = String(currentMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${currentYear}-${mm}-${dd}`;
  };

  // Check state of a specific day
  const getDayState = (dayDate: string) => {
    const dayCheckIns = checkIns.filter((c) => c.date === dayDate);
    if (dayCheckIns.length === 0) return { exists: false, completed: false, recharged: false };
    
    const completed = dayCheckIns.some((c) => c.completed);
    const recharged = dayCheckIns.some((c) => c.recharged);
    return { exists: true, completed, recharged, items: dayCheckIns };
  };

  // Calculate Streaks
  const calculateStreak = () => {
    let currentStreak = 0;
    const sortedDates = [...new Set(checkIns.map((c) => c.date))].sort().reverse();
    
    // Today's date from getTodayStr
    const todayStr = getTodayStr();
    let testDate = new Date();

    // If no check-ins at all
    if (checkIns.length === 0) return 0;

    // Run back from today to find contiguous check-ins (completed or recharged)
    while (true) {
      const yyyy = testDate.getFullYear();
      const mm = String(testDate.getMonth() + 1).padStart(2, "0");
      const dd = String(testDate.getDate()).padStart(2, "0");
      const testStr = `${yyyy}-${mm}-${dd}`;

      const dayCheckIns = checkIns.filter((c) => c.date === testStr);
      const isOk = dayCheckIns.length > 0 && dayCheckIns.some((c) => c.completed || c.recharged);

      // We allow checking yesterday if they didn't check in today yet, so let's check yesterday on first iteration
      if (!isOk) {
        if (testStr === todayStr) {
          // Check yesterday as well
          testDate.setDate(testDate.getDate() - 1);
          continue;
        }
        break;
      }

      currentStreak++;
      testDate.setDate(testDate.getDate() - 1);
    }

    return currentStreak;
  };

  const activeStreak = calculateStreak();

  // Active check-in for selected day
  const selectedDateState = getDayState(selectedDate);
  const oneMonthGoals = goals.filter((g) => g.timeHorizon === "1-month");

  // Show Streak protection dialog state
  const [rechargeTargetDate, setRechargeTargetDate] = useState<string | null>(null);

  const triggerRechargePrompt = (dateStr: string) => {
    setRechargeTargetDate(dateStr);
  };

  const handleApplyRechargeAction = () => {
    if (rechargeTargetDate) {
      onApplyRecharge(rechargeTargetDate);
      setRechargeTargetDate(null);
    }
  };

  return (
    <div className="p-0 sm:p-1 space-y-4 sm:space-y-5" id="calendar-view-container">
      {/* Calendar Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 sm:px-0">
        <div>
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center space-x-1.5">
            <CalendarIcon size={16} className="text-emerald-500" />
            <span>Smart Calendar</span>
          </h2>
          <p className="text-[11px] text-zinc-400">
            Consistency tracker, free of check-in stress
          </p>
        </div>

        {/* Streak & Fuel Widget */}
        <div className="flex items-center space-x-2.5 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 self-start sm:self-auto" id="streak-widget">
          <div className="flex items-center space-x-1">
            <Zap size={14} className={`${activeStreak > 0 ? "text-amber-500 animate-pulse" : "text-zinc-400"}`} />
            <div>
              <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider leading-none">Streak</div>
              <div className="text-xs font-extrabold font-mono text-zinc-800 dark:text-zinc-100">{activeStreak} Days</div>
            </div>
          </div>
          <div className="h-5 border-l border-zinc-200 dark:border-zinc-800" />
          <div className="flex items-center space-x-1">
            <Heart size={13} className="text-rose-400" />
            <div>
              <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider leading-none">Recharges</div>
              <div className="text-xs font-extrabold font-mono text-zinc-800 dark:text-zinc-100">
                {checkIns.filter((c) => c.recharged).length} Used
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Calendar Left, Details Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5" id="calendar-grid">
        {/* Calendar Core (7 cols) */}
        <div className="md:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-2.5 sm:p-4 shadow-2xs">
          {/* Month Selector */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <div className="flex space-x-1">
              <button
                onClick={prevMonth}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500"
                id="btn-prev-month"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500"
                id="btn-next-month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span key={i} className="text-[10px] font-bold text-zinc-400 select-none">
                {d}
              </span>
            ))}
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {/* Empty slots for first week */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {/* Actual Month Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = formatDateString(day);
              const isSelected = dateStr === selectedDate;
              const { exists, completed, recharged } = getDayState(dateStr);
              
              // Highlight today dynamically
              const isToday = dateStr === getTodayStr();

              // Check if day is before today (timezone safe string comparison)
              const isPast = dateStr < getTodayStr();

              // Determine Day Colors and Styling
              let dayStyles = "bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 border border-transparent";
              let textStyles = "text-zinc-700 dark:text-zinc-300";
              let iconElement = null;

              if (completed && !recharged) {
                // Completed Check-in (Green/Emerald)
                dayStyles = "bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30";
                textStyles = "text-emerald-700 dark:text-emerald-400 font-extrabold";
                iconElement = (
                  <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-500 animate-fade-in" />
                );
              } else if (recharged) {
                // Streak Protected / Recharged Day (Glowing Amber)
                dayStyles = "bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/40 shadow-inner";
                textStyles = "text-amber-700 dark:text-amber-400 font-extrabold";
                iconElement = (
                  <div className="absolute bottom-1 right-1 w-2.5 h-2.5 flex items-center justify-center bg-amber-500 rounded-full animate-pulse">
                    <Zap size={6} className="text-white fill-white" />
                  </div>
                );
              } else if (isPast && !exists) {
                // Past Uncompleted Day (Rest Day Candidate - Comfortable Sage/Gray Outline)
                dayStyles = "bg-zinc-50/40 hover:bg-zinc-100 border border-dashed border-zinc-200 dark:border-zinc-800";
                textStyles = "text-zinc-400 dark:text-zinc-600";
              }

              if (isToday) {
                dayStyles += " ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-zinc-900";
              }

              if (isSelected) {
                dayStyles += " border-zinc-700 dark:border-zinc-300";
              }

              return (
                <button
                  key={`day-${day}`}
                  onClick={() => {
                    onSelectDate(dateStr);
                    // If it's a past uncompleted day, encourage applying streak protection
                    if (isPast && !exists) {
                      triggerRechargePrompt(dateStr);
                    }
                  }}
                  className={`aspect-square relative rounded-xl flex flex-col items-center justify-center p-1 transition-all ${dayStyles}`}
                  id={`day-btn-${dateStr}`}
                >
                  <span className={`text-xs ${textStyles}`}>{day}</span>
                  {iconElement}
                </button>
              );
            })}
          </div>

          {/* Calendar legend */}
          <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-center space-x-4 text-[10px] text-zinc-400 font-medium">
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Checked In</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Alpha Recharge</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-zinc-300" />
              <span>Rest Day</span>
            </div>
          </div>
        </div>

        {/* Day Details Pane (5 cols) */}
        <div className="md:col-span-5 flex flex-col justify-between bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-2xs">
          <div className="space-y-4">
            {/* Header */}
            <div className="border-b border-zinc-200 dark:border-zinc-800/80 pb-2.5 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  Schedule Details
                </h3>
                <div className="text-sm font-extrabold text-zinc-800 dark:text-zinc-100 mt-0.5">
                  {selectedDate === getTodayStr() ? `Today, ${new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}` : selectedDate}
                </div>
              </div>
              {selectedDate === getTodayStr() && (
                <span className="text-[9px] px-2 py-0.5 rounded-md font-mono bg-emerald-500/10 text-emerald-600 font-bold uppercase animate-pulse">
                  Active
                </span>
              )}
            </div>

            {/* List of check-ins for the selected date */}
            <div className="space-y-3 min-h-[140px]">
              {selectedDateState.exists ? (
                selectedDateState.items?.map((item) => {
                  const connectedGoal = goals.find((g) => g.id === item.goalId);
                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-3 shadow-2xs flex items-start space-x-3"
                    >
                      <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center ${
                        item.recharged
                          ? "bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                      }`}>
                        {item.recharged ? <Zap size={11} className="fill-amber-500 text-amber-500" /> : <Check size={11} strokeWidth={3} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {item.notes || "Goal check-in complete!"}
                        </div>
                        {connectedGoal && (
                          <div className="text-[10px] text-zinc-400 mt-1 flex items-center space-x-1">
                            <span className="font-semibold">{connectedGoal.title}</span>
                            <span>({connectedGoal.timeHorizon})</span>
                          </div>
                        )}
                        <div className="text-[9px] font-mono font-semibold text-emerald-500 mt-1 flex items-center space-x-0.5">
                          <span>Impact: +{item.impact}% to yearly cascade</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
                  <div className="w-8 h-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mx-auto mb-2">
                    <MessageSquareHeart size={14} />
                  </div>
                  <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    No active check-ins recorded
                  </p>
                  <p className="text-[10px] text-zinc-400 mt-1 max-w-[160px] mx-auto leading-relaxed">
                    A peaceful day to reset the mind and build energy for the next sprint.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Check-In Form (Only for Today or Active Selection) */}
          {oneMonthGoals.length > 0 && selectedDate === getTodayStr() && (
            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800/80">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Record Micro-Habit Check-In
              </label>
              <div className="space-y-2">
                {oneMonthGoals.map((g) => {
                  const isDone = checkIns.some((c) => c.date === selectedDate && c.goalId === g.id && c.completed);
                  return (
                    <button
                      key={g.id}
                      onClick={() => onToggleCheckIn(selectedDate, g.id, `Completed: ${g.title}`)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                        isDone
                          ? "bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-semibold"
                          : "bg-white dark:bg-zinc-900 hover:bg-zinc-100 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                      }`}
                      id={`check-goal-btn-${g.id}`}
                    >
                      <span className="truncate pr-4">{g.title}</span>
                      <div className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center ${
                        isDone ? "bg-emerald-500 border-emerald-600 text-white" : "border-zinc-300"
                      }`}>
                        {isDone && <Check size={10} strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Comforting Streak Protection / Energy Recharge Prompt */}
      <AnimatePresence>
        {rechargeTargetDate && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-recharge-streak">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              {/* Image banner or cute vector stage */}
              <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-6 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-md mb-3 animate-bounce">
                  <Heart size={22} className="text-rose-500 fill-rose-500" />
                </div>
                <h3 className="text-base font-extrabold text-zinc-900 leading-none">
                  Alpha's Streak Sanctuary
                </h3>
                <p className="text-[11px] text-zinc-800 font-semibold mt-1.5 uppercase tracking-wide">
                  Graceful Streak Protection
                </p>
              </div>

              {/* Speech bubble copy */}
              <div className="p-4 space-y-4">
                <div className="bg-zinc-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800/80 relative">
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium italic">
                    "Take a slow breath, my friend. Rest is an essential coordinate of long-term planning, not a system failure. Alpha has preserved your streak energy here. Let's recharge this day together!"
                  </p>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-1.5 text-right">— Alpha Bot</span>
                </div>

                <div className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">
                  Applying an <span className="font-bold text-amber-500">Energy Recharge</span> converts <span className="font-semibold text-zinc-700 dark:text-zinc-300">{rechargeTargetDate}</span> into a protected day, restoring your contiguous active streak instantly.
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                  <button
                    onClick={() => setRechargeTargetDate(null)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-700"
                    id="btn-recharge-decline"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleApplyRechargeAction}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs"
                    id="btn-recharge-accept"
                  >
                    <Zap size={13} className="fill-zinc-950 text-zinc-950" />
                    <span>Apply Recharge ⚡</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
