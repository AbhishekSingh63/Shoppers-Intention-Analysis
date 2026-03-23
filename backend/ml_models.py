import os
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report, mean_absolute_error, mean_squared_error, r2_score
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.cluster import KMeans
from sklearn.neural_network import MLPClassifier
from sklearn.ensemble import RandomForestClassifier, BaggingClassifier, AdaBoostClassifier
from backend import store

MODELS_DIR = "models"

def get_trained_models():
    if not os.path.exists(MODELS_DIR):
        return []
    return [f.replace('.joblib', '') for f in os.listdir(MODELS_DIR) if f.endswith('.joblib')]

def save_model(model, model_type):
    if not os.path.exists(MODELS_DIR):
        os.makedirs(MODELS_DIR)
    joblib.dump(model, os.path.join(MODELS_DIR, f"{model_type}.joblib"))

def load_model(model_type):
    path = os.path.join(MODELS_DIR, f"{model_type}.joblib")
    if os.path.exists(path):
        return joblib.load(path)
    return None

def train_and_evaluate(model_type, params):
    # Retrieve data from store
    X_train, y_train, X_test, y_test = store.X_train, store.y_train, store.X_test, store.y_test
    
    if X_train is None:
        raise ValueError("Data not loaded")

    # Instantiate model
    model = None
    results = {}
    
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
        n_neighbors = params.get('n_neighbors', 5)
        model = KNeighborsClassifier(n_neighbors=n_neighbors)
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'naive_bayes':
        model = GaussianNB()
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'decision_tree':
        model = DecisionTreeClassifier()
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'svm':
        model = SVC(kernel='rbf', probability=True)
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'random_forest':
        model = RandomForestClassifier()
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'mlp':
        model = MLPClassifier(hidden_layer_sizes=(64,32), activation='relu', max_iter=500)
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'bagging':
        model = BaggingClassifier(n_estimators=20)
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'adaboost':
        model = AdaBoostClassifier()
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        results = {"accuracy": float(accuracy_score(y_test, y_pred))}
    elif model_type == 'kmeans':
        n_clusters = params.get('n_clusters', 3)
        model = KMeans(n_clusters=n_clusters)
        clusters = model.fit_predict(X_train)
        results = {
            "n_clusters": n_clusters,
            "cluster_counts": {int(k): int(v) for k, v in pd.Series(clusters).value_counts().to_dict().items()}
        }
    else:
        raise ValueError("Unknown model type")

    save_model(model, model_type)
    return results

def make_prediction(model_type, features):
    if store.scaler is None:
        raise ValueError("Scaler not initialized")
    
    model = load_model(model_type)
    if model is None:
        raise ValueError("Model not trained")

    features_array = np.array([features])
    features_scaled = store.scaler.transform(features_array)
    prediction = model.predict(features_scaled)[0]
    
    if isinstance(prediction, (np.integer, np.floating)):
        return float(prediction)
    return str(prediction)

def get_compare_models():
    classification_models = {
        'Logistic Regression': LogisticRegression(max_iter=1000),
        'KNN': KNeighborsClassifier(n_neighbors=5),
        'Naive Bayes': GaussianNB(),
        'Decision Tree': DecisionTreeClassifier(),
        'Random Forest': RandomForestClassifier(),
    }
    
    results = {}
    for name, model in classification_models.items():
        try:
            model.fit(store.X_train, store.y_train)
            y_pred = model.predict(store.X_test)
            accuracy = float(accuracy_score(store.y_test, y_pred))
            results[name] = accuracy
        except Exception as e:
            results[name] = {"error": str(e)}
    return results
