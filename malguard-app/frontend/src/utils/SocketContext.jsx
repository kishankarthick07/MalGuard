import React, { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'

const SocketContext = createContext()

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [transactions, setTransactions] = useState([])
  const [fraudCount, setFraudCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  useEffect(() => {
    const newSocket = io('http://localhost:8000', {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      setConnected(true)
      toast.success('Connected to MalGuard system')
    })

    newSocket.on('disconnect', () => {
      setConnected(false)
      toast.error('Disconnected from MalGuard system')
    })

    newSocket.on('new_transaction', (data) => {
      setTransactions(prev => {
        const newTransactions = [data, ...prev.slice(0, 99)] // Keep last 100
        return newTransactions
      })
      
      setTotalCount(prev => prev + 1)
      
      if (data.prediction.prediction === 1) {
        setFraudCount(prev => prev + 1)
      }
    })

    newSocket.on('fraud_alert', (alert) => {
      toast.error(`🚨 ${alert.message}`, {
        duration: 6000,
        style: {
          background: '#ff073a',
          color: '#fff',
          fontWeight: 'bold'
        }
      })
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [])

  const clearTransactions = () => {
    setTransactions([])
    setFraudCount(0)
    setTotalCount(0)
  }

  const value = {
    socket,
    connected,
    transactions,
    fraudCount,
    totalCount,
    clearTransactions
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}