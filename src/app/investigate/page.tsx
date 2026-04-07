"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";

function AnimatedCounter({ value, prevValue }: { value: number; prevValue: number }) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = nodeRef.current;
    if (node) {
      const controls = animate(prevValue, value, {
        duration: 1.5,
        ease: "easeOut",
        onUpdate(v) {
          node.textContent = (v > 0 ? '+' : '') + v.toFixed(2);
        }
      });
      return () => controls.stop();
    }
  }, [value, prevValue]);
  // Use dangerouslySetInnerHTML to prevent React from managing the text node, avoiding NotFoundError when it unmounts/updates
  return <span ref={nodeRef} dangerouslySetInnerHTML={{ __html: (value > 0 ? '+' : '') + value.toFixed(2) }} />;
}
import AgentTerminal from "@/components/terminal/AgentTerminal";
import PatchHUD from "@/components/PatchHUD";
import { useRLStore } from "@/store/useRLStore";
import { ShieldAlert, ShieldCheck, Globe, Play, ServerCrash, Zap, BrainCircuit, Activity, EyeOff, CheckCircle, ChevronDown } from "lucide-react";

export default function InvestigatePage() {
  const { 
    domTree, 
    cumulativeReward, 
    prevReward,
    stepsTaken, 
    terminalLogs, 
    isRunning, 
    isDone, 
    isScraping,
    fetchComplete,
    targetUrl,
    authStatus,
    setAuthStatus,
    startFetch,
    queueNextStep,
    approveStep,
    rejectStep,
    pendingVerification,
    difficultyLevel,
    setDifficultyLevel
  } = useRLStore();

  const [hasPulsed, setHasPulsed] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  useEffect(() => {
    // 1. Initial Load from localStorage
    const saved = localStorage.getItem('penumbra_reward');
    if (saved) {
      useRLStore.setState({ cumulativeReward: parseFloat(saved) });
    }
  }, []);

  useEffect(() => {
    // 2. Save to localStorage on change
    if (cumulativeReward > 0) {
      localStorage.setItem('penumbra_reward', cumulativeReward.toString());
    }

    if (cumulativeReward > prevReward) {
      setHasPulsed(true);
      const t = setTimeout(() => setHasPulsed(false), 500);
      return () => clearTimeout(t);
    }
  }, [cumulativeReward, prevReward]);

  useEffect(() => {
    if (!isRunning || isDone || pendingVerification) return;
    const timer = setTimeout(() => queueNextStep(), 1500);
    return () => clearTimeout(timer);
  }, [isRunning, isDone, queueNextStep, pendingVerification, stepsTaken]);

  const handleFetch = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = urlInput.trim() === '' ? 'https://stripe.com' : urlInput;
    startFetch(finalUrl);
  }

  // Helper for Impact badge coloring
  const getImpactColor = (impact: string) => {
    if (impact === 'critical') return 'text-red-400 bg-red-900/40 border-red-500/50';
    if (impact === 'serious') return 'text-orange-400 bg-orange-900/40 border-orange-500/50';
    return 'text-yellow-400 bg-yellow-900/40 border-yellow-500/50';
  };



  return (
    <main className="relative flex flex-col h-[100dvh] w-full bg-[#020202] text-white overflow-hidden selection:bg-blue-500/30 font-geist">
      <PatchHUD />
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scroller::-webkit-scrollbar { width: 8px; }
        .custom-scroller::-webkit-scrollbar-track { background: transparent; }
        .custom-scroller::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.2); border-radius: 4px; }
        .custom-scroller::-webkit-scrollbar-thumb:hover { background: rgba(59, 130, 246, 0.5); }
      `}} />
      
      {/* Metric HUD Top Bar */}
      <div className="flex-shrink-0 w-full bg-black/80 backdrop-blur-xl border-b border-white/5 z-50 flex items-center justify-between px-6 py-4 h-20 shadow-[0_10px_40px_rgba(0,0,0,0.8)] relative">
        <div className="flex items-center space-x-4">
          <div className="font-syne text-2xl font-extrabold tracking-widest uppercase text-white drop-shadow-md">PENUMBRA</div>
          <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-blue-500 animate-pulse shadow-[0_0_15px_#3b82f6]' : isDone ? 'bg-green-400 shadow-[0_0_15px_#4ade80]' : isScraping ? 'bg-purple-500 animate-ping' : 'bg-red-500'}`} />
        </div>

        <div className="flex flex-1 justify-end items-center h-full space-x-4 md:space-x-8">
            <div className="flex bg-[#020202] py-1 px-1 rounded-full border border-white/5 text-[10px] sm:text-xs font-mono uppercase shadow-inner hidden lg:flex">
              {['Easy', 'Medium', 'Hard'].map((lvl) => (
                 <button 
                  key={lvl}
                  onClick={() => setDifficultyLevel(lvl)}
                  disabled={isRunning || isScraping || fetchComplete}
                  className={`px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 ${difficultyLevel === lvl ? 'bg-blue-600/30 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                 >
                    {lvl}
                 </button>
              ))}
            </div>

          <div 
             className={`flex items-center space-x-2 border ${authStatus === 'Simulation' ? 'border-orange-500/30 hover:bg-orange-900/40' : 'border-green-500/30 hover:bg-green-900/40'} px-4 py-2 rounded-full bg-black/50 backdrop-blur-md cursor-pointer transition-colors whitespace-nowrap hidden sm:flex`} 
             onClick={() => setAuthStatus(authStatus === 'Simulation' ? 'Commit' : 'Simulation')}
          >
             {authStatus === 'Simulation' ? (
                <ShieldAlert className="w-4 h-4 text-orange-400" />
             ) : (
                <ShieldCheck className="w-4 h-4 text-green-400" />
             )}
             <span className={`text-[10px] md:text-xs uppercase font-bold tracking-widest ${authStatus === 'Simulation' ? 'text-orange-400' : 'text-green-400'}`}>
                {authStatus} MODE
             </span>
          </div>

           <div className="flex items-center space-x-6 md:space-x-12 font-mono text-xs md:text-sm">
            <div className="flex flex-col items-center justify-center">
              <span className="text-slate-500 mb-1 tracking-widest text-[10px] uppercase hidden sm:block">Reward</span>
              <span className={`text-xl md:text-2xl font-bold transition-all duration-300 ${hasPulsed ? "text-green-300 scale-125 drop-shadow-[0_0_15px_#4ade80]" : cumulativeReward > 0 ? "text-blue-300" : "text-red-400"}`}>
                <AnimatedCounter value={cumulativeReward} prevValue={prevReward} />
              </span>
            </div>
            <div className="flex flex-col items-center justify-center border-l pl-6 md:pl-12 border-white/5 hidden sm:flex">
              <span className="text-slate-500 mb-1 tracking-widest text-[10px] uppercase">Steps</span>
              <span className="text-xl md:text-2xl font-bold text-slate-300">{stepsTaken}</span>
            </div>
          </div>
        </div>
      </div>

      {/* URL Target Bar & Architecture Trigger */}
      <div className="flex-shrink-0 w-full z-40 px-4 md:px-8 py-6 flex justify-center bg-transparent relative border-b border-white/[0.02]">
         <div className="flex flex-col md:flex-row items-center w-full max-w-5xl gap-4">
           {/* Web Search / Run Bar */}
           <form onSubmit={handleFetch} className="relative w-full flex items-center group flex-1">
              <Globe className="absolute left-6 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
              <input 
                type="text" 
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full bg-[#050505]/95 backdrop-blur-xl border border-white/10 rounded-full py-4 pl-16 pr-16 text-sm font-mono text-blue-100 focus:outline-none focus:border-blue-500/50 transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
                placeholder="Enter Target URL (e.g. https://bad-website.com)"
                disabled={isScraping || isRunning}
              />
              <button title="Start Investigation" type="submit" disabled={isScraping || isRunning} className="absolute right-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full p-2.5 transition-colors disabled:opacity-50">
                 <Play className="w-5 h-5 ml-0.5" />
              </button>
           </form>
         </div>
      </div>

      <div className="absolute top-0 bottom-0 left-0 w-full z-30 pointer-events-none overflow-hidden">
        <div className="w-full h-[2px] bg-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.5)] animate-scan opacity-[0.05]" />
      </div>

      {/* Main Container taking up remaining height */}
      <div className="flex-1 flex flex-col xl:flex-row w-full max-w-[2000px] mx-auto p-4 md:p-8 pt-4 pb-6 gap-6 lg:gap-10 z-10 items-stretch justify-center min-h-0 overflow-hidden relative">
        
        {/* Left Side: The Split-Screen Payload */}
        <div className="w-full xl:flex-1 flex flex-col h-full bg-[#020617]/40 backdrop-blur-3xl rounded-3xl border border-white/5 p-6 lg:p-8 overflow-hidden relative shadow-2xl">
          
          <div className="mb-6 z-10 relative flex flex-col md:flex-row justify-between md:items-end border-b border-white/5 pb-4 gap-4 md:gap-0">
            <div className="flex items-center space-x-2 sm:space-x-6">
              <div className="text-xl sm:text-2xl font-bold tracking-widest font-syne uppercase flex items-center gap-2 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">
                 LIVE <abbr title="Document Object Model" className="underline decoration-dotted cursor-help">DOM</abbr> MATRIX
              </div>
            </div>

            <div className="text-slate-500 font-mono text-[10px] tracking-widest">
              STATE: {isScraping ? <>SCRAPING <abbr title="Document Object Model" className="underline decoration-dotted cursor-help">DOM</abbr>...</> : isDone ? 'OPTIMIZED' : isRunning ? 'COMPILING DIFFS' : 'IDLE'}
            </div>
          </div>
          
          <div className="flex flex-col w-full flex-1 overflow-y-auto custom-scroller pr-2 pb-10 z-10 relative content-start">
            
            <AnimatePresence>
               {pendingVerification && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-[#020617]/90 backdrop-blur border border-blue-500/50 p-6 md:p-8 rounded-[2rem] shadow-[0_0_50px_rgba(59,130,246,0.3)] w-[95%] max-w-lg"
                 >
                    <div className="font-syne text-xl md:text-2xl text-blue-400 font-bold mb-4 tracking-widest uppercase flex flex-col gap-2">
                      <BrainCircuit className="w-8 h-8 opacity-80" />
                      Human Verification Required
                    </div>
                    <div className="text-slate-400 text-xs md:text-sm font-mono mb-8 leading-relaxed">
                       Agent proposed a Semantic Patch for <span className="text-blue-300 bg-blue-900/20 px-1 rounded">{pendingVerification.node.css_selector || pendingVerification.node.selector}</span>: <br/>
                       <code className="text-green-300 block bg-black/80 p-4 mt-4 rounded-xl border border-white/5 break-all whitespace-pre-wrap">{pendingVerification.action.proposed_value}</code>
                    </div>
                    <div className="flex items-center gap-4">
                       <button onClick={approveStep} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl tracking-widest text-[10px] md:text-xs uppercase shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all">Approve Logic</button>
                       <button onClick={rejectStep} className="flex-1 bg-red-950/40 border border-red-500/40 hover:bg-red-900/40 text-red-400 font-bold py-4 rounded-xl tracking-widest text-[10px] md:text-xs uppercase transition-all">Reject</button>
                    </div>
                 </motion.div>
               )}
             </AnimatePresence>

             <div className="flex flex-col gap-6 w-full">
               <AnimatePresence>
                  {domTree.map((node) => (
                    <motion.div 
                      key={node.id} 
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`w-full shrink-0 relative flex flex-col rounded-2xl overflow-hidden border transition-all duration-[1s] ${node.fixed ? 'bg-blue-950/20 border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.05)]' : 'bg-black/60 border-white/5'}`}
                    >
                       <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between bg-black/40">
                         <div className="flex items-center gap-3 w-[85%]">
                           <span className={`text-[9px] uppercase tracking-widest font-bold px-2 py-1 rounded border whitespace-nowrap ${getImpactColor(node.impact)}`}>
                             {node.impact} <span className="opacity-60 ml-1">({node.difficulty})</span>
                           </span>
                           <span className="font-mono text-xs text-slate-400 truncate opacity-80" title={node.css_selector}>
                             {node.css_selector}
                           </span>
                         </div>
                         <div className="text-[9px] font-mono tracking-widest text-slate-500 uppercase overflow-hidden text-right pl-2 shrink-0">
                           {node.fixed ? '✓ RESOLVED' : `RULE: ${node.violation_type}`}
                         </div>
                       </div>
    
                       <div className="flex flex-col lg:flex-row w-full font-mono text-xs">
                         <div className="w-full lg:w-1/2 p-6 bg-red-950/10 flex flex-col border-r border-white/5">
                            <div className="text-red-500/50 tracking-widest text-[10px] mb-3 uppercase font-bold flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500/40" /> Broken <abbr title="Document Object Model" className="underline decoration-dotted cursor-help">DOM</abbr>
                            </div>
                            <div className="text-red-400/90 whitespace-pre-wrap leading-loose break-all opacity-80">
                               <span className="text-red-600 font-bold mr-2 select-none">-</span>
                               {node.broken_snippet}
                            </div>
                         </div>
                         
                         <div className={`w-full lg:w-1/2 p-6 flex flex-col transition-all duration-1000 ${node.fixed ? 'bg-green-950/10' : 'bg-transparent'}`}>
                            <div className={`tracking-widest text-[10px] mb-3 uppercase font-bold flex items-center gap-2 ${node.fixed ? 'text-green-500/50' : 'text-slate-600'}`}>
                              <span className={`w-2 h-2 rounded-full ${node.fixed ? 'bg-green-500/40' : 'bg-slate-700'}`} /> Evaluated Compute
                            </div>
                            <div className={`whitespace-pre-wrap leading-loose break-all ${node.fixed ? 'text-green-400/90' : 'text-slate-600'}`}>
                               <span className={`${node.fixed ? 'text-green-600 font-bold' : 'text-slate-700'} mr-2 select-none`}>+</span>
                               {node.fixed ? node.fixed_snippet : '... Awaiting Patch Syntax ...'}
                            </div>
                         </div>
                       </div>
    
                       <AnimatePresence>
                         {node.fixed && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="px-5 py-4 border-t border-blue-500/20 bg-blue-900/10 overflow-hidden"
                            >
                               <div className="flex items-start gap-3">
                                 <Zap className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                                 <p className="font-mono text-xs text-blue-200/80 leading-relaxed italic">
                                   {node.reasoning}
                                 </p>
                               </div>
                            </motion.div>
                         )}
                       </AnimatePresence>
                    </motion.div>
                  ))}
                </AnimatePresence>
    
                {domTree.length === 0 && !isRunning && !isScraping && !fetchComplete && (
                   <div className="w-full h-full flex flex-col items-center justify-center opacity-40 py-32 font-mono text-sm tracking-widest text-slate-400">
                      <ServerCrash className="w-12 h-12 mb-6 opacity-50" />
                      No Target Environment Initialized. <br/> Input URL to Begin Extraction.
                   </div>
                )}
    
                {domTree.length === 0 && fetchComplete && (
                   <motion.div 
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="w-full h-full flex flex-col items-center justify-center py-20 lg:py-32"
                   >
                      <ShieldCheck className="w-20 h-20 text-green-400 drop-shadow-[0_0_30px_rgba(74,222,128,0.6)] mb-8 animate-pulse" />
                      <h3 className="font-syne text-2xl md:text-4xl font-extrabold text-green-400 tracking-[0.2em] uppercase text-center drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]">
                        100% SYSTEM SECURE
                      </h3>
                      <div className="flex items-center gap-3 mt-6 border border-green-500/30 bg-green-950/20 px-6 py-3 rounded-full">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                        <p className="text-green-300/80 font-mono tracking-widest text-xs uppercase">
                          Mathematical Validation Passed
                        </p>
                      </div>
                   </motion.div>
                )}
              </div>

          </div>
        </div>

        {/* Right Side: The Agent Logic Terminal */}
        <div className="w-full xl:w-[600px] flex flex-col h-full shrink-0">
          <AgentTerminal logs={terminalLogs} />
        </div>

      </div>
    </main>
  );
}
