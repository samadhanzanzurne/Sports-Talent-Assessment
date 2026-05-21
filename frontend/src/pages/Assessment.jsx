import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Camera, StopCircle, UploadCloud, CheckCircle, Loader, FileVideo, RefreshCw } from 'lucide-react'
import { getAthlete, uploadAssessment } from '../api/client'
import useAppStore from '../store/useAppStore'

const pageV = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } }

const TESTS = [
  { value: 'situps',      label: 'Sit-Ups',       emoji: '🏋️', desc: 'Count your reps — we track hip angle per frame' },
  { value: 'jump',        label: 'Vertical Jump',  emoji: '🦘', desc: 'We measure ankle displacement to estimate jump height' },
  { value: 'sprint',      label: 'Sprint Speed',   emoji: '🏃', desc: 'Sprint across the frame — we time landmark crossing' },
  { value: 'shuttle',     label: 'Shuttle Run',    emoji: '🔄', desc: 'Shuttle back and forth — we count direction reversals' },
  { value: 'flexibility', label: 'Flexibility',    emoji: '🧘', desc: 'Sit and reach forward — we measure spine lean angle' },
]

export default function Assessment() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useAppStore()
  const [athlete, setAthlete] = useState(null)
  const [testType, setTestType] = useState('situps')
  const [recording, setRecording] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [recordedBlob, setRecordedBlob] = useState(null)
  const [stream, setStream] = useState(null)
  const [cameraError, setCameraError] = useState(null)
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const fileInputRef = useRef(null)

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('video/')) {
      showToast('Please upload a valid video file', 'error')
      return
    }
    if (stream) {
      stream.getTracks().forEach(t => t.stop())
      setStream(null)
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
      videoRef.current.src = URL.createObjectURL(file)
      videoRef.current.controls = true
    }
    setRecordedBlob(file)
    setCameraError(null) // clear camera error so video can display
  }

  useEffect(() => {
    getAthlete(id).then(setAthlete).catch(() => showToast('Athlete not found', 'error'))
    return () => { if (stream) stream.getTracks().forEach(t => t.stop()) }
  }, [id])

  const startCamera = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      setStream(s)
      if (videoRef.current) videoRef.current.srcObject = s
    } catch (e) { setCameraError('Camera access denied. Please allow camera permissions.') }
  }, [])

  useEffect(() => { startCamera() }, [startCamera])

  const startRecording = () => {
    if (!stream) return
    chunksRef.current = []
    const mr = new MediaRecorder(stream, { mimeType: 'video/webm' })
    mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mr.onstop = () => {
      try {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' })
        // Convert Blob to File before upload
        const file = new File([blob], 'assessment.webm', { type: 'video/webm', lastModified: Date.now() })
        console.log('Video recording stopped. File created:', { name: file.name, size: file.size, type: file.type })
        setRecordedBlob(file)
      } catch (err) {
        console.error('Error creating video file:', err)
        showToast('Error saving recorded video', 'error')
      }
    }
    mr.start(100)
    mediaRecorderRef.current = mr
    setRecording(true)
    setRecordedBlob(null)
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  const handleUpload = async () => {
    if (!recordedBlob) {
      console.warn("No video recorded yet")
      return
    }
    
    console.log("Preparing upload...", {
      fileName: recordedBlob.name,
      fileSize: recordedBlob.size,
      fileType: recordedBlob.type
    })

    const fd = new FormData()
    fd.append('video', recordedBlob) // Filename is already in the File object
    fd.append('athlete_id', id)
    fd.append('test_type', testType)
    try {
      setUploading(true)
      const result = await uploadAssessment(fd, setProgress)
      console.log('Upload successful. Result:', result)
      showToast('Assessment complete!', 'success')
      navigate(`/results/${result.assessmentId}`)
    } catch (e) {
      console.error('Upload failed error:', e)
      showToast(e?.response?.data?.detail || 'Upload failed', 'error')
    } finally { setUploading(false) }
  }

  return (
    <motion.div variants={pageV} initial="initial" animate="animate" exit="exit"
      style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem' }}>
          <Camera size={24} color="#22C55E" style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
          Fitness Assessment
        </h1>
        {athlete && <p style={{ color: '#64748b' }}>Recording for: <span style={{ color: '#22C55E', fontWeight: 600 }}>{athlete.name}</span> — {athlete.sport}</p>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Camera */}
        <div className="glass-card" style={{ padding: '1rem', overflow: 'hidden' }}>
          {cameraError && !recordedBlob ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#f87171' }}>
              <Camera size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
              <p>{cameraError}</p>
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              <video ref={videoRef} autoPlay muted playsInline
                style={{ width: '100%', borderRadius: '0.75rem', background: '#000', maxHeight: '480px', objectFit: 'cover' }} />
              {recording && (
                <div style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  background: 'rgba(239,68,68,0.9)', color: 'white',
                  padding: '0.3rem 0.75rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'white', animation: 'pulse-ring 1.5s infinite' }} />
                  REC
                </div>
              )}
              {recordedBlob && !recording && (
                <div style={{
                  position: 'absolute', top: '1rem', left: '1rem',
                  background: 'rgba(16,185,129,0.9)', color: 'white',
                  padding: '0.3rem 0.75rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                }}>
                  <CheckCircle size={14} /> Ready to upload
                </div>
              )}
            </div>
          )}

          {/* Controls */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {!recording && !recordedBlob ? (
              <>
                <button onClick={startRecording} disabled={!!cameraError || uploading} className="btn-gradient"
                  style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Camera size={18} /> Start Recording
                </button>
                <input type="file" accept="video/*" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />
                <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn-ghost"
                  style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileVideo size={18} /> Upload File
                </button>
              </>
            ) : recording ? (
              <button onClick={stopRecording}
                style={{ padding: '0.75rem 2rem', borderRadius: '0.75rem', fontSize: '0.95rem', fontWeight: 700,
                  background: 'rgba(239,68,68,0.15)', border: '2px solid #ef4444', color: '#f87171', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <StopCircle size={18} /> Stop Recording
              </button>
            ) : null}

            {recordedBlob && !recording && (
              <>
                <button onClick={() => {
                  setRecordedBlob(null);
                  if (videoRef.current) { videoRef.current.src = ""; videoRef.current.controls = false; }
                  startCamera();
                }} disabled={uploading} className="btn-ghost"
                  style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <RefreshCw size={18} /> Clear
                </button>
                <button onClick={handleUpload} disabled={uploading}
                  style={{ padding: '0.75rem 2rem', borderRadius: '0.75rem', fontSize: '0.95rem', fontWeight: 700,
                    background: 'rgba(16,185,129,0.15)', border: '2px solid #10b981', color: '#6ee7b7', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {uploading ? <><Loader size={16} className="spin" /> Analyzing... {progress}%</> : <><UploadCloud size={18} /> Analyze Video</>}
                </button>
              </>
            )}
          </div>
          {uploading && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                <motion.div style={{ height: '100%', background: 'linear-gradient(90deg,#22C55E,#16A34A)', borderRadius: 3 }} animate={{ width: `${progress}%` }} />
              </div>
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>Analyzing pose data with AI...</p>
            </div>
          )}
        </div>

        {/* Test selector panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontWeight: 700, color: 'white', fontSize: '1rem' }}>Select Test</h3>
          {TESTS.map(t => (
            <button key={t.value} onClick={() => !recording && setTestType(t.value)} style={{
              textAlign: 'left', padding: '1rem', borderRadius: '0.75rem', cursor: recording ? 'not-allowed' : 'pointer',
              background: testType === t.value ? 'rgba(34,211,238,0.12)' : 'rgba(255,255,255,0.03)',
              border: testType === t.value ? '2px solid #22C55E' : '1px solid rgba(255,255,255,0.07)',
              transition: 'all 0.2s',
            }}>
              <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{t.emoji} <span style={{ color: testType === t.value ? '#22C55E' : 'white', fontWeight: 700, fontSize: '0.9rem' }}>{t.label}</span></div>
              <p style={{ color: '#64748b', fontSize: '0.78rem', lineHeight: 1.5 }}>{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: '1fr 340px'"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.div>
  )
}

