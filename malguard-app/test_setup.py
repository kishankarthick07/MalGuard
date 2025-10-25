#!/usr/bin/env python3
"""
MalGuard Setup Test Script
Tests the basic functionality of the fraud detection system
"""

import os
import sys
import requests
import json
import time
from pathlib import Path

def test_backend_health():
    """Test if backend is running and healthy"""
    try:
        response = requests.get("http://localhost:8000/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend health check passed")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Backend not accessible: {e}")
        return False

def test_authentication():
    """Test authentication endpoint"""
    try:
        login_data = {
            "username": "admin",
            "password": "admin123"
        }
        response = requests.post("http://localhost:8000/login", json=login_data, timeout=5)
        if response.status_code == 200:
            print("✅ Authentication test passed")
            return response.json().get("access_token")
        else:
            print(f"❌ Authentication test failed: {response.status_code}")
            return None
    except requests.exceptions.RequestException as e:
        print(f"❌ Authentication test error: {e}")
        return None

def test_prediction(token):
    """Test fraud prediction endpoint"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        # Sample transaction data
        transaction_data = {
            "Time": 12345.0,
            "Amount": 100.50,
            "V1": -1.359807, "V2": -0.072781, "V3": 2.536347, "V4": 1.378155,
            "V5": -0.338321, "V6": 0.462388, "V7": 0.239599, "V8": 0.098698,
            "V9": 0.363787, "V10": 0.090794, "V11": -0.551600, "V12": -0.617801,
            "V13": -0.991390, "V14": -0.311169, "V15": 1.468177, "V16": -0.470401,
            "V17": 0.207971, "V18": 0.025791, "V19": 0.403993, "V20": 0.251412,
            "V21": -0.018307, "V22": 0.277838, "V23": -0.110474, "V24": 0.066928,
            "V25": 0.128539, "V26": -0.189115, "V27": 0.133558, "V28": -0.021053
        }
        
        response = requests.post(
            "http://localhost:8000/predict", 
            json=transaction_data, 
            headers=headers,
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Prediction test passed")
            print(f"   Prediction: {'FRAUD' if result['prediction'] == 1 else 'SAFE'}")
            print(f"   Probability: {result['probability']:.3f}")
            print(f"   Risk Level: {result['risk_level']}")
            return True
        else:
            print(f"❌ Prediction test failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Prediction test error: {e}")
        return False

def test_frontend():
    """Test if frontend is accessible"""
    try:
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print("✅ Frontend accessibility test passed")
            return True
        else:
            print(f"❌ Frontend test failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Frontend not accessible: {e}")
        return False

def check_dataset():
    """Check if dataset is available"""
    dataset_path = Path("backend/data/creditcard.csv")
    if dataset_path.exists():
        print("✅ Dataset found")
        return True
    else:
        print("⚠️  Dataset not found - application will use synthetic data")
        print("   Download creditcard.csv from Kaggle and place in backend/data/")
        return False

def main():
    """Run all tests"""
    print("🚀 MalGuard Setup Test")
    print("=" * 50)
    
    # Check dataset
    dataset_available = check_dataset()
    
    # Test backend
    print("\n📡 Testing Backend...")
    backend_healthy = test_backend_health()
    
    if not backend_healthy:
        print("\n❌ Backend is not running. Please start it with:")
        print("   cd backend && uvicorn app:socket_app --reload")
        return False
    
    # Test authentication
    print("\n🔐 Testing Authentication...")
    token = test_authentication()
    
    if not token:
        print("\n❌ Authentication failed")
        return False
    
    # Test prediction
    print("\n🎯 Testing Prediction...")
    prediction_success = test_prediction(token)
    
    # Test frontend
    print("\n🌐 Testing Frontend...")
    frontend_success = test_frontend()
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Summary:")
    print(f"   Dataset: {'✅' if dataset_available else '⚠️'}")
    print(f"   Backend: {'✅' if backend_healthy else '❌'}")
    print(f"   Auth: {'✅' if token else '❌'}")
    print(f"   Prediction: {'✅' if prediction_success else '❌'}")
    print(f"   Frontend: {'✅' if frontend_success else '❌'}")
    
    if backend_healthy and token and prediction_success:
        print("\n🎉 MalGuard is ready to use!")
        print("   Access the application at: http://localhost:3000")
        print("   API documentation at: http://localhost:8000/docs")
        return True
    else:
        print("\n❌ Some tests failed. Please check the setup.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)