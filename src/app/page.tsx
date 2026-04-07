"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Scene from "@/components/canvas/Scene";
import { useRouter } from "next/navigation";
import { BrainCircuit } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [isWarping, setIsWarping] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.4;
    const y = (clientY - (top + height / 2)) * 0.4;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  const handleInvestigationClick = () => {
    // Fire GSAP animation to rapidly scale the model
    window.dispatchEvent(new Event("investigate"));
    setIsWarping(true);
    
    // Seamless transition to the Dashboard route
    setTimeout(() => {
      router.push("/investigate");
    }, 1200); 
  };

  return (
    <>
      <div className="fixed inset-0 -z-50 pointer-events-none">
        <Scene />
      </div>
      
      <motion.main 
        animate={{ opacity: isWarping ? 0 : 1, scale: isWarping ? 0.8 : 1 }}
        transition={{ duration: 0.8, ease: "easeIn" }}
        className="relative w-full flex flex-col items-center"
      >
        
        {/* Layer 1: The Event Horizon (Hero) */}
        <section id="layer-1" className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 md:px-12 py-20 gap-12 lg:gap-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="flex flex-col items-center text-center w-full"
          >
            <h1 className="font-syne text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold text-white uppercase leading-none py-4 w-full overflow-visible drop-shadow-[0_10px_10px_rgba(0,0,0,1)] drop-shadow-[0_20px_20px_rgba(59,130,246,0.3)] tracking-tight">
              Penumbra
            </h1>
            <p className="mt-8 text-lg sm:text-2xl text-slate-100 font-semibold tracking-[0.3em] uppercase max-w-3xl drop-shadow-lg border-b border-transparent text-center mx-auto">
              Illuminating the invisible web
            </p>

            <motion.div 
              className="mt-16 sm:mt-20 flex flex-col items-center justify-center gap-10 w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
            >
              {/* Start Button */}
              <motion.button
                ref={buttonRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onClick={handleInvestigationClick}
                animate={{ x: position.x, y: position.y }}
                transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
                className="scanning-button shrink-0 w-[300px] sm:w-[360px] flex justify-center items-center px-10 py-5 sm:py-6 text-xs sm:text-sm font-bold tracking-widest text-center uppercase hover:shadow-[0_0_35px_rgba(59,130,246,0.8)] border border-blue-500/50"
              >
                Start Investigation
              </motion.button>
              
              {/* Smart Architecture Button */}
              <motion.button
                onClick={() => document.getElementById('layer-3')?.scrollIntoView({ behavior: 'smooth' })}
                className="shrink-0 flex items-center justify-center w-[300px] sm:w-[360px] px-10 py-5 lg:py-4 text-xs sm:text-sm font-bold tracking-widest uppercase text-slate-300 hover:text-white border border-white/10 hover:border-blue-500/40 rounded-[2rem] transition-all duration-300 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.5)] hover:shadow-[0_0_25px_rgba(59,130,246,0.3)] bg-[#050505]/80"
              >
                <BrainCircuit className="w-5 h-5 mr-3 lg:mr-4 opacity-70 text-blue-400 group-hover:text-blue-300" /> 
                Smart Architecture
              </motion.button>
            </motion.div>
          </motion.div>
        </section>

        {/* Layer 2: The Shadow Problem (Why) */}
        <section id="layer-2" className="relative flex min-h-screen w-full items-center justify-center px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="max-w-5xl text-center flex flex-col items-center"
          >
            <h2 className="font-clash text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter text-white mb-10 leading-none drop-shadow-xl">
              THE 96% GAP
            </h2>
            <div className="w-32 h-1 bg-accent/70 mb-12 rounded-full shadow-[0_0_20px_#3b82f6]" />
            <p className="text-2xl md:text-5xl text-slate-200 font-light leading-snug max-w-4xl drop-shadow-md">
              Most of the web is a dark room for AI. <br className="hidden md:block mt-4" />
              <span className="font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] mt-4 inline-block">We provide the flashlight.</span>
            </p>
          </motion.div>
        </section>

        {/* Layer 3: The Semantic Engine (How) */}
        <section id="layer-3" className="relative flex min-h-screen w-full items-center justify-center px-4 py-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="w-full max-w-6xl glass-panel rounded-[2rem] p-10 md:p-20 overflow-hidden relative border-white/10"
          >
            <div className="absolute inset-0 bg-blue-900/5 backdrop-blur-[4px] pointer-events-none" />
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/10 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center">
              <h3 className="font-clash text-4xl md:text-6xl font-extrabold text-center mb-8 tracking-wide text-white drop-shadow-md">
                The Semantic Engine
              </h3>
              <p className="text-xl md:text-3xl text-slate-300 font-light text-center max-w-4xl mb-16 leading-relaxed">
                Converting raw <code className="bg-red-900/40 border border-red-500/30 px-3 py-1 rounded-md text-red-300 mx-1 shadow-[0_0_15px_rgba(239,68,68,0.2)]">&lt;div&gt;</code> clusters into structured <span className="font-semibold text-accent drop-shadow-[0_0_15px_rgba(59,130,246,0.5)] bg-blue-900/20 px-3 py-1 rounded-md border border-blue-500/20">Semantic Intelligence.</span>
              </p>

              <div className="w-full grid md:grid-cols-2 gap-8 lg:gap-12">
                {/* Before Terminal (Shadow) */}
                <div className="rounded-xl bg-[#050505] border border-red-500/20 overflow-hidden flex flex-col shadow-[0_0_40px_rgba(239,68,68,0.1)]">
                  <div className="bg-gradient-to-r from-black to-red-950/20 border-b border-red-900/30 py-3 px-5 flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/50 shadow-[0_0_10px_#ef4444]" />
                    <span className="text-xs font-mono text-red-300/70 font-bold tracking-[0.2em] uppercase">Raw DOM</span>
                  </div>
                  <div className="p-8 font-mono text-sm md:text-base text-slate-400 opacity-80 leading-loose">
                    <span className="text-red-400">&lt;div</span> <span className="text-orange-300">class</span>=<span className="text-green-400">"sc-bczRLJ jXbA-D"</span><span className="text-red-400">&gt;</span><br />
                    &nbsp;&nbsp;&lt;div class="css-1dbjc4n"&gt;<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&lt;span&gt;Purchase Flow&lt;/span&gt;<br />
                    &nbsp;&nbsp;&lt;/div&gt;<br />
                    <span className="text-red-400">&lt;/div&gt;</span>
                  </div>
                </div>

                {/* After Terminal (Light) */}
                <div className="rounded-xl bg-[#020617] border border-blue-500/40 overflow-hidden flex flex-col shadow-[0_0_50px_rgba(59,130,246,0.2)] relative">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.05] mix-blend-overlay"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 to-transparent"></div>
                  
                  <div className="bg-gradient-to-r from-black to-blue-950/40 border-b border-blue-500/30 py-3 px-5 flex items-center space-x-2 relative z-10">
                    <div className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_15px_#60a5fa]" />
                    <span className="text-xs font-mono text-blue-300 font-bold tracking-[0.2em] uppercase text-shadow-glow">Penumbra Map</span>
                  </div>
                  <div className="p-8 font-mono text-sm md:text-base text-blue-100 relative z-10 leading-loose">
                    <span className="text-blue-400 font-bold">ACTION_NODE:</span> <span className="text-white">{"{"}</span><br />
                    &nbsp;&nbsp;<span className="text-purple-300">"intent"</span>: <span className="text-green-300 font-medium">"Submit Transaction"</span>,<br />
                    &nbsp;&nbsp;<span className="text-purple-300">"confidence"</span>: <span className="text-green-300 font-medium">99.8</span>,<br />
                    &nbsp;&nbsp;<span className="text-purple-300">"path"</span>: <span className="text-green-300 font-medium">{"\"Cart -> Checkout\""}</span><br />
                    <span className="text-white">{"}"}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Layer 4: The Intelligence Stack (What) */}
        <section id="layer-4" className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-24 bg-black/40">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1 }}
            className="w-full max-w-5xl text-center"
          >
            <h3 className="font-clash text-4xl sm:text-6xl font-extrabold text-white mb-20 tracking-widest uppercase drop-shadow-lg">
              The Intelligence Stack
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { name: "Next.js 15", desc: "Edge Computing" },
                { name: "OpenEnv", desc: "Agent Sandboxing" },
                { name: "PyTorch", desc: "Vision Models" },
                { name: "Three.js", desc: "Spatial Cartography" }
              ].map((tech, i) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.15, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="bg-[#050505]/80 border border-white/10 backdrop-blur-xl p-10 rounded-[2rem] hover:bg-white/[0.03] hover:border-accent/40 shadow-xl hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all duration-500 cursor-crosshair group flex flex-col items-center justify-center aspect-square"
                >
                  <div className="text-3xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-br group-hover:from-blue-400 group-hover:to-purple-500 transition-all font-syne">
                    {tech.name}
                  </div>
                  <div className="text-sm font-semibold text-slate-500 uppercase tracking-[0.2em] group-hover:text-slate-200 transition-colors">
                    {tech.desc}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

      </motion.main>
    </>
  );
}