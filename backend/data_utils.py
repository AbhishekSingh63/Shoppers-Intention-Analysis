import pandas as pd
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from backend import store

def init_data():
    try:
        filepath = os.path.join("data", "online_shoppers_intention.csv")
        store.df = pd.read_csv(filepath)
        
        # Encode categorical columns
        cat_cols = store.df.select_dtypes(include=['object']).columns
        le = LabelEncoder()
        for col in cat_cols:
            store.df[col] = le.fit_transform(store.df[col])
        
        # Prepare features and target
        X = store.df.drop("Revenue", axis=1)
        y = store.df["Revenue"]
        
        store.feature_names = X.columns.tolist()
        
        # Split data
        store.X_train, store.X_test, store.y_train, store.y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Scale features
        store.scaler = StandardScaler()
        store.X_train = store.scaler.fit_transform(store.X_train)
        store.X_test = store.scaler.transform(store.X_test)
        
        return True
    except Exception as e:
        print(f"Error loading data: {str(e)}")
        return False
