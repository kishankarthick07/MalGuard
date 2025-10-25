#!/bin/bash

# MalGuard Startup Script
echo "🚀 Starting MalGuard Fraud Detection System..."

# Check if dataset exists
if [ ! -f "backend/data/creditcard.csv" ]; then
    echo "⚠️  Warning: Dataset not found!"
    echo "   Please download creditcard.csv from Kaggle and place it in backend/data/"
    echo "   The system will work with synthetic data but with reduced accuracy."
    echo ""
fi

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $1 is already in use"
        return 1
    else
        return 0
    fi
}

# Check ports
echo "🔍 Checking ports..."
if ! check_port 8000; then
    echo "   Please stop the service using port 8000 or use a different port"
    exit 1
fi

if ! check_port 3000; then
    echo "   Please stop the service using port 3000 or use a different port"
    exit 1
fi

echo "✅ Ports are available"

# Start backend
echo ""
echo "🔧 Starting Backend (FastAPI)..."
cd backend
pip install -r requirements.txt > /dev/null 2>&1
echo "   Dependencies installed"

# Start backend in background
uvicorn app:socket_app --host 0.0.0.0 --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend started (PID: $BACKEND_PID)"

# Wait for backend to start
echo "   Waiting for backend to initialize..."
sleep 5

# Check if backend is running
if ! curl -s http://localhost:8000/health > /dev/null; then
    echo "❌ Backend failed to start. Check backend.log for details."
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Backend is running at http://localhost:8000"

# Start frontend
echo ""
echo "🎨 Starting Frontend (React)..."
cd ../frontend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "   Installing dependencies..."
    npm install > /dev/null 2>&1
fi

# Start frontend in background
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend started (PID: $FRONTEND_PID)"

# Wait for frontend to start
echo "   Waiting for frontend to initialize..."
sleep 10

# Check if frontend is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Frontend failed to start. Check frontend.log for details."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Frontend is running at http://localhost:3000"

# Success message
echo ""
echo "🎉 MalGuard is now running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "Demo Credentials:"
echo "   Admin: admin / admin123"
echo "   User: user / user123"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping MalGuard services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo "✅ Services stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Keep script running
while true; do
    sleep 1
done