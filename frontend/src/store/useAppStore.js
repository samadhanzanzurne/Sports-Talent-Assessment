import { create } from 'zustand'

const useAppStore = create((set, get) => ({
  // ── Athlete ─────────────────────────────────────────────────────
  athletes: [],
  selectedAthlete: null,

  setAthletes: (athletes) => set({ athletes }),
  setSelectedAthlete: (athlete) => set({ selectedAthlete: athlete }),

  // ── Assessment ───────────────────────────────────────────────────
  currentAssessment: null,
  assessmentResult: null,

  setCurrentAssessment: (a) => set({ currentAssessment: a }),
  setAssessmentResult: (r) => set({ assessmentResult: r }),

  // ── Camera / Pose Session ─────────────────────────────────────────
  isRecording: false,
  repCount: 0,
  metricValue: 0,
  currentPhase: 'idle',
  poseState: {},

  setIsRecording: (v) => set({ isRecording: v }),
  setRepCount: (v) => set({ repCount: v }),
  setMetricValue: (v) => set({ metricValue: v }),
  setCurrentPhase: (v) => set({ currentPhase: v }),
  setPoseState: (v) => set({ poseState: v }),
  resetSession: () => set({
    isRecording: false, repCount: 0,
    metricValue: 0, currentPhase: 'idle', poseState: {}
  }),

  // ── Toast notification ────────────────────────────────────────────
  toast: null,
  showToast: (message, type = 'info') => {
    set({ toast: { message, type, id: Date.now() } })
    setTimeout(() => set({ toast: null }), 4000)
  },
}))

export default useAppStore
