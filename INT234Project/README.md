# Online Shoppers Intention - ML Web Application

A modern web-based machine learning dashboard for analyzing online shoppers' intention data. This application provides an intuitive interface to train, compare, and use various machine learning models.

## Features

- **Data Overview**: View dataset information, column details, and sample data
- **Model Training**: Train multiple ML models including:
  - Classification: Logistic Regression, KNN, Naive Bayes, Decision Tree, SVM, Random Forest, MLP, Bagging, AdaBoost
  - Regression: Linear Regression
  - Clustering: K-Means
- **Predictions**: Make predictions using trained models
- **Visualizations**: View correlation heatmaps and PCA visualizations
- **Model Comparison**: Compare performance of all classification models

## Installation

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Ensure you have the dataset:**
   - Place `online_shoppers_intention.csv` in the project root directory
   - The dataset should have the following columns:
     - Administrative, Administrative_Duration, Informational, Informational_Duration
     - ProductRelated, ProductRelated_Duration, BounceRates, ExitRates
     - PageValues, SpecialDay, Month, OperatingSystems, Browser
     - Region, TrafficType, VisitorType, Weekend, Revenue

## Running the Application

1. **Start the Flask server:**
   ```bash
   python app.py
   ```

2. **Open your browser:**
   - Navigate to `http://localhost:5000`
   - The web interface will be available

## Project Structure

```
INT234Project/
├── app.py                      # Flask backend application
├── templates/
│   └── index.html             # Main HTML template
├── static/
│   ├── style.css              # CSS styles
│   └── script.js              # JavaScript for frontend
├── requirements.txt           # Python dependencies
├── README.md                  # This file
└── online_shoppers_intention.csv  # Dataset (required)
```

## API Endpoints

- `GET /` - Main dashboard page
- `GET /api/data/info` - Get dataset information
- `POST /api/models/train` - Train a machine learning model
- `POST /api/models/predict` - Make predictions with a trained model
- `GET /api/visualizations/correlation` - Get correlation heatmap
- `GET /api/visualizations/pca` - Get PCA visualization
- `GET /api/models/compare` - Compare all classification models

## Usage

1. **View Data**: Click on "Data Overview" tab to see dataset information
2. **Train Models**: 
   - Go to "Train Models" tab
   - Select a model type
   - Adjust parameters if needed
   - Click "Train Model"
3. **Make Predictions**:
   - Go to "Make Predictions" tab
   - Select a trained model
   - Fill in feature values
   - Click "Predict"
4. **View Visualizations**: Use the "Visualizations" tab to see data visualizations
5. **Compare Models**: Use "Compare Models" tab to see performance comparison

## Technologies Used

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript
- **Machine Learning**: scikit-learn
- **Data Processing**: pandas, numpy
- **Visualization**: matplotlib, seaborn

## Notes

- The application automatically loads and preprocesses the data on startup
- Models need to be trained before making predictions
- All models use the same train/test split (80/20) with random_state=42
- Features are automatically scaled using StandardScaler

## License

This project is for educational purposes.

