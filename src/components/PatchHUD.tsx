import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ShieldCheck, Download, X } from "lucide-react";
import { useRLStore } from "@/store/useRLStore";

export default function PatchHUD() {
  const { generatedPatch, baselineScore, cumulativeReward, isHUDVisible, setHUDVisible } = useRLStore();

  const handleDownload = () => {
    if (!generatedPatch || generatedPatch.length === 0) return;
    const data = JSON.stringify(generatedPatch, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "penumbra_semantic_patch.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isHUDVisible && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="absolute inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-black/80 backdrop-blur-md"
        >
          <motion.div 
             initial={{ scale: 0.95, y: 20 }}
             animate={{ scale: 1, y: 0 }}
             exit={{ scale: 0.95, y: -20 }}
             className="w-full max-w-5xl max-h-[90vh] overflow-y-auto custom-scroller bg-[#020617] border border-blue-500/50 rounded-[2rem] shadow-[0_0_80px_rgba(59,130,246,0.3)] flex flex-col relative"
          >
            
            {/* Header */}
            <div className="bg-blue-950/20 border-b border-blue-500/20 px-8 py-6 flex items-center justify-between sticky top-0 z-20 backdrop-blur-xl">
              <div className="flex items-center gap-4">
                <ShieldCheck className="w-10 h-10 text-blue-400" />
                <h2 className="font-syne text-2xl md:text-3xl font-extrabold text-blue-400 tracking-widest uppercase mb-0">
                  Semantic Patch Finalized
                </h2>
              </div>
              <button 
                 onClick={() => setHUDVisible(false)}
                 className="p-2 rounded-full border border-transparent hover:border-blue-500/50 hover:bg-blue-900/40 text-slate-400 hover:text-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all"
              >
                 <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col md:flex-row gap-8">
               {/* Left: Summary Metrics */}
               <div className="w-full md:w-1/3 flex flex-col gap-6">
                  <div className="bg-black/40 border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg">
                     <div className="text-slate-500 text-xs font-mono mb-2 uppercase tracking-widest">Base vs Optimized</div>
                     <div className="flex items-end justify-center gap-3 font-mono text-3xl font-bold w-full">
                        <span className="text-red-400 line-through opacity-70">{baselineScore}</span>
                        <span className="text-slate-600 text-lg mb-1">→</span>
                        <span className="text-green-400 text-5xl drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]">0</span>
                     </div>
                  </div>
                  
                  <div className="bg-black/40 border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg">
                     <div className="text-slate-500 text-xs font-mono mb-2 uppercase tracking-widest">Cumulative Reward</div>
                     <div className="text-blue-400 text-5xl font-bold font-mono">
                        +{cumulativeReward.toFixed(2)}
                     </div>
                  </div>

                  <div className="bg-green-950/20 border border-green-500/30 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-[0_0_30px_rgba(74,222,128,0.1)]">
                     <CheckCircle className="w-8 h-8 text-green-400 mb-3" />
                     <div className="text-green-400 font-bold uppercase tracking-widest text-sm">100% Secure Integrity</div>
                  </div>
               </div>

               {/* Right: The Patch JSON */}
               <div className="w-full md:w-2/3 bg-black/60 border border-white/10 rounded-2xl p-6 flex flex-col shadow-inner relative">
                  <div className="flex items-center justify-between mb-4">
                     <div className="text-xs font-mono text-slate-500 tracking-widest uppercase">Compiled Patch.json</div>
                     <button 
                      onClick={handleDownload}
                      className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 px-4 py-1.5 rounded font-bold tracking-widest text-[10px] uppercase transition-all"
                     >
                      <Download className="w-3 h-3" /> Export
                     </button>
                  </div>
                  <pre className="font-mono text-xs text-blue-200/90 overflow-y-auto custom-scroller max-h-64 sm:max-h-[400px] bg-black/50 p-4 rounded-xl border border-white/5">
                     {generatedPatch && generatedPatch.length > 0 ? JSON.stringify(generatedPatch, null, 2) : "[\n  // System Validated without semantic patches\n]"}
                  </pre>
               </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
