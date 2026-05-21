import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import Home from './pages/Home'
import Athletes from './pages/Athletes'
import NewAthlete from './pages/NewAthlete'
import Assessment from './pages/Assessment'
import Results from './pages/Results'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />
      <Toast />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/athletes" element={<Athletes />} />
          <Route path="/athletes/new" element={<NewAthlete />} />
          <Route path="/assess/:id" element={<Assessment />} />
          <Route path="/results/:id" element={<Results />} />
          <Route path="/dashboard/:id" element={<Dashboard />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}

