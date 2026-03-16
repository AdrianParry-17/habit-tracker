"use client";

import { FormEvent, useEffect, useState } from "react";
import { 
  Plus, Trash2, CheckCircle2, Circle, Flame, CalendarDays, Cpu, 
  LayoutDashboard, BarChart3, Activity, Settings, Zap 
} from "lucide-react";
import { format, isSameDay, eachDayOfInterval, subDays, startOfToday } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Habit = {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[]; // ISODate strings
};

export default function Home() {
  const [habitName, setHabitName] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Today representation for checks
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("habit-tracker-data");
    if (saved) {
      try {
        setHabits(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse local storage", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever habits change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("habit-tracker-data", JSON.stringify(habits));
    }
  }, [habits, isLoaded]);

  const handleAddHabit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = habitName.trim();

    if (!trimmedName) return;

    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name: trimmedName,
      createdAt: new Date().toISOString(),
      completedDates: [],
    };

    setHabits((current) => [newHabit, ...current]);
    setHabitName("");
  };

  const toggleHabit = (id: string) => {
    setHabits((currentHabits) =>
      currentHabits.map((habit) => {
        if (habit.id === id) {
          const isDoneToday = habit.completedDates.includes(todayStr);
          const newDates = isDoneToday
            ? habit.completedDates.filter((date) => date !== todayStr)
            : [...habit.completedDates, todayStr];
          
          return { ...habit, completedDates: newDates };
        }
        return habit;
      }),
    );
  };

  const deleteHabit = (id: string) => {
    setHabits((current) => current.filter((habit) => habit.id !== id));
  };

  const calculateStreak = (completedDates: string[]) => {
    if (completedDates.length === 0) return 0;
    
    let streak = 0;
    let checkDate = new Date();
    
    while (true) {
      const dateStr = format(checkDate, "yyyy-MM-dd");
      if (completedDates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (isSameDay(checkDate, today) && streak === 0) {
           checkDate.setDate(checkDate.getDate() - 1);
           const yesterdayStr = format(checkDate, "yyyy-MM-dd");
           if (completedDates.includes(yesterdayStr)) {
             streak++;
             checkDate.setDate(checkDate.getDate() - 1);
             continue;
           }
        }
        break;
      }
    }
    return streak;
  };

  if (!isLoaded) return null;

  const habitsDoneToday = habits.filter((h) => h.completedDates.includes(todayStr)).length;
  const progressPercent = habits.length > 0 ? Math.round((habitsDoneToday / habits.length) * 100) : 0;

  // Heatmap generation logic
  const getHeatmapData = () => {
    const todayDate = startOfToday();
    const days = eachDayOfInterval({
      start: subDays(todayDate, 29), // Last 30 days
      end: todayDate
    });

    return days.map(day => {
      const dateStr = format(day, "yyyy-MM-dd");
      const completedCount = habits.filter(h => h.completedDates.includes(dateStr)).length;
      let intensity = 0;
      if (habits.length > 0) {
        const ratio = completedCount / habits.length;
        if (ratio === 0) intensity = 0;
        else if (ratio < 0.5) intensity = 1;
        else if (ratio < 1) intensity = 2;
        else intensity = 3;
      } else {
        intensity = 0;
      }
      return { date: day, dateStr, intensity };
    });
  };

  const heatmapDays = getHeatmapData();
  const totalCompletions = habits.reduce((acc, habit) => acc + habit.completedDates.length, 0);
  const globalStreak = habits.length > 0 ? Math.max(...habits.map(h => calculateStreak(h.completedDates))) : 0;

  return (
    <main className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-12 sm:py-12 pb-24 sm:pb-12 h-screen">
      {/* Decorative ambient glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[500px] w-full max-w-4xl rounded-full bg-cyan-500/5 blur-[120px]" />
      
      <div className="mx-auto w-full max-w-5xl relative z-10">
        
        {/* Header Section */}
        <header className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
                <span className="sm:hidden text-cyan-500"><Cpu className="h-8 w-8" /></span>
                System.Dashboard
              </h1>
              <p className="mt-2 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" />
                {format(today, "yyyy.MM.dd")} • STATUS: ONLINE
              </p>
            </div>
            
            {/* Quick Stats Banner */}
            <div className="flex gap-4 rounded-2xl border border-slate-800/60 bg-slate-900/40 p-4 backdrop-blur-sm">
              <div className="flex flex-col px-2">
                <span className="font-mono text-xs text-slate-500">ROUTINES</span>
                <span className="font-mono text-xl text-slate-200">{habits.length}</span>
              </div>
              <div className="w-px bg-slate-800" />
              <div className="flex flex-col px-2">
                <span className="font-mono text-xs text-slate-500">COMPLETED</span>
                <span className="font-mono text-xl text-slate-200">{totalCompletions}</span>
              </div>
              <div className="w-px bg-slate-800" />
              <div className="flex flex-col px-2">
                <span className="font-mono text-xs text-slate-500">MAX_STREAK</span>
                <span className="font-mono text-xl text-cyan-400 flex items-center gap-1">
                  <Flame className="h-4 w-4" /> {globalStreak}
                </span>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            
            {/* Left Column: Heatmap & Add Form */}
            <div className="flex flex-col gap-8 lg:col-span-2">
              
              {/* Activity Heatmap */}
              <div className="rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-mono text-sm text-slate-400">
                    <Activity className="h-4 w-4 text-cyan-500" /> 30-DAY_ACTIVITY
                  </h2>
                  {habits.length > 0 && (
                    <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-cyan-500/20">
                      {progressPercent}% TODAY
                    </span>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {heatmapDays.map((day, i) => (
                    <div
                      key={day.dateStr}
                      title={`${day.dateStr}`}
                      className={cn(
                        "h-3 w-3 sm:h-4 sm:w-4 rounded-[2px] transition-colors",
                        day.dateStr === todayStr ? "ring-1 ring-cyan-400 ring-offset-1 ring-offset-slate-950" : "",
                        day.intensity === 0 ? "bg-slate-800/50" :
                        day.intensity === 1 ? "bg-cyan-900/60" :
                        day.intensity === 2 ? "bg-cyan-600/80" : "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Add Habit Form */}
              <form onSubmit={handleAddHabit} className="group relative flex items-center">
                <div className="absolute left-4 text-slate-500">
                  <Zap className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  value={habitName}
                  onChange={(event) => setHabitName(event.target.value)}
                  placeholder="Initialize new routine..."
                  className="h-14 w-full rounded-2xl border border-slate-800 bg-slate-900/50 px-12 pr-14 font-mono text-sm shadow-sm backdrop-blur-sm outline-none transition-all placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50"
                />
                <button
                  type="submit"
                  disabled={!habitName.trim()}
                  className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500 transition-all hover:bg-cyan-500/20 disabled:scale-95 disabled:opacity-30 disabled:hover:bg-cyan-500/10"
                >
                  <Plus className="h-4 w-4" />
                  <span className="sr-only">Add Habit</span>
                </button>
              </form>
            </div>

            {/* Right Column: Habits List */}
            <div className="lg:col-span-1">
              <div className="flex h-full flex-col rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm">
                <h2 className="mb-6 flex items-center gap-2 font-mono text-sm text-slate-400">
                  <LayoutDashboard className="h-4 w-4 text-cyan-500" /> ACTIVE_ROUTINES
                </h2>

                <div className="flex-1">
                  {habits.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/20 py-12 text-center"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900/50">
                        <Cpu className="h-6 w-6 text-slate-600" />
                      </div>
                      <h3 className="mt-4 font-mono text-sm text-slate-400">STATUS: IDLE</h3>
                      <p className="mt-1 px-4 text-xs text-slate-600">
                        Awaiting input to commence tracking.
                      </p>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <AnimatePresence mode="popLayout">
                        {habits.map((habit) => {
                          const isDoneToday = habit.completedDates.includes(todayStr);
                          const streak = calculateStreak(habit.completedDates);

                          return (
                            <motion.div
                              layout
                              initial={{ opacity: 0, scale: 0.95, y: 10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                              whileHover={{ scale: 1.01 }}
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                              key={habit.id}
                              className={cn(
                                "group flex items-center gap-4 rounded-xl border p-4 backdrop-blur-sm transition-colors",
                                isDoneToday
                                  ? "border-cyan-500/20 bg-cyan-950/10"
                                  : "border-slate-800/60 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60"
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => toggleHabit(habit.id)}
                                className="flex-shrink-0 outline-none transition-transform hover:scale-110 active:scale-95"
                              >
                                {isDoneToday ? (
                                  <CheckCircle2 className="h-6 w-6 text-cyan-400 shadow-cyan-500/50 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
                                ) : (
                                  <Circle className="h-6 w-6 text-slate-600" />
                                )}
                              </button>
                              
                              <div className="flex flex-1 flex-col truncate">
                                <span
                                  className={cn(
                                    "truncate font-mono text-sm transition-all",
                                    isDoneToday
                                      ? "text-slate-500 line-through"
                                      : "text-slate-200"
                                  )}
                                >
                                  {habit.name}
                                </span>
                                {streak > 0 && (
                                  <motion.span 
                                    initial={{ opacity: 0, x: -5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="mt-1 flex items-center gap-1 font-mono text-[10px] text-cyan-500"
                                  >
                                    <Flame className="h-3 w-3" />
                                    STRK: {streak}
                                  </motion.span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => deleteHabit(habit.id)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 opacity-0 outline-none transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
                                aria-label="Delete habit"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
  );
}
