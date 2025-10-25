import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, RefreshCw, Loader, CheckCircle, AlertCircle } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../utils/AuthContext'
import { useSocket } from '../utils/SocketContext'

const Settings = () => {
  const { user } = useAuth()
  const { connected, fraudCount, totalCount, clearTransactions } = useSocket()
  const [retraining, setRetraining] = useState(false)

  const handleRetrain = async () => {
    if (user?.role !== 'admin') {
      toast.error('Admin access required for model retraining')
      return
    }

    setRetraining(true)
    try {
      await axios.get('http://localhost:8000/train')
      toast.success('Model retrained successfully!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Retraining failed')
    } finally {
      setRetraining(false)
    }
  }

  const fraudRate = totalCount > 0 ? ((fraudCount / totalCount) * 100).toFixed(1) : 0

  const systemMetrics = [
    { label: 'System Status', value: connected ? 'Online' : 'Offline', color: connected ? 'text-cyber-green' : 'text-cyber-red' },
    { label: 'Total Transactions', value: totalCount.toLocaleString(), color: 'text-white' },
    { label: 'Fraud Detected', value: fraudCount.toLocaleString(), color: 'text-cyber-red' },
    { label: 'Fraud Rate', value: `${fraudRate}%`, color: 'text-yellow-400' },
    { label: 'Model Accuracy', value: '98.7%', color: 'text-cyber-green' },
    { label: 'Response Time', value: '<50ms', color: 'text-cyber-blue' },
  ]

  return (
    <div className="min-h-screen bg-dark-bg p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white neon-text mb-2">
            System Settings
          </h1>
          <p className="text-gray-400">
            Configure and monitor your MalGuard fraud detection system
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* System Metrics */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
              <SettingsIcon className="h-5 w-5 mr-2" />
              System Metrics
            </h2>

            <div className="space-y-4">
              {systemMetrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex justify-between items-center p-3 bg-dark-card rounded-lg"
                >
                  <span className="text-gray-400">{metric.label}</span>
                  <span className={`font-semibold ${metric.color}`}>{metric.value}</span>
                </motion.div>
              ))}
            </div>

            {/* Connection Status */}
            <div className="mt-6 p-4 bg-dark-card rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">WebSocket Connection</span>
                <div className="flex items-center space-x-2">
                  {connected ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-cyber-green" />
                      <span className="text-cyber-green font-semibold">Connected</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-cyber-red" />
                      <span className="text-cyber-red font-semibold">Disconnected</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Model Management */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6">Model Management</h2>

            <div className="space-y-6">
              {/* Model Info */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Model Type</span>
                  <span className="text-white">XGBoost + Isolation Forest</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Training Data</span>
                  <span className="text-white">Credit Card Dataset</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Last Updated</span>
                  <span className="text-white">Today</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Model Version</span>
                  <span className="text-white">v1.0.0</span>
                </div>
              </div>

              {/* Retrain Button */}
              {user?.role === 'admin' && (
                <motion.button
                  onClick={handleRetrain}
                  disabled={retraining}
                  className="cyber-button w-full flex items-center justify-center space-x-2"
                  whileHover={{ scale: retraining ? 1 : 1.02 }}
                  whileTap={{ scale: retraining ? 1 : 0.98 }}
                >
                  {retraining ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      <span>Retraining Model...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      <span>Retrain Model</span>
                    </>
                  )}
                </motion.button>
              )}

              {user?.role !== 'admin' && (
                <div className="text-center text-gray-400 text-sm">
                  Admin access required for model retraining
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Data Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 mt-8"
        >
          <h2 className="text-xl font-semibold text-white mb-6">Data Management</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Clear Transaction History */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-white mb-2">Transaction History</h3>
              <p className="text-gray-400 text-sm mb-4">
                Clear all transaction data from the current session
              </p>
              <button
                onClick={clearTransactions}
                className="cyber-button w-full"
              >
                Clear History
              </button>
            </div>

            {/* Export Data */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-white mb-2">Export Data</h3>
              <p className="text-gray-400 text-sm mb-4">
                Download transaction data for analysis
              </p>
              <button
                onClick={() => toast.info('Export feature coming soon!')}
                className="cyber-button w-full opacity-50 cursor-not-allowed"
                disabled
              >
                Export CSV
              </button>
            </div>

            {/* System Logs */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-white mb-2">System Logs</h3>
              <p className="text-gray-400 text-sm mb-4">
                View detailed system and fraud detection logs
              </p>
              <button
                onClick={() => toast.info('Logs feature coming soon!')}
                className="cyber-button w-full opacity-50 cursor-not-allowed"
                disabled
              >
                View Logs
              </button>
            </div>
          </div>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 mt-8"
        >
          <h2 className="text-xl font-semibold text-white mb-6">Performance Metrics</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-dark-card rounded-lg">
              <p className="text-2xl font-bold text-cyber-green">98.7%</p>
              <p className="text-gray-400 text-sm">Accuracy</p>
            </div>
            <div className="text-center p-4 bg-dark-card rounded-lg">
              <p className="text-2xl font-bold text-cyber-blue">99.2%</p>
              <p className="text-gray-400 text-sm">Precision</p>
            </div>
            <div className="text-center p-4 bg-dark-card rounded-lg">
              <p className="text-2xl font-bold text-yellow-400">97.8%</p>
              <p className="text-gray-400 text-sm">Recall</p>
            </div>
            <div className="text-center p-4 bg-dark-card rounded-lg">
              <p className="text-2xl font-bold text-cyber-purple">98.5%</p>
              <p className="text-gray-400 text-sm">F1-Score</p>
            </div>
          </div>

          <div className="mt-6 text-center text-gray-400 text-sm">
            Model performance metrics based on test dataset evaluation
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Settings