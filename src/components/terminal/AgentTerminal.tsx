"use client"
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function AgentTerminal({ logs }: { logs: string[] }) {
  const terminalEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [logs])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full h-full flex flex-col bg-[#020617]/80 backdrop-blur-2xl border border-blue-500/30 rounded-[2rem] p-6 lg:p-8 font-mono text-sm shadow-[0_0_50px_rgba(59,130,246,0.15)]"
    >
      <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-5">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-slate-400 text-xs font-bold tracking-[0.2em] uppercase hidden sm:block">Penumbra_Inference_Core</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_#3b82f6]"></div>
          <span className="text-blue-500/60 text-xs tracking-widest">LIVE_LINK</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-3 pb-4">
        {logs.map((log, i) => (
          <div key={i} className={`flex gap-4 p-2 rounded-md ${log.includes('Reward') ? 'bg-white/5 border border-white/5 text-blue-200' : ''}`}>
             <span className="text-blue-500/50 shrink-0 font-bold">[{new Date().toLocaleTimeString()}]</span>
             <span className={`leading-relaxed font-mono ${log.includes('ERROR') ? 'text-red-400' : 'text-slate-300'}`}>{log}</span>
          </div>
        ))}
        <div className="animate-pulse text-blue-400 mt-2 text-xl font-bold">_</div>
        <div ref={terminalEndRef} />
      </div>
    </motion.div>
  )
}