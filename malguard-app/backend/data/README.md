# Dataset Setup

## Credit Card Fraud Detection Dataset

This directory should contain the `creditcard.csv` file from the Kaggle Credit Card Fraud Detection dataset.

### Download Instructions

1. Visit: https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
2. Download the `creditcard.csv` file
3. Place it in this directory (`backend/data/creditcard.csv`)

### Dataset Information

- **Size**: ~150MB, 284,807 transactions
- **Features**: 31 columns (Time, V1-V28, Amount, Class)
- **Target**: Class (0 = Normal, 1 = Fraud)
- **Fraud Rate**: ~0.17% (highly imbalanced)

### Features Description

- **Time**: Seconds elapsed between transactions
- **V1-V28**: PCA-transformed features (anonymized)
- **Amount**: Transaction amount
- **Class**: Target variable (0=Normal, 1=Fraud)

### Data Preprocessing

The application automatically handles:
- Class imbalance using SMOTE oversampling
- Feature scaling with StandardScaler
- Train/test split (80/20)
- Missing value handling

### Alternative: Generate Sample Data

If you don't have access to the Kaggle dataset, the application will work with synthetic data, but model performance may be reduced.

The ML model will automatically generate synthetic transactions for real-time simulation regardless of the training dataset used.