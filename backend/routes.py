from flask import Blueprint, jsonify, request, render_template
from backend import store
from backend.ml_models import train_and_evaluate, make_prediction, get_compare_models, get_trained_models
import pandas as pd
from sklearn.decomposition import PCA

api = Blueprint('api', __name__)

@api.route('/')
def index():
    return render_template('index.html')

@api.route('/api/data/info', methods=['GET'])
def get_data_info():
    if store.df is None:
        return jsonify({"error": "Data not loaded"}), 500
    
    return jsonify({
        "shape": store.df.shape,
        "columns": store.feature_names,
        "dtypes": {col: str(dtype) for col, dtype in store.df.dtypes.items()},
        "head": store.df.head().to_dict('records'),
        "describe": store.df.describe().to_dict(),
        "trained_models": get_trained_models()
    })

@api.route('/api/models/train', methods=['POST'])
def train_model():
    data = request.json
    model_type = data.get('model_type')
    try:
        results = train_and_evaluate(model_type, data)
        return jsonify({"success": True, "results": results})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route('/api/models/predict', methods=['POST'])
def predict():
    data = request.json
    model_type = data.get('model_type')
    features = data.get('features')
    try:
        prediction = make_prediction(model_type, features)
        return jsonify({"prediction": prediction})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route('/api/visualizations/correlation', methods=['GET'])
def correlation_raw():
    if store.df is None:
        return jsonify({"error": "Data not loaded"}), 500
    try:
        # Return correlation matrix as JSON
        corr_matrix = store.df.corr().to_dict()
        return jsonify({"matrix": corr_matrix})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route('/api/visualizations/pca', methods=['GET'])
def pca_raw():
    if store.df is None:
        return jsonify({"error": "Data not loaded"}), 500
    try:
        X = store.df.drop("Revenue", axis=1)
        y = store.df["Revenue"].tolist()
        
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X)
        
        points = []
        sample_indices = range(0, len(X_pca), max(1, len(X_pca)//1000))
        for i in sample_indices:
            points.append({
                "x": float(X_pca[i, 0]),
                "y": float(X_pca[i, 1]),
                "label": int(y[i])
            })
            
        return jsonify({"points": points})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route('/api/models/compare', methods=['GET'])
def compare_models():
    if store.X_train is None:
        return jsonify({"error": "Data not loaded"}), 500
    try:
        results = get_compare_models()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
