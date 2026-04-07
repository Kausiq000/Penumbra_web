import { create } from 'zustand';
import { fetchLiveEnvironment, sendAction } from '@/lib/api';

export interface DOMNode {
  id: string;
  css_selector?: string; // Legacy
  selector?: string; // Native playwright
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  difficulty: 'hard' | 'medium' | 'easy';
  violation_type: string;
  broken_tag: string;
  broken_snippet: string;
  fixed_snippet: string;
  help_text: string;
  fixed: boolean;
  reasoning: string;
}

interface RLState {
  domTree: DOMNode[];
  legalActions: any[];
  cumulativeReward: number;
  prevReward: number;
  baselineScore: number;
  stepsTaken: number;
  isDone: boolean;
  terminalLogs: string[];
  isRunning: boolean;
  isScraping: boolean;
  fetchComplete: boolean;
  targetUrl: string;
  authStatus: 'Simulation' | 'Commit';
  difficultyLevel: string;
  
  // Human in the Loop
  pendingVerification: any | null; 
  
  isHUDVisible: boolean;
  
  setAuthStatus: (status: 'Simulation' | 'Commit') => void;
  setDifficultyLevel: (level: string) => void;
  setHUDVisible: (v: boolean) => void;
  startFetch: (url: string) => Promise<void>;
  
  queueNextStep: () => void;
  approveStep: () => Promise<void>;
  rejectStep: () => void;
  
  stopScan: () => void;
}

export const useRLStore = create<RLState>((set, get) => ({
  domTree: [],
  legalActions: [],
  cumulativeReward: 0.0,
  prevReward: 0.0,
  baselineScore: 0.0,
  stepsTaken: 0,
  isDone: false,
  fetchComplete: false,
  terminalLogs: ["Awaiting Target Node Domain Input..."],
  isRunning: false,
  isScraping: false,
  targetUrl: '',
  authStatus: 'Simulation',
  difficultyLevel: 'Medium',
  
  pendingVerification: null,
  generatedPatch: [],
  isHUDVisible: false,

  setAuthStatus: (status) => set({ authStatus: status }),
  setDifficultyLevel: (level) => set({ difficultyLevel: level }),
  setHUDVisible: (v) => set({ isHUDVisible: v }),

  startFetch: async (url: string) => {
    try {
      set({ 
        targetUrl: url,
        isScraping: true,
        fetchComplete: false,
        terminalLogs: [`[PLAYWRIGHT] Synchronizing Headless Shadow DOM -> ${url}`, "-- Launching Axe-Core Instance..."],
        prevReward: get().cumulativeReward,
        stepsTaken: 0,
        isDone: false,
        isRunning: false,
        pendingVerification: null,
        generatedPatch: [],
        isHUDVisible: false
      });
      const data = await fetchLiveEnvironment(url, get().difficultyLevel);
      const isSecure = data.done && data.dom_state.length === 0;
      
      set({
        domTree: data.dom_state,
        legalActions: data.legal_actions,
        baselineScore: data.baseline_score,
        cumulativeReward: data.cumulative_reward || get().cumulativeReward, // load global persistence
        fetchComplete: true,
        isScraping: false,
        isDone: isSecure,
        isRunning: !isSecure,
        isHUDVisible: isSecure,
        terminalLogs: [
          `[EVALUATION COMPLETE] Target: ${url} | Baseline Weight: ${data.baseline_score}`, 
          isSecure 
             ? `[VERIFIED] 0 Mathematical Violations Detected.` 
             : `[WARNING] Computed ${data.dom_state.length} structural vulnerabilities.`
        ]
      });
    } catch (e) {
      set(state => ({ isScraping: false, fetchComplete: false, terminalLogs: [...state.terminalLogs, "System connection timeout."] }));
    }
  },

  queueNextStep: () => {
    const { isRunning, isDone, legalActions, pendingVerification } = get();
    if (!isRunning || isDone || legalActions.length === 0 || pendingVerification) {
        if (isDone) set({ isRunning: false, isHUDVisible: get().generatedPatch.length > 0 });
        return;
    }

    const legalAction = legalActions[0];
    let fix_type = legalAction.available_fixes[0]; 
    let proposed_value = "<nav></nav>"; 
    
    const node = get().domTree.find(n => n.id === legalAction.element_id);
    if (!node) return;
    
    if (node.violation_type === "region" || node.violation_type === "landmark-one-main" || node.difficulty === "hard") { 
        fix_type = "TAG_CONVERSION"; 
        proposed_value = `<nav class="menu" role="navigation">\n  [Semantic Landmark Region]\n</nav>`; 
    }
    else if (node.violation_type === "button-name" || node.difficulty === "medium") { 
        fix_type = "TAG_CONVERSION"; 
        proposed_value = `<button class="submit-action" aria-label="System Authorized Event" tabIndex={0}>\n  Action\n</button>`; 
    }
    else { 
        fix_type = "ALT_INJECTION"; 
        proposed_value = `<img src="local-asset.png" alt="Descriptive semantic meaning for non-visual parsers">`; 
    }

    const actionPayload = {
      element_id: legalAction.element_id,
      fix_type: fix_type,
      proposed_value: proposed_value
    };
    
    set({
      pendingVerification: {
         action: actionPayload,
         node: node
      }
    });
  },
  
  rejectStep: () => {
      set(state => ({ 
         pendingVerification: null, 
         terminalLogs: [...state.terminalLogs, "[HUMAN-IN-THE-LOOP]: Sequence aborted by operator."] 
      }));
      set({ isRunning: false });
  },

  approveStep: async () => {
    const { pendingVerification, authStatus, generatedPatch } = get();
    if (!pendingVerification) return;
    
    const actionPayload = pendingVerification.action;
    const targetNode = pendingVerification.node;
    const cssSel = targetNode.css_selector || targetNode.selector;
    
    set({ pendingVerification: null });

    try {
      const data = await sendAction(actionPayload);
      const commitLog = authStatus === 'Commit' ? '[AUTH-COMMIT] SOURCE MERGE: ' : '[SIMULATION] PATCH EVAL: ';
      
      const newPatch = [...generatedPatch, { 
         css_selector: cssSel, 
         semantic_fix: actionPayload.proposed_value 
      }];
      
      set(state => ({
        domTree: data.observation.dom_state,
        legalActions: data.observation.legal_actions,
        prevReward: state.cumulativeReward,          
        cumulativeReward: data.observation.cumulative_reward, // Use global cumulative from backend
        isDone: data.done,
        stepsTaken: state.stepsTaken + 1,
        generatedPatch: newPatch,
        isHUDVisible: data.done,
        terminalLogs: [
          ...state.terminalLogs, 
          `${commitLog} Translating logic across -> ${cssSel}`,
          data.agent_reasoning
        ]
      }));
      
      if (data.done) {
        set({ isRunning: false, terminalLogs: [...get().terminalLogs, "[ALERT] EPISODE SECURED. HALTING REWARD LOOP. FINAL PATCH READY."] });
      }
    } catch (e) {
      set(state => ({ isRunning: false, terminalLogs: [...state.terminalLogs, "System Compiler Exception Hit."] }));
    }
  },
  
  stopScan: () => set({ isRunning: false, pendingVerification: null })
}));
