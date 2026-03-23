# Online Shoppers Intention - Premium ML Dashboard

A modern, highly-stylized web-based machine learning dashboard for analyzing online shoppers' intention data. This application provides an intuitive, premium glassmorphic interface to train, compare, and use various machine learning models with interactive Chart.js visualizations.

## 🌟 Key Features

- **Premium UI/UX**: Custom dark/light themes, glassmorphism, fluid micro-animations, and responsive design.
- **Data Overview**: Instantly view dataset information, statistics, and feature types.
- **Model Training**: Train multiple ML models including:
  - Logistic Regression
  - K-Nearest Neighbors (KNN)
  - Random Forest
  - Decision Tree
  - Naive Bayes
  - Support Vector Machine (SVM)
  - Neural Network (MLP)
  - Bagging Classifier
  - AdaBoost Classifier
  - K-Means Clustering
- **Model Persistence**: Trained models are saved locally (`models/` directory) and persist across server restarts.
- **Dynamic Predictions**: Make predictions using interactive range sliders custom-fitted to your dataset's min/max ranges.
- **Interactive Visualizations**: View PCA and Correlation charts powered by Chart.js.
- **Model Comparison Benchmark**: Compare accuracy across multiple classification models visually.

---

## 🚀 Installation & Setup

You can run this project on any OS (Windows, macOS, Linux). 

### Prerequisites
- Python 3.8+
- The dataset `online_shoppers_intention.csv` must be located inside the `data/` directory.

### Quick Start Guide

1. **Clone/Navigate to Project Folder**:
   Open a terminal and navigate to the project directory:
   ```bash
   cd path/to/ShopperIntentionProject
   ```

2. **Create a Virtual Environment** (Highly Recommended):
   ```bash
   python -m venv venv
   
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the Flask Server**:
   ```bash
   python app.py
   ```
   *You should see `Data initialized successfully.` printed in the terminal.*

5. **Open Dashboard**:
   Open your browser and navigate to `http://localhost:5000`

---

## 📂 Project Structure

```
ShopperIntentionProject/
├── app.py                      # Application entry point
├── backend/                    # Modularized backend code
│   ├── __init__.py             # App factory
│   ├── routes.py               # API endpoints
│   ├── ml_models.py            # Model handling and persistence logic
│   └── data_utils.py           # Pandas data loading and scaling
├── data/                       
│   └── online_shoppers_intention.csv # Required dataset
├── models/                     # Auto-generated: Saved .joblib ML models
├── notebooks/
│   └── INT234Project1.ipynb    # Jupyter notebook reference
├── static/
│   ├── style.css               # Premium Custom CSS (Glassmorphism)
│   └── script.js               # Dynamic Frontend Logic
├── templates/
│   └── index.html              # Frontend UI structure
└── requirements.txt            # Python dependencies
```

---

## 📊 Usage Guide

1. **Verify Data**: Click on "Data Overview" to verify the dataset features and dimensions are loaded successfully.
2. **Train AI**: Navigate to "Train Models". Select an algorithm, adjust numeric parameters if applicable, and click **Train Model**. 
3. **Make Predictions**: Go to "Predict Intent". Select a model you've trained, slide the feature values to your liking, and hit **Generate Prediction**.
4. **Analytic Maps**: Use the "Visualizations" tab to interact with PCA scatter plots and correlation matrices.
5. **Benchmarks**: Use "Compare Models" to run an automated accuracy race for the core classification models.

---

## 🛠 Technologies

- **Backend**: Python 3, Flask, scikit-learn, joblib, pandas, numpy
- **Frontend**: HTML5, Vanilla JS, Custom CSS3, Chart.js, FontAwesome

---

## 🌍 Deployment Guide

This project is configured out-of-the-box for seamless deployment on major PaaS platforms like **Heroku** or **Render**.

### Deployment Architecture
- **Web Server**: `gunicorn` (specified in `Procfile`).
- **Python Runtime**: `python-3.9.18` (specified in `runtime.txt`).
- **Dependencies**: All production dependencies handled in `requirements.txt`.

### Steps (e.g., Heroku)
1. Initialize the git repository and commit your files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for production"
   ```
2. Create your Heroku app and push:
   ```bash
   heroku create shopper-intention-ai
   git push heroku master
   ```
3. Set your environment variables via the Heroku Dashboard:
   - `FLASK_ENV=production`
   - `FLASK_DEBUG=False`

*Note: Since the backend saves trained models to the local `models/` directory using Joblib, you will need a persistent storage volume if deploying on ephemeral filesystems (like Heroku), or you must re-train the models on your deployed instance.*
