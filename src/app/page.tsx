"use client";

import { useEffect, useState } from 'react';
import planData from '@/data/plan.json';
import { CheckCircle2, Circle, BookOpen, Target, Sparkles, BrainCircuit, Link2, ChevronDown, ChevronUp } from 'lucide-react';

type ProgressMap = Record<number, boolean>;

export default function Home() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [loading, setLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState<number[]>([]);

  // Fetch initial progress
  useEffect(() => {
    fetch('/api/progress')
      .then(res => res.json())
      .then(data => {
        setProgress(data || {});
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch progress", err);
        setLoading(false);
      });
  }, []);

  // Compute total progress
  const totalDays = 12;
  const completedDays = Object.values(progress).filter(Boolean).length;
  const progressPercent = Math.round((completedDays / totalDays) * 100) || 0;

  // Toggle completion
  const toggleDay = async (e: React.MouseEvent, day: number) => {
    e.stopPropagation(); // Prevent expanding the card when clicking the checkbox

    // Optimistic UI update
    const isCompleted = !progress[day];
    setProgress(prev => ({ ...prev, [day]: isCompleted }));

    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ day, completed: isCompleted })
      });
    } catch (err) {
      console.error("Failed to update progress", err);
      // Revert on error
      setProgress(prev => ({ ...prev, [day]: !isCompleted }));
    }
  };

  // Toggle expansion for showing resources
  const toggleExpand = (dayNum: number) => {
    setExpandedDays(prev =>
      prev.includes(dayNum) ? prev.filter(d => d !== dayNum) : [...prev, dayNum]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <BrainCircuit className="w-12 h-12 text-purple-500 animate-pulse" />
          <p className="text-slate-400 animate-pulse text-lg font-medium tracking-wide">Loading Neural Pathways...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen pb-24 relative selection:bg-purple-500/30">
      {/* Top Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1.5 bg-slate-800/50 backdrop-blur-md z-50">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20">
        <header className="mb-16 text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 mb-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl">
            <BrainCircuit className="w-8 h-8 text-purple-400" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            LangChain Mastery
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <span>{completedDays} of {totalDays} days completed</span>
            <span className="text-slate-500">•</span>
            <span className="font-semibold text-purple-400">{progressPercent}%</span>
          </p>
        </header>

        <div className="space-y-16">
          {planData.phases.map((phase, phaseIdx) => (
            <section key={phaseIdx} className="relative">
              {/* Phase Header */}
              <div className="sticky top-4 z-40 bg-slate-900/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6 mb-8 shadow-2xl transition-all hover:bg-slate-900/90 hover:border-white/10">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">{phase.title}</h2>
                    <p className="text-purple-400 font-medium text-sm mt-1 uppercase tracking-wider">Days {phase.days}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 flex items-start gap-3 border border-white/5 max-w-sm">
                    <Target className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-300 leading-relaxed">{phase.goal}</p>
                  </div>
                </div>
              </div>

              {/* Days Grid */}
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 relative before:absolute before:inset-0 before:-translate-x-full before:w-px before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent pl-4 sm:pl-0">
                {phase.items.map((item) => {
                  const isDone = progress[item.day];
                  const isExpanded = expandedDays.includes(item.day);

                  return (
                    <div
                      key={item.day}
                      onClick={() => toggleExpand(item.day)}
                      className={`group relative overflow-hidden flex flex-col p-6 rounded-2xl border transition-all duration-300 cursor-pointer 
                        ${isDone
                          ? 'bg-purple-900/20 border-purple-500/30 hover:border-purple-400/50'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                        } backdrop-blur-sm`}
                    >
                      {/* Background Glow for completed */}
                      {isDone && (
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent pointer-events-none" />
                      )}

                      <div className="flex justify-between items-start mb-4 z-10">
                        <span className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-sm font-bold transition-colors
                          ${isDone ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-300 group-hover:bg-slate-700'}
                        `}>
                          D{item.day}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Expand chevron */}
                          <div className={`p-1 rounded-full bg-white/5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity`}>
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>

                          {/* Checkbox button */}
                          <button
                            onClick={(e) => toggleDay(e, item.day)}
                            className="text-slate-400 hover:text-white transition-colors transform hover:scale-110 duration-200"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-7 h-7 text-purple-400 shrink-0 drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]" />
                            ) : (
                              <Circle className="w-7 h-7 text-slate-500 shrink-0" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 z-10">
                        <h3 className={`text-lg font-semibold transition-colors mb-3 ${isDone ? 'text-white' : 'text-slate-200'}`}>
                          {item.title}
                        </h3>
                        <div className="space-y-2">
                          <p className={`text-sm leading-relaxed ${isDone ? 'text-slate-300' : 'text-slate-400'}`}>
                            {item.activity}
                          </p>
                          <div className={`flex items-start gap-2 pt-2 text-sm max-w-full
                            ${isDone ? 'text-purple-200/80' : 'text-slate-500 group-hover:text-slate-400'} transition-colors`}>
                            <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">{item.focus}</p>
                          </div>
                        </div>

                        {/* Expandable Resources Area */}
                        <div className={`mt-4 pt-4 border-t border-white/5 overflow-hidden transition-all duration-300 origin-top
                          ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 !mt-0 !pt-0 !border-transparent'}
                        `}>
                          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Resources</h4>
                          <ul className="space-y-2">
                            {('resources' in item) ? (item.resources as { title: string, url: string }[]).map((res, i) => (
                              <li key={i}>
                                <a
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()} // Let link open instead of collapsing card
                                  className={`flex items-start gap-2 text-sm p-2 rounded-lg transition-colors group/link
                                    ${isDone ? 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-200' : 'bg-white/5 hover:bg-white/10 text-slate-300'}
                                  `}
                                >
                                  <Link2 className="w-4 h-4 mt-0.5 shrink-0" />
                                  <span className="group-hover/link:underline">{res.title}</span>
                                </a>
                              </li>
                            )) : (
                              <p className="text-sm text-slate-500 italic">No specific resources found.</p>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
