import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertTriangle, 
  Shield, 
  Activity, 
  TrendingUp, 
  Clock,
  DollarSign,
  Eye,
  Trash2
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useSocket } from '../utils/SocketContext'

const Dashboard = () => {
  const { transactions, fraudCount, totalCount, connected, clearTransactions } = useSocket()
  const [chartData, setChartData] = useState([])
  const [selectedTransaction, setSelectedTransaction] = useState(null)

  useEffect(() => {
    // Update chart data every 5 seconds
    const interval = setInterval(() => {
      const now = new Date()
      const last10Minutes = transactions.filter(t => {
        const transactionTime = new Date(t.prediction.timestamp)
        return now - transactionTime < 10 * 60 * 1000 // 10 minutes
      })

      const fraudData = last10Minutes.reduce((acc, t) => {
        const minute = new Date(t.prediction.timestamp).getMinutes()
        const key = `${Math.floor(minute / 2) * 2}min`
        
        if (!acc[key]) {
          acc[key] = { time: key, fraud: 0, safe: 0 }
        }
        
        if (t.prediction.prediction === 1) {
          acc[key].fraud++
        } else {
          acc[key].safe++
        }
        
        return acc
      }, {})

      setChartData(Object.values(fraudData).slice(-10))
    }, 5000)

    return () => clearInterval(interval)
  }, [transactions])

  const fraudRate = totalCount > 0 ? ((fraudCount / totalCount) * 100).toFixed(1) : 0
  const pieData = [
    { name: 'Safe', value: totalCount - fraudCount, color: '#39ff14' },
    { name: 'Fraud', value: fraudCount, color: '#ff073a' }
  ]

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH': return 'text-cyber-red'
      case 'MEDIUM': return 'text-yellow-400'
      case 'LOW': return 'text-cyber-green'
      default: return 'text-gray-400'
    }
  }

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-dark-bg p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white neon-text mb-2">
            Real-time Fraud Detection Dashboard
          </h1>
          <p className="text-gray-400">
            Monitoring transactions in real-time • Status: {connected ? 'ONLINE' : 'OFFLINE'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Transactions</p>
                <p className="text-2xl font-bold text-white">{totalCount.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-cyber-blue" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Fraud Detected</p>
                <p className="text-2xl font-bold text-cyber-red">{fraudCount.toLocaleString()}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-cyber-red" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Fraud Rate</p>
                <p className="text-2xl font-bold text-yellow-400">{fraudRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-yellow-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Safe Transactions</p>
                <p className="text-2xl font-bold text-cyber-green">{(totalCount - fraudCount).toLocaleString()}</p>
              </div>
              <Shield className="h-8 w-8 text-cyber-green" />
            </div>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Line Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Transaction Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a1a', 
                    border: '1px solid #00f5ff',
                    borderRadius: '8px'
                  }} 
                />
                <Line type="monotone" dataKey="safe" stroke="#39ff14" strokeWidth={2} />
                <Line type="monotone" dataKey="fraud" stroke="#ff073a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Transaction Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a1a', 
                    border: '1px solid #00f5ff',
                    borderRadius: '8px'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Transaction Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Live Transaction Feed</h3>
            <button
              onClick={clearTransactions}
              className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <div className="max-h-96 overflow-y-auto scrollbar-hide">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-dark-card">
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-2 px-3 text-gray-400">Time</th>
                    <th className="text-left py-2 px-3 text-gray-400">Amount</th>
                    <th className="text-left py-2 px-3 text-gray-400">Risk Level</th>
                    <th className="text-left py-2 px-3 text-gray-400">Probability</th>
                    <th className="text-left py-2 px-3 text-gray-400">Status</th>
                    <th className="text-left py-2 px-3 text-gray-400">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {transactions.map((transaction, index) => (
                      <motion.tr
                        key={transaction.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        className={`border-b border-gray-800 hover:bg-white/5 ${
                          transaction.prediction.prediction === 1 ? 'fraud-alert' : 'safe-transaction'
                        }`}
                      >
                        <td className="py-2 px-3 text-gray-300">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(transaction.prediction.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-white font-mono">
                          {formatAmount(transaction.transaction.Amount)}
                        </td>
                        <td className={`py-2 px-3 font-semibold ${getRiskColor(transaction.prediction.risk_level)}`}>
                          {transaction.prediction.risk_level}
                        </td>
                        <td className="py-2 px-3 text-gray-300">
                          {(transaction.prediction.probability * 100).toFixed(1)}%
                        </td>
                        <td className="py-2 px-3">
                          {transaction.prediction.prediction === 1 ? (
                            <span className="px-2 py-1 text-xs bg-cyber-red/20 text-cyber-red rounded">
                              FRAUD
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs bg-cyber-green/20 text-cyber-green rounded">
                              SAFE
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <button
                            onClick={() => setSelectedTransaction(transaction)}
                            className="text-cyber-blue hover:text-white transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              
              {transactions.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No transactions yet. Waiting for real-time data...
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Transaction Detail Modal */}
        <AnimatePresence>
          {selectedTransaction && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedTransaction(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass-card p-6 max-w-2xl w-full max-h-96 overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-semibold text-white mb-4">Transaction Details</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Transaction ID</p>
                    <p className="text-white font-mono">{selectedTransaction.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Amount</p>
                    <p className="text-white font-mono">{formatAmount(selectedTransaction.transaction.Amount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Risk Level</p>
                    <p className={`font-semibold ${getRiskColor(selectedTransaction.prediction.risk_level)}`}>
                      {selectedTransaction.prediction.risk_level}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Fraud Probability</p>
                    <p className="text-white">{(selectedTransaction.prediction.probability * 100).toFixed(2)}%</p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-gray-400 mb-2">Feature Summary (V1-V5)</p>
                  <div className="grid grid-cols-5 gap-2 text-xs">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="bg-dark-card p-2 rounded">
                        <p className="text-gray-400">V{i}</p>
                        <p className="text-white font-mono">
                          {selectedTransaction.transaction[`V${i}`]?.toFixed(3) || 'N/A'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="mt-4 cyber-button w-full"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Dashboard