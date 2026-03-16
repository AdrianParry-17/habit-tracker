"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Target, Activity, Flame, Award } from "lucide-react";
import { format, subDays, eachDayOfInterval, isSameDay, startOfToday } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

type Habit = {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[]; // ISODate strings
};

const COLORS = ['#06b6d4', '#3b82f6', '#0ea5e9', '#6366f1', '#8b5cf6', '#10b981', '#14b8a6'];

export default function StatsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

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

  if (!isLoaded) return null;

  // Process Data for Last 14 Days
  const today = startOfToday();
  const last14Days = eachDayOfInterval({
    start: subDays(today, 13),
    end: today,
  });

  const dailyTrendData = last14Days.map((day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    const count = habits.filter((h) => h.completedDates.includes(dateStr)).length;
    return {
      date: format(day, "MMM dd"),
      fullDate: dateStr,
      completions: count,
    };
  });

  // Process Data for Habit Breakdown
  const habitDistribution = habits
    .map(h => ({
      name: h.name,
      completions: h.completedDates.length
    }))
    .filter(h => h.completions > 0)
    .sort((a, b) => b.completions - a.completions);

  // Overview Metrics
  const totalCompletions = habits.reduce((acc, h) => acc + h.completedDates.length, 0);
  const bestPerformingHabit = habitDistribution.length > 0 ? habitDistribution[0].name : "None";
  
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
        if (isSameDay(checkDate, new Date()) && streak === 0) {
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
  
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => calculateStreak(h.completedDates))) : 0;
  const hasData = habits.length > 0 && totalCompletions > 0;

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/90 p-3 shadow-xl backdrop-blur-sm">
          <p className="font-mono text-xs text-slate-400">{label}</p>
          <p className="mt-1 font-mono text-sm font-bold text-cyan-400">
            {payload[0].value} COMPLETIONS
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/90 p-3 shadow-xl backdrop-blur-sm">
          <p className="font-mono text-xs font-bold text-slate-200">{payload[0].name}</p>
          <p className="mt-1 font-mono text-sm text-cyan-400">
             TOTAL: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <main className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-12 sm:py-12 pb-24 sm:pb-12 h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[500px] w-full max-w-4xl rounded-full bg-cyan-500/5 blur-[120px]" />
      
      <div className="mx-auto w-full max-w-5xl relative z-10">
        <header className="mb-10">
          <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
            <span className="text-cyan-500"><BarChart3 className="h-8 w-8" /></span>
            System.Stats
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-slate-500">
            ANALYTICS_MODULE_ACTIVE
          </p>
        </header>

        {!hasData ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-16 text-center backdrop-blur-sm">
            <div className="rounded-full bg-cyan-500/10 p-4 mb-4">
              <Activity className="h-8 w-8 text-cyan-400" />
            </div>
            <h3 className="font-mono text-sm text-slate-300">INSUFFICIENT_DATA</h3>
            <p className="mt-2 text-sm text-slate-500 max-w-sm">
              Analytics engine requires active habit data. Resume routine execution to generate reports.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Top Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 text-slate-400 mb-2">
                  <Activity className="h-4 w-4 text-cyan-500" />
                  <span className="font-mono text-xs">TOTAL_LIFETIME_ACTIONS</span>
                </div>
                <span className="font-mono text-3xl font-bold text-slate-100">{totalCompletions}</span>
              </div>
              
              <div className="flex flex-col rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 text-slate-400 mb-2">
                  <Award className="h-4 w-4 text-cyan-500" />
                  <span className="font-mono text-xs">TOP_PERFORMING_ROUTINE</span>
                </div>
                <span className="font-mono text-xl font-bold text-slate-100 truncate">{bestPerformingHabit}</span>
              </div>

              <div className="flex flex-col rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 text-slate-400 mb-2">
                  <Flame className="h-4 w-4 text-cyan-500" />
                  <span className="font-mono text-xs">SYSTEM_MAX_STREAK</span>
                </div>
                <span className="font-mono text-3xl font-bold text-slate-100">{maxStreak}</span>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Line/Area Chart: 14 Day Completion Trend */}
              <div className="rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm w-full">
                <h3 className="mb-6 flex items-center gap-2 font-mono text-sm text-slate-400">
                  <TrendingUp className="h-4 w-4 text-cyan-500" />
                  14_DAY_THROUGHPUT
                </h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        stroke="#475569" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        tick={{ fill: '#64748b' }}
                      />
                      <YAxis 
                        stroke="#475569" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        tick={{ fill: '#64748b' }}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1, strokeDasharray: '4 4' }} />
                      <Area 
                        type="monotone" 
                        dataKey="completions" 
                        stroke="#06b6d4" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorCompletions)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie/Bar Chart: Habit Distribution */}
              <div className="rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm w-full">
                <h3 className="mb-6 flex items-center gap-2 font-mono text-sm text-slate-400">
                  <Target className="h-4 w-4 text-cyan-500" />
                  ROUTINE_DISTRIBUTION
                </h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={habitDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="completions"
                        stroke="none"
                      >
                        {habitDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Custom Legend */}
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  {habitDistribution.slice(0, 4).map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-mono text-[10px] text-slate-400 truncate max-w-[80px]">{entry.name}</span>
                    </div>
                  ))}
                  {habitDistribution.length > 4 && (
                    <span className="font-mono text-[10px] text-slate-500">+{habitDistribution.length - 4} MORE</span>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </main>
  );
}
