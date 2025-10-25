import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Loader, AlertTriangle, Shield, Sparkles, RotateCcw } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const Predict = () => {
  const [formData, setFormData] = useState({
    Time: 0,
    Amount: 100,
    phone_number: '',
    V1: 0, V2: 0, V3: 0, V4: 0, V5: 0, V6: 0, V7: 0, V8: 0, V9: 0, V10: 0,
    V11: 0, V12: 0, V13: 0, V14: 0, V15: 0, V16: 0, V17: 0, V18: 0, V19: 0, V20: 0,
    V21: 0, V22: 0, V23: 0, V24: 0, V25: 0, V26: 0, V27: 0, V28: 0
  })
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: field === 'phone_number' ? value : (parseFloat(value) || 0)
    }))
  }

  const generateRandomTransaction = () => {
    const randomData = {
      Time: Math.random() * 172800,
      Amount: Math.random() * 1000 + 10,
      ...Object.fromEntries(
        Array.from({ length: 28 }, (_, i) => [`V${i + 1}`, (Math.random() - 0.5) * 4])
      )
    }
    setFormData(randomData)
    toast.success('Random transaction generated!')
  }

  const loadGoodTransaction = () => {
    const goodData = {
      Time: 54000,
      Amount: 125.50,
      V1: -1.359807, V2: -0.072781, V3: 2.536347, V4: 1.378155,
      V5: -0.338321, V6: 0.462388, V7: 0.239599, V8: 0.098698,
      V9: 0.363787, V10: 0.090794, V11: -0.551600, V12: -0.617801,
      V13: -0.991390, V14: -0.311169, V15: 1.468177, V16: -0.470401,
      V17: 0.207971, V18: 0.025791, V19: 0.403993, V20: 0.251412,
      V21: -0.018307, V22: 0.277838, V23: -0.110474, V24: 0.066928,
      V25: 0.128539, V26: -0.189115, V27: 0.133558, V28: -0.021053
    }
    setFormData(goodData)
    toast.success('Good transaction loaded!')
  }

  const loadBadTransaction = () => {
    const badData = {
      Time: 84000,
      Amount: 2500.75,
      V1: -3.043541, V2: 1.264057, V3: -3.270455, V4: 2.615648,
      V5: -2.890083, V6: 1.109969, V7: -0.121359, V8: 0.175121,
      V9: 1.767709, V10: -0.451449, V11: 2.264865, V12: -2.618563,
      V13: 0.245396, V14: -1.596711, V15: 2.395507, V16: -2.294455,
      V17: -0.159749, V18: -0.780055, V19: 0.750137, V20: -0.257237,
      V21: -0.087804, V22: 0.549181, V23: 0.476201, V24: 0.451773,
      V25: 0.203711, V26: -0.246914, V27: 0.651583, V28: 0.069539
    }
    setFormData(badData)
    toast.success('Bad transaction loaded!')
  }

  const resetForm = () => {
    setFormData({
      Time: 0,
      Amount: 100,
      phone_number: '',
      V1: 0, V2: 0, V3: 0, V4: 0, V5: 0, V6: 0, V7: 0, V8: 0, V9: 0, V10: 0,
      V11: 0, V12: 0, V13: 0, V14: 0, V15: 0, V16: 0, V17: 0, V18: 0, V19: 0, V20: 0,
      V21: 0, V22: 0, V23: 0, V24: 0, V25: 0, V26: 0, V27: 0, V28: 0
    })
    setPrediction(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setPrediction(null)

    try {
      const response = await axios.post('http://localhost:8000/predict', formData)
      setPrediction(response.data)
      
      if (response.data.prediction === 0) {
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
        toast.success('Transaction is SAFE! ✅')
      } else {
        toast.error('FRAUD DETECTED! ⚠️')
        if (response.data.sms_sent) {
          toast.success(`SMS Alert sent to ${response.data.phone_number}! 📱`)
        } else if (response.data.phone_number) {
          toast.error('SMS Alert failed to send! ❌')
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH': return 'text-cyber-red'
      case 'MEDIUM': return 'text-yellow-400'
      case 'LOW': return 'text-cyber-green'
      default: return 'text-gray-400'
    }
  }

  const getRiskBgColor = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH': return 'bg-cyber-red/20 border-cyber-red'
      case 'MEDIUM': return 'bg-yellow-400/20 border-yellow-400'
      case 'LOW': return 'bg-cyber-green/20 border-cyber-green'
      default: return 'bg-gray-400/20 border-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 p-6 relative overflow-hidden">
      {/* Dynamic Background Animation */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-blue rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-cyber-purple rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-cyber-green rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white neon-text mb-2">
            Transaction Fraud Prediction
          </h1>
          <p className="text-gray-400">
            Enter transaction details to get real-time fraud detection results
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Transaction Data</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={loadGoodTransaction}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-cyber-green hover:text-white transition-colors"
                >
                  <Shield className="h-4 w-4" />
                  <span>Good</span>
                </button>
                <button
                  onClick={loadBadTransaction}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-cyber-red hover:text-white transition-colors"
                >
                  <AlertTriangle className="h-4 w-4" />
                  <span>Bad</span>
                </button>
                <button
                  onClick={generateRandomTransaction}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-cyber-blue hover:text-white transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Random</span>
                </button>
                <button
                  onClick={resetForm}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Time, Amount and Phone */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Time (seconds)
                  </label>
                  <input
                    type="number"
                    value={formData.Time}
                    onChange={(e) => handleInputChange('Time', e.target.value)}
                    className="cyber-input w-full"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    value={formData.Amount}
                    onChange={(e) => handleInputChange('Amount', e.target.value)}
                    className="cyber-input w-full"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Phone (SMS Alert)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone_number}
                    onChange={(e) => handleInputChange('phone_number', e.target.value)}
                    className="cyber-input w-full"
                    placeholder="+1234567890"
                  />
                </div>
              </div>

              {/* PCA Features */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  PCA Features (V1-V28)
                </label>
                <div className="mb-4">
                  <textarea
                    placeholder="Enter V1-V28 values separated by commas (e.g., -1.36, -0.07, 2.54, ...)" 
                    className="cyber-input w-full h-20 text-sm"
                    onChange={(e) => {
                      const values = e.target.value.split(',').map(v => parseFloat(v.trim()) || 0)
                      const newData = { ...formData }
                      values.forEach((val, i) => {
                        if (i < 28) newData[`V${i + 1}`] = val
                      })
                      setFormData(newData)
                    }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-3 max-h-64 overflow-y-auto scrollbar-hide">
                  {Array.from({ length: 28 }, (_, i) => (
                    <div key={i}>
                      <label className="block text-xs text-gray-400 mb-1">V{i + 1}</label>
                      <input
                        type="number"
                        value={formData[`V${i + 1}`]}
                        onChange={(e) => handleInputChange(`V${i + 1}`, e.target.value)}
                        className="cyber-input w-full text-xs"
                        step="0.001"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                className="cyber-button w-full flex items-center justify-center space-x-2"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                {loading ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Target className="h-4 w-4" />
                    <span>Predict Fraud</span>
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6">Prediction Results</h2>

            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <Loader className="h-12 w-12 text-cyber-blue animate-spin mb-4" />
                  <p className="text-gray-400">Analyzing transaction...</p>
                </motion.div>
              )}

              {!loading && !prediction && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <Target className="h-12 w-12 text-gray-600 mb-4" />
                  <p className="text-gray-400 text-center">
                    Enter transaction details and click "Predict Fraud" to get results
                  </p>
                </motion.div>
              )}

              {!loading && prediction && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Main Result */}
                  <div className={`p-6 rounded-lg border-2 ${getRiskBgColor(prediction.risk_level)}`}>
                    <div className="flex items-center justify-center mb-4">
                      {prediction.prediction === 1 ? (
                        <AlertTriangle className="h-16 w-16 text-cyber-red" />
                      ) : (
                        <Shield className="h-16 w-16 text-cyber-green" />
                      )}
                    </div>
                    
                    <div className="text-center">
                      <h3 className="text-2xl font-bold text-white mb-2">
                        {prediction.prediction === 1 ? 'FRAUD DETECTED' : 'TRANSACTION SAFE'}
                      </h3>
                      <p className={`text-lg font-semibold ${getRiskColor(prediction.risk_level)}`}>
                        Risk Level: {prediction.risk_level}
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass-card p-4">
                      <p className="text-gray-400 text-sm mb-1">Fraud Probability</p>
                      <p className="text-2xl font-bold text-white">
                        {(prediction.probability * 100).toFixed(1)}%
                      </p>
                    </div>
                    
                    <div className="glass-card p-4">
                      <p className="text-gray-400 text-sm mb-1">Prediction</p>
                      <p className="text-2xl font-bold text-white">
                        {prediction.prediction === 1 ? 'FRAUD' : 'SAFE'}
                      </p>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="text-center text-sm text-gray-400">
                    Analyzed at: {new Date(prediction.timestamp).toLocaleString()}
                  </div>

                  {/* Recommendations */}
                  <div className="glass-card p-4">
                    <h4 className="font-semibold text-white mb-2">Recommendations</h4>
                    {prediction.prediction === 1 ? (
                      <ul className="text-sm text-gray-300 space-y-1">
                        <li>• Block transaction immediately</li>
                        <li>• Contact customer for verification</li>
                        <li>• Review account activity</li>
                        <li>• Consider temporary account freeze</li>
                      </ul>
                    ) : (
                      <ul className="text-sm text-gray-300 space-y-1">
                        <li>• Transaction appears legitimate</li>
                        <li>• Process normally</li>
                        <li>• Continue monitoring</li>
                        <li>• No immediate action required</li>
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Confetti Effect */}
        <AnimatePresence>
          {showConfetti && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none z-50"
            >
              {Array.from({ length: 50 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-cyber-green rounded-full"
                  initial={{
                    x: Math.random() * window.innerWidth,
                    y: -10,
                    rotate: 0,
                  }}
                  animate={{
                    y: window.innerHeight + 10,
                    rotate: 360,
                  }}
                  transition={{
                    duration: Math.random() * 2 + 1,
                    delay: Math.random() * 0.5,
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Predict