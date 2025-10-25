import asyncio
import json
import logging
import os
import random
from datetime import datetime
from typing import Dict, List, Optional

import joblib
import numpy as np
import pandas as pd
import socketio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from imblearn.over_sampling import SMOTE
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from sklearn.ensemble import IsolationForest
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier
from twilio.rest import Client

# Configuration
SECRET_KEY = "malguard-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Twilio Configuration
TWILIO_SID = "#YOUR_TWILIO_SID"
TWILIO_AUTH_TOKEN = "#YOUR_TWILIO_AUTH_TOKEN"
TWILIO_PHONE = "#YOUR_TWILIO_PHONE_NUMBER"
twilio_client = Client(TWILIO_SID, TWILIO_AUTH_TOKEN)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(title="MalGuard API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Socket.IO setup
sio = socketio.AsyncServer(cors_allowed_origins="*", async_mode="asgi")
socket_app = socketio.ASGIApp(sio, app)

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Global variables
model = None
scaler = None
feature_columns = None
scheduler = AsyncIOScheduler()
connected_clients = set()

# Pydantic models
class TransactionInput(BaseModel):
    Time: float
    V1: float
    V2: float
    V3: float
    V4: float
    V5: float
    V6: float
    V7: float
    V8: float
    V9: float
    V10: float
    V11: float
    V12: float
    V13: float
    V14: float
    V15: float
    V16: float
    V17: float
    V18: float
    V19: float
    V20: float
    V21: float
    V22: float
    V23: float
    V24: float
    V25: float
    V26: float
    V27: float
    V28: float
    Amount: float
    phone_number: Optional[str] = None

class PredictionResponse(BaseModel):
    prediction: int
    probability: float
    risk_level: str
    timestamp: str

class UserLogin(BaseModel):
    username: str
    password: str

# Dummy user database
users_db = {
    "admin": {
        "username": "admin",
        "hashed_password": pwd_context.hash("admin123"),
        "role": "admin"
    },
    "user": {
        "username": "user",
        "hashed_password": pwd_context.hash("user123"),
        "role": "user"
    }
}

def create_access_token(data: dict):
    to_encode = data.copy()
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def load_and_train_model():
    """Load dataset and train the fraud detection model"""
    global model, scaler, feature_columns
    
    try:
        # Load dataset
        data_path = "data/creditcard.csv"
        if not os.path.exists(data_path):
            logger.error("Dataset not found. Please place creditcard.csv in backend/data/")
            return False
            
        df = pd.read_csv(data_path)
        logger.info(f"Dataset loaded: {df.shape}")
        
        # Prepare features and target
        X = df.drop(['Class'], axis=1)
        y = df['Class']
        feature_columns = X.columns.tolist()
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Handle class imbalance with SMOTE
        smote = SMOTE(random_state=42)
        X_train_balanced, y_train_balanced = smote.fit_resample(X_train, y_train)
        
        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train_balanced)
        X_test_scaled = scaler.transform(X_test)
        
        # Train ensemble model (XGBoost + Isolation Forest)
        xgb_model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            eval_metric='logloss'
        )
        xgb_model.fit(X_train_scaled, y_train_balanced)
        
        # Train Isolation Forest for anomaly detection
        iso_forest = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_estimators=100
        )
        iso_forest.fit(X_train_scaled[y_train_balanced == 0])  # Train on normal transactions
        
        # Combine models
        model = {
            'xgb': xgb_model,
            'isolation_forest': iso_forest,
            'scaler': scaler
        }
        
        # Evaluate model
        xgb_pred = xgb_model.predict(X_test_scaled)
        iso_pred = iso_forest.predict(X_test_scaled)
        iso_pred = np.where(iso_pred == -1, 1, 0)  # Convert to binary
        
        # Ensemble prediction (if either model predicts fraud)
        ensemble_pred = np.logical_or(xgb_pred, iso_pred).astype(int)
        
        logger.info("XGBoost Classification Report:")
        logger.info(classification_report(y_test, xgb_pred))
        logger.info("Ensemble Classification Report:")
        logger.info(classification_report(y_test, ensemble_pred))
        
        # Save model
        joblib.dump(model, 'models/fraud_model.pkl')
        logger.info("Model trained and saved successfully")
        
        return True
        
    except Exception as e:
        logger.error(f"Error training model: {str(e)}")
        return False

def send_fraud_alert(phone_number: str, amount: float, risk_level: str):
    """Send SMS alert for fraud detection"""
    try:
        message = f"FRAUD ALERT: Suspicious transaction of ${amount:.2f} detected. Risk Level: {risk_level}. Please verify immediately. -MalGuard"
        
        logger.info(f"Attempting to send SMS to {phone_number}")
        logger.info(f"Message: {message}")
        
        result = twilio_client.messages.create(
            body=message,
            from_=TWILIO_PHONE,
            to=phone_number
        )
        
        logger.info(f"SMS sent successfully! SID: {result.sid}")
        return True
    except Exception as e:
        logger.error(f"SMS sending failed: {str(e)}")
        return False

