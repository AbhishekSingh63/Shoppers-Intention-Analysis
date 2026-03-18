from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.decomposition import PCA
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.cluster import KMeans, AgglomerativeClustering
from sklearn.neural_network import MLPClassifier
from sklearn.ensemble import RandomForestClassifier, BaggingClassifier, AdaBoostClassifier
from sklearn.preprocessing import PolynomialFeatures
import json

app = Flask(__name__)
CORS(app)

# Global variables to store data and models
df = None
X_train = None
X_test = None
y_train = None
y_test = None
scaler = None
models = {}
trained_models = {}

def load_data():
    global df, X_train, X_test, y_train, y_test, scaler
    
    try:
        df = pd.read_csv("online_shoppers_intention.csv")
        
        # Encode categorical columns
        cat_cols = df.select_dtypes(include=['object']).columns
        le = LabelEncoder()
        for col in cat_cols:
            df[col] = le.fit_transform(df[col])
        
        # Prepare features and target
        X = df.drop("Revenue", axis=1)
        y = df["Revenue"]
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Scale features
        scaler = StandardScaler()
        X_train = scaler.fit_transform(X_train)
        X_test = scaler.transform(X_test)
        
        return True
    except Exception as e:
        print(f"Error loading data: {str(e)}")
        return False

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/data/info', methods=['GET'])
def get_data_info():
    if df is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    return jsonify({
        "shape": df.shape,
        "columns": df.columns.tolist(),
        "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
        "head": df.head().to_dict('records'),
        "describe": df.describe().to_dict()
    })

@app.route('/api/models/train', methods=['POST'])
def train_model():
    global trained_models
    
    if X_train is None or y_train is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    data = request.json
    model_type = data.get('model_type')
    
    try:
        if model_type == 'linear_regression':
            model = LinearRegression()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "MAE": float(mean_absolute_error(y_test, y_pred)),
                "MSE": float(mean_squared_error(y_test, y_pred)),
                "RMSE": float(np.sqrt(mean_squared_error(y_test, y_pred))),
                "R2": float(r2_score(y_test, y_pred))
            }
            
        elif model_type == 'logistic_regression':
            model = LogisticRegression(max_iter=1000)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred)),
                "classification_report": classification_report(y_test, y_pred, output_dict=True)
            }
            
        elif model_type == 'knn':
            n_neighbors = data.get('n_neighbors', 5)
            model = KNeighborsClassifier(n_neighbors=n_neighbors)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'naive_bayes':
            model = GaussianNB()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'decision_tree':
            model = DecisionTreeClassifier()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'svm':
            model = SVC(kernel='rbf', probability=True)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'random_forest':
            model = RandomForestClassifier()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'mlp':
            model = MLPClassifier(hidden_layer_sizes=(64,32), activation='relu', max_iter=500)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'bagging':
            model = BaggingClassifier(n_estimators=20)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'adaboost':
            model = AdaBoostClassifier()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            results = {
                "accuracy": float(accuracy_score(y_test, y_pred))
            }
            
        elif model_type == 'kmeans':
            n_clusters = data.get('n_clusters', 3)
            model = KMeans(n_clusters=n_clusters)
            clusters = model.fit_predict(X_train)
            
            results = {
                "n_clusters": n_clusters,
                "cluster_counts": {int(k): int(v) for k, v in pd.Series(clusters).value_counts().to_dict().items()}
            }
            
        else:
            return jsonify({"error": "Unknown model type"}), 400
        
        trained_models[model_type] = model
        return jsonify({"success": True, "results": results})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/models/predict', methods=['POST'])
def predict():
    data = request.json
    model_type = data.get('model_type')
    features = data.get('features')
    
    if model_type not in trained_models:
        return jsonify({"error": "Model not trained"}), 400
    
    try:
        model = trained_models[model_type]
        features_array = np.array([features])
        features_scaled = scaler.transform(features_array)
        prediction = model.predict(features_scaled)[0]
        
        return jsonify({
            "prediction": float(prediction) if isinstance(prediction, (np.integer, np.floating)) else str(prediction)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/visualizations/correlation', methods=['GET'])
def correlation_heatmap():
    if df is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    try:
        plt.figure(figsize=(14, 10))
        sns.heatmap(df.corr(), annot=False, cmap="coolwarm")
        
        img = io.BytesIO()
        plt.savefig(img, format='png', bbox_inches='tight')
        img.seek(0)
        plt.close()
        
        img_base64 = base64.b64encode(img.getvalue()).decode()
        return jsonify({"image": f"data:image/png;base64,{img_base64}"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/visualizations/pca', methods=['GET'])
def pca_visualization():
    if df is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    try:
        X = df.drop("Revenue", axis=1)
        y = df["Revenue"]
        
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X)
        
        plt.figure(figsize=(10, 8))
        scatter = plt.scatter(X_pca[:, 0], X_pca[:, 1], c=y, cmap='viridis', alpha=0.6)
        plt.colorbar(scatter)
        plt.title("PCA Visualization")
        plt.xlabel("First Principal Component")
        plt.ylabel("Second Principal Component")
        
        img = io.BytesIO()
        plt.savefig(img, format='png', bbox_inches='tight')
        img.seek(0)
        plt.close()
        
        img_base64 = base64.b64encode(img.getvalue()).decode()
        return jsonify({"image": f"data:image/png;base64,{img_base64}"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/models/compare', methods=['GET'])
def compare_models():
    if X_train is None or y_train is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    classification_models = {
        'Logistic Regression': LogisticRegression(max_iter=1000),
        'KNN': KNeighborsClassifier(n_neighbors=5),
        'Naive Bayes': GaussianNB(),
        'Decision Tree': DecisionTreeClassifier(),
        'SVM': SVC(kernel='rbf', probability=True),
        'Random Forest': RandomForestClassifier(),
        'MLP': MLPClassifier(hidden_layer_sizes=(64,32), activation='relu', max_iter=500),
        'Bagging': BaggingClassifier(n_estimators=20),
        'AdaBoost': AdaBoostClassifier()
    }
    
    results = {}
    
    for name, model in classification_models.items():
        try:
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            accuracy = float(accuracy_score(y_test, y_pred))
            results[name] = accuracy
        except Exception as e:
            results[name] = {"error": str(e)}
    
    return jsonify(results)

if __name__ == '__main__':
    if load_data():
        print("Data loaded successfully!")
        app.run(debug=True, port=5000)
    else:
        print("Failed to load data. Please check if 'online_shoppers_intention.csv' exists.")

