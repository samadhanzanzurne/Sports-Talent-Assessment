import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 300000, // Increased to 5 minutes for heavy AI video processing
})

// ── Athletes ──────────────────────────────────────────────────────
export const getAthletes = (sport) =>
  API.get('/athletes', { params: sport ? { sport } : {} }).then(r => r.data)

export const getAthlete = (id) =>
  API.get(`/athletes/${id}`).then(r => r.data)

export const createAthlete = (data) =>
  API.post('/athletes', data).then(r => r.data)

export const deleteAthlete = (id) =>
  API.delete(`/athletes/${id}`)

// ── Assessments ───────────────────────────────────────────────────
export const getAthleteAssessments = (athleteId) =>
  API.get(`/assessments/${athleteId}`).then(r => r.data)

export const getAssessmentResult = (id) =>
  API.get(`/assessments/result/${id}`).then(r => r.data)

export const uploadAssessment = (formData, onProgress) =>
  API.post('/assessments/upload', formData, {
    // DO NOT manually set Content-Type for FormData, Axios will do it automatically and include the required boundary
    onUploadProgress: (e) => onProgress && onProgress(Math.round(e.loaded / e.total * 100)),
  }).then(r => r.data)

// ── Pose ──────────────────────────────────────────────────────────
export const analyzeFrame = (payload) =>
  API.post('/pose/analyze-frame', payload).then(r => r.data)