def predict_fraud(transaction_data: dict) -> dict:
    """Predict fraud for a single transaction"""
    global model, scaler, feature_columns
    
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Extract phone number
        phone_number = transaction_data.pop('phone_number', None)
        
        # Prepare input data
        input_df = pd.DataFrame([transaction_data])
        input_df = input_df.reindex(columns=feature_columns, fill_value=0)
        
        # Scale features
        input_scaled = scaler.transform(input_df)
        
        # Get predictions from both models
        xgb_pred = model['xgb'].predict(input_scaled)[0]
        xgb_proba = model['xgb'].predict_proba(input_scaled)[0][1]
        
        iso_pred = model['isolation_forest'].predict(input_scaled)[0]
        iso_pred = 1 if iso_pred == -1 else 0
        
        # Ensemble decision
        final_pred = max(xgb_pred, iso_pred)
        final_proba = max(xgb_proba, 0.8 if iso_pred == 1 else 0.2)
        
        # Determine risk level
        if final_proba >= 0.8:
            risk_level = "HIGH"
        elif final_proba >= 0.5:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        # Send SMS alert if fraud detected and phone number provided
        sms_sent = False
        if final_pred == 1 and phone_number:
            logger.info(f"Fraud detected! Sending SMS to {phone_number}")
            sms_sent = send_fraud_alert(phone_number, transaction_data['Amount'], risk_level)
            logger.info(f"SMS sending result: {sms_sent}")
        elif phone_number:
            logger.info(f"Transaction safe, no SMS needed for {phone_number}")
        else:
            logger.info("No phone number provided, skipping SMS")
        
        return {
            "prediction": int(final_pred),
            "probability": float(final_proba),
            "risk_level": risk_level,
            "timestamp": datetime.now().isoformat(),
            "sms_sent": sms_sent if final_pred == 1 and phone_number else False,
            "phone_number": phone_number if phone_number else None
        }
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail="Prediction failed")

def generate_synthetic_transaction() -> dict:
    """Generate synthetic transaction data based on dataset patterns"""
    # Normal transaction patterns
    if random.random() > 0.1:  # 90% normal transactions
        return {
            "Time": random.uniform(0, 172800),
            "Amount": random.lognormal(3, 1.5),
            **{f"V{i}": random.gauss(0, 1) for i in range(1, 29)}
        }
    else:  # 10% fraudulent patterns
        return {
            "Time": random.uniform(0, 172800),
            "Amount": random.lognormal(4, 2),  # Higher amounts for fraud
            **{f"V{i}": random.gauss(0, 2) for i in range(1, 29)}  # More variance
        }

# Socket.IO events
@sio.event
async def connect(sid, environ):
    connected_clients.add(sid)
    logger.info(f"Client {sid} connected")
    await sio.emit('connection_status', {'status': 'connected'}, room=sid)

@sio.event
async def disconnect(sid):
    connected_clients.discard(sid)
    logger.info(f"Client {sid} disconnected")

# API Routes
@app.post("/login")
async def login(user_data: UserLogin):
    user = users_db.get(user_data.username)
    if not user or not pwd_context.verify(user_data.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user_data.username})
    return {"access_token": access_token, "token_type": "bearer", "role": user["role"]}

@app.post("/predict", response_model=PredictionResponse)
async def predict_transaction(
    transaction: TransactionInput,
    username: str = Depends(verify_token)
):
    """Predict fraud for a single transaction"""
    transaction_dict = transaction.dict()
    result = predict_fraud(transaction_dict)
    
    # Log fraud events
    if result["prediction"] == 1:
        logger.warning(f"FRAUD DETECTED: {result}")
    
    return result

@app.get("/train")
async def retrain_model(username: str = Depends(verify_token)):
    """Retrain the model (admin only)"""
    user = users_db.get(username)
    if not user or user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    success = load_and_train_model()
    if success:
        return {"message": "Model retrained successfully"}
    else:
        raise HTTPException(status_code=500, detail="Model training failed")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/test-sms")
async def test_sms(phone_number: str, username: str = Depends(verify_token)):
    """Test SMS sending"""
    try:
        result = send_fraud_alert(phone_number, 100.0, "TEST")
        return {"success": result, "message": "SMS test completed"}
    except Exception as e:
        return {"success": False, "error": str(e)}

# Real-time transaction simulation
async def simulate_transactions():
    """Generate and broadcast simulated transactions"""
    if not connected_clients or model is None:
        return
    
    try:
        # Generate synthetic transaction
        transaction = generate_synthetic_transaction()
        
        # Predict fraud
        result = predict_fraud(transaction)
        
        # Prepare broadcast data
        broadcast_data = {
            "transaction": transaction,
            "prediction": result,
            "id": random.randint(10000, 99999)
        }
        
        # Broadcast to all connected clients
        await sio.emit('new_transaction', broadcast_data)
        
        # Log fraud events
        if result["prediction"] == 1:
            logger.warning(f"Simulated fraud detected: Amount={transaction['Amount']:.2f}")
            await sio.emit('fraud_alert', {
                "message": f"High-risk transaction detected: ${transaction['Amount']:.2f}",
                "risk_level": result["risk_level"],
                "timestamp": result["timestamp"]
            })
            
    except Exception as e:
        logger.error(f"Simulation error: {str(e)}")

# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize the application"""
    logger.info("Starting MalGuard API...")
    
    # Create directories
    os.makedirs("data", exist_ok=True)
    os.makedirs("models", exist_ok=True)
    
    # Load or train model
    if os.path.exists("models/fraud_model.pkl"):
        try:
            global model, scaler
            model = joblib.load("models/fraud_model.pkl")
            scaler = model['scaler']
            logger.info("Model loaded from file")
        except Exception as e:
            logger.error(f"Error loading model: {str(e)}")
            load_and_train_model()
    else:
        load_and_train_model()
    
    # Start transaction simulation
    scheduler.add_job(
        simulate_transactions,
        'interval',
        seconds=5,
        id='transaction_simulator'
    )
    scheduler.start()
    logger.info("Transaction simulator started")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    scheduler.shutdown()
    logger.info("MalGuard API shutdown complete")

# Mount Socket.IO app
app.mount("/", socket_app)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:socket_app", host="0.0.0.0", port=8000, reload=True)