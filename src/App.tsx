import React, { useState, useEffect } from 'react';
import { Plane, Settings, Sparkles, Target, Clock, Zap, Smartphone, Download, Send, ShieldAlert, Activity, ShieldX, Hourglass } from 'lucide-react';

// Configuration from Python script
const MIN_SERIE = 5;
const MAX_SERIE = 8;
const LOW_LIMIT = 1.80;
const CHECK_LAST = 15;
const BLOCK_HIGH = 10.0;
const TARGET_MIN = 12;
const TARGET_MAX = 15;

const initialHistory = [
  1.22, 1.35, 1.44, 1.10, 1.70,
  2.10, 1.15, 1.30, 1.50, 1.40,
  1.60, 1.22, 1.18, 1.55, 1.72,
  3.40, 1.12, 1.25, 1.48, 1.62,
  1.31, 1.29, 1.40, 1.58, 1.66
];

type PredictionState = 'IDLE' | 'LOADING' | 'RESULT';
type RiskResult = {
  type: 'BLOCKED' | 'SIGNAL' | 'WAIT';
  title: string;
  message: string;
  target?: number;
  attempts?: number;
};

export default function App() {
  const [history, setHistory] = useState<number[]>(initialHistory);
  const [predictionState, setPredictionState] = useState<PredictionState>('IDLE');
  const [result, setResult] = useState<RiskResult | null>(null);
  const [lastPredictionTime, setLastPredictionTime] = useState<string>('');
  
  const [timeInput, setTimeInput] = useState<string>('');
  const [multiplierInput, setMultiplierInput] = useState<string>('');

  useEffect(() => {
    // Current time like 18:00
    const now = new Date();
    const formattedTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setTimeInput(formattedTime);
  }, []);

  const countLowStreak = (data: number[]) => {
    let count = 0;
    for (let i = data.length - 1; i >= 0; i--) {
      if (data[i] < LOW_LIMIT) count++;
      else break;
    }
    return count;
  };

  const hasRecentHigh = (data: number[]) => {
    const recent = data.slice(-CHECK_LAST);
    return recent.some(v => v >= BLOCK_HIGH);
  };

  const analyzeRisk = (data: number[]): RiskResult => {
    const streak = countLowStreak(data);
    const recentHigh = hasRecentHigh(data);

    if (recentHigh) {
      return { 
        type: 'BLOCKED', 
        title: 'RISQUÉ', 
        message: 'x10+ trouvé dans les 15 derniers tours' 
      };
    }

    if (streak >= MIN_SERIE && streak <= MAX_SERIE) {
      const target = Math.floor(Math.random() * (TARGET_MAX - TARGET_MIN + 1)) + TARGET_MIN;
      return {
        type: 'SIGNAL',
        title: 'SIGNAL SNIPER',
        target,
        message: '➡ Entrée possible maintenant',
        attempts: 3
      };
    } else if (streak > MAX_SERIE) {
      return { 
        type: 'WAIT', 
        title: 'PATIENCE', 
        message: 'Série trop longue, attendre confirmation' 
      };
    } else {
      return { 
        type: 'WAIT', 
        title: 'PATIENCE', 
        message: `Pas encore prêt. Attendre plus de tours bas (${streak}/${MIN_SERIE})` 
      };
    }
  };

  const handlePredict = () => {
    if (!multiplierInput) return;
    
    // Simulate loading for better UX
    setPredictionState('LOADING');
    setTimeout(() => {
      const parsedValue = parseFloat(multiplierInput.replace(',', '.'));
      if (!isNaN(parsedValue)) {
        const newHistory = [...history, parsedValue];
        setHistory(newHistory);
        const newResult = analyzeRisk(newHistory);
        setResult(newResult);
      }
      
      const now = new Date();
      setLastPredictionTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
      setPredictionState('RESULT');
      setMultiplierInput('');
    }, 800);
  };

  const getResultColor = (type: RiskResult['type']) => {
    switch (type) {
      case 'BLOCKED': return 'text-red-500';
      case 'SIGNAL': return 'text-[#38bdf8]';
      case 'WAIT': return 'text-yellow-400';
    }
  };

  const getResultBg = (type: RiskResult['type']) => {
    switch (type) {
      case 'BLOCKED': return 'bg-red-500';
      case 'SIGNAL': return 'bg-[#38bdf8]';
      case 'WAIT': return 'bg-yellow-400';
    }
  };

  const getResultBgSubtle = (type: RiskResult['type']) => {
    switch (type) {
      case 'BLOCKED': return 'bg-red-500/20';
      case 'SIGNAL': return 'bg-[#38bdf8]/20';
      case 'WAIT': return 'bg-yellow-400/20';
    }
  };
  
  const getFiabilite = (type: RiskResult['type']) => {
    switch (type) {
      case 'BLOCKED': return '15%';
      case 'SIGNAL': return '85%';
      case 'WAIT': return '40%';
    }
  };

  const getDansTime = (type: RiskResult['type']) => {
    switch (type) {
      case 'BLOCKED': return '~15 MIN';
      case 'SIGNAL': return 'MAINTENANT';
      case 'WAIT': return '~5 MIN';
    }
  };

  const lastTwoItems = history.slice(-2);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1128] to-[#040810] font-sans antialiased text-white selection:bg-[#38bdf8] selection:text-black">
      <div className="max-w-md w-full mx-auto p-4 sm:p-6 md:py-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-[#38bdf8] p-2.5 rounded-xl text-[#060b17] shadow-[0_0_15px_rgba(56,189,248,0.4)]">
              <Plane size={24} className="transform -rotate-45" />
            </div>
            <div>
              <h1 className="font-extrabold text-white tracking-widest text-lg leading-tight uppercase">Aviator Sniper</h1>
              <p className="text-[#60a5fa] text-[11px] font-bold tracking-widest uppercase">Prédictions Live</p>
            </div>
          </div>
          <button className="text-[#38bdf8] hover:text-white transition-colors opacity-80 hover:opacity-100">
            <Settings size={22} />
          </button>
        </div>

        {/* Status / Output Display */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Sparkles className="text-yellow-400" size={18} />
            <h2 className="text-white font-bold tracking-widest text-sm uppercase">
              {predictionState === 'IDLE' ? 'En Attente De Signal' : 
               predictionState === 'LOADING' ? 'Analyse En Cours...' :
               'Analyse Terminée'}
            </h2>
          </div>

          <div className={`min-h-[11rem] rounded-2xl bg-[#0b132b]/80 border ${predictionState === 'RESULT' && result?.type === 'BLOCKED' ? 'border-red-500/30' : predictionState === 'RESULT' && result?.type === 'SIGNAL' ? 'border-[#38bdf8]/30' : 'border-[#1e293b]'} flex flex-col p-5 shadow-[inset_0_4px_30px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-300 w-full`}>
            
            {predictionState === 'IDLE' && (
              <div className="flex-1 flex flex-col items-center justify-center opacity-40">
                <Target size={40} className="mb-3 text-slate-400" strokeWidth={1.5} />
                <p className="text-sm font-medium">Entre les infos puis lance la prédiction</p>
              </div>
            )}

            {predictionState === 'LOADING' && (
              <div className="flex-1 flex flex-col items-center justify-center">
                <Target size={40} className="mb-3 text-[#38bdf8] animate-[spin_3s_linear_infinite]" strokeWidth={1.5} />
                <p className="text-[#38bdf8] text-sm font-medium animate-pulse">Calcul de probabilité...</p>
              </div>
            )}

            {predictionState === 'RESULT' && result && (
              <div className="flex flex-col w-full h-full justify-between z-10 animate-in fade-in zoom-in duration-300">
                {/* Top Row */}
                <div className="flex items-start justify-between w-full">
                  <div className="flex items-center gap-4">
                    {/* Icon Circle */}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center ${getResultBg(result.type)} shadow-[0_0_20px_rgba(0,0,0,0.3)]`}>
                      {result.type === 'BLOCKED' && <ShieldX size={32} className="text-white" />}
                      {result.type === 'SIGNAL' && <Target size={32} className="text-white" />}
                      {result.type === 'WAIT' && <Hourglass size={32} className="text-white" />}
                    </div>
                    
                    {/* Title & Time */}
                    <div className="flex flex-col pt-1">
                      <h3 className={`font-black text-xl tracking-wider uppercase ${getResultColor(result.type)}`}>
                        {result.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-slate-400 mt-0.5">
                        <Clock size={12} />
                        <span className="text-xs font-mono">{lastPredictionTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* Reliability Top Right */}
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-1">Fiabilité</span>
                    <div className={`px-2 py-1 ${getResultBgSubtle(result.type)} rounded text-xs font-black ${getResultColor(result.type)}`}>
                      {getFiabilite(result.type)}
                    </div>
                  </div>
                </div>

                {/* Middle / Info space */}
                <div className="mt-6 mb-2 pl-2">
                  <p className="text-sm text-slate-300 font-medium">
                    {result.message}
                  </p>
                  {result.type === 'SIGNAL' && result.target && (
                    <p className="text-[#38bdf8] font-bold mt-1 text-lg">
                      Objectif visé: x{result.target}
                    </p>
                  )}
                </div>

                 {/* Bottom Row */}
                 <div className="flex items-end justify-between w-full mt-4">
                    {/* Left line decoration */}
                    <div className="flex items-center w-1/3">
                      <Sparkles size={12} className={getResultColor(result.type)} />
                      <div className={`h-[2px] w-full ml-2 rounded-full ${getResultBg(result.type)} opacity-60`}></div>
                    </div>

                    {/* Right side stats */}
                    <div className="flex flex-col items-end text-right">
                       <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-0.5">Dans</span>
                       <span className="text-sm font-black text-white mb-2">{getDansTime(result.type)}</span>
                       <div className="flex gap-2 font-mono text-xs text-slate-400">
                          {lastTwoItems.map((val, idx) => (
                            <span key={idx} className={idx === 1 ? getResultColor(result.type) : ''}>
                              x{val.toFixed(2)}
                            </span>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
            )}
          </div>
          
          {predictionState === 'RESULT' && (
             <div className="mt-3 bg-[#0b132b]/60 border border-[#1e293b] rounded-xl p-3 flex items-center justify-between text-slate-300 hover:bg-[#0b132b]/80 hover:text-white transition-colors cursor-pointer">
               <div className="flex items-center gap-2">
                 <Activity size={16} className="text-[#38bdf8]" />
                 <span className="text-sm font-bold tracking-wide">POURQUOI CE SIGNAL ?</span>
               </div>
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
             </div>
          )}

        </div>

        {/* Data Input Form */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-5 shadow-xl mb-6 relative overflow-hidden">
          {/* Subtle gradient background inside the card */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#38bdf8] rounded-full filter blur-[100px] opacity-[0.03] pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
          
          {/* Heure de depart */}
          <div className="mb-5 relative z-10">
            <label className="flex items-center gap-2 text-[#60a5fa] text-xs font-bold tracking-widest uppercase mb-2">
              <Clock size={16} /> Heure De Départ
            </label>
            <div className="relative group">
              <input 
                title="Heure de départ"
                type="time"
                className="w-full bg-[#0b132b] text-white font-medium rounded-xl p-4 outline-none border border-[#1e293b] focus:border-[#38bdf8]/50 transition-all shadow-inner hover:bg-[#0b132b]/80 focus:shadow-[0_0_0_2px_rgba(56,189,248,0.2)] cursor-pointer [color-scheme:dark]"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
              />
            </div>
          </div>

          {/* Dernier multiplicateur */}
          <div className="mb-6 relative z-10">
            <label className="flex items-center gap-2 text-[#60a5fa] text-xs font-bold tracking-widest uppercase mb-2">
              <Zap size={16} /> Dernier Multiplicateur
            </label>
            <input 
              title="Multiplicateur"
              type="number" 
              step="0.01"
              placeholder="ex: 1.67"
              value={multiplierInput}
              onChange={(e) => setMultiplierInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handlePredict()}
              className="w-full bg-[#0b132b] text-white font-medium placeholder-slate-500/70 rounded-xl p-4 outline-none border border-[#1e293b] focus:border-[#38bdf8]/50 transition-all shadow-inner focus:shadow-[0_0_0_2px_rgba(56,189,248,0.2)]"
            />
          </div>

          {/* Button */}
          <button 
            onClick={handlePredict}
            disabled={!multiplierInput || predictionState === 'LOADING'}
            className="relative z-10 w-full bg-gradient-to-r from-[#60a5fa] to-[#38bdf8] text-[#060b17] font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_15px_rgba(56,189,248,0.3)] disabled:shadow-none tracking-wide text-sm"
          >
            <Target size={20} strokeWidth={2.5} /> LANCER LA PRÉDICTION
          </button>
        </div>

        {/* Download Banner */}
        <div className="bg-[#4fb9f5] text-[#060b17] rounded-2xl p-4 flex items-center justify-between mb-10 cursor-pointer hover:bg-[#60a5fa] transition-all transform hover:-translate-y-1 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="bg-[#060b17]/10 p-2.5 rounded-xl">
              <Smartphone size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black opacity-80 uppercase tracking-widest mb-0.5">Télécharger</p>
              <p className="font-extrabold text-sm tracking-wide">Application Aero's</p>
            </div>
          </div>
          <Download size={22} className="opacity-80" strokeWidth={2.5} />
        </div>

        {/* Footer */}
        <div className="text-center text-slate-500/80 text-[11px] pb-6 flex flex-col items-center">
          <Send size={16} className="text-[#38bdf8]/60 transform -rotate-45 mb-2" strokeWidth={2} />
          <p className="font-semibold tracking-wider">
            By <span className="text-[#38bdf8] font-bold">Aero's</span> Aviator Prediction
          </p>
          <p className="mt-1 opacity-70 tracking-widest font-mono">V1.0.0</p>
        </div>
      </div>
    </div>
  );
}
