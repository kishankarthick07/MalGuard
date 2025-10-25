import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './utils/AuthContext'
import { SocketProvider } from './utils/SocketContext'
import Login from './pages/Login'
import Predict from './pages/Predict'
import Navbar from './components/Navbar'
import ParticleBackground from './components/ParticleBackground'

function AppContent() {
  const { token } = useAuth()

  if (!token) {
    return <Login />
  }

  return (
    <SocketProvider>
      <div className="min-h-screen bg-dark-bg relative overflow-hidden">
        <ParticleBackground />
        <Navbar />
        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<Navigate to="/predict" replace />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="*" element={<Navigate to="/predict" replace />} />
          </Routes>
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a1a',
              color: '#fff',
              border: '1px solid #00f5ff',
            },
          }}
        />
      </div>
    </SocketProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  )
}

export default App