// Feature names based on the dataset
const featureNames = [
    'Administrative', 'Administrative_Duration', 'Informational', 
    'Informational_Duration', 'ProductRelated', 'ProductRelated_Duration',
    'BounceRates', 'ExitRates', 'PageValues', 'SpecialDay',
    'Month', 'OperatingSystems', 'Browser', 'Region', 'TrafficType',
    'VisitorType', 'Weekend'
];

let dataInfo = null;
let trainedModels = [];

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Load data if needed
    if (tabName === 'data' && !dataInfo) {
        loadDataInfo();
    } else if (tabName === 'predict') {
        updatePredictModelSelect();
        createFeatureInputs();
    }
}

// Load data information
async function loadDataInfo() {
    const container = document.getElementById('data-info');
    container.innerHTML = '<div class="loading">Loading data information...</div>';
    
    try {
        const response = await fetch('/api/data/info');
        const data = await response.json();
        dataInfo = data;
        
        let html = `
            <div class="data-stats">
                <p><strong>Dataset Shape:</strong> ${data.shape[0]} rows × ${data.shape[1]} columns</p>
                <p><strong>Total Features:</strong> ${data.columns.length}</p>
            </div>
            
            <h3 style="margin-top: 20px;">Column Information</h3>
            <div class="data-table">
                <table>
                    <thead>
                        <tr>
                            <th>Column Name</th>
                            <th>Data Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.columns.map((col, idx) => `
                            <tr>
                                <td>${col}</td>
                                <td>${data.dtypes[col]}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <h3 style="margin-top: 20px;">Sample Data (First 5 rows)</h3>
            <div class="data-table">
                <table>
                    <thead>
                        <tr>
                            ${data.columns.map(col => `<th>${col}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${data.head.map(row => `
                            <tr>
                                ${data.columns.map(col => `<td>${row[col]}</td>`).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        container.innerHTML = html;
    } catch (error) {
        container.innerHTML = `<div class="error">Error loading data: ${error.message}</div>`;
    }
}

// Update model parameters based on selection
document.getElementById('model-select').addEventListener('change', function() {
    const modelType = this.value;
    const paramsContainer = document.getElementById('model-params');
    
    let html = '';
    
    if (modelType === 'knn') {
        html = `
            <div class="param-group">
                <label for="n_neighbors">Number of Neighbors:</label>
                <input type="number" id="n_neighbors" value="5" min="1" max="20">
            </div>
        `;
    } else if (modelType === 'kmeans') {
        html = `
            <div class="param-group">
                <label for="n_clusters">Number of Clusters:</label>
                <input type="number" id="n_clusters" value="3" min="2" max="10">
            </div>
        `;
    }
    
    paramsContainer.innerHTML = html;
});

// Train model
async function trainModel() {
    const modelType = document.getElementById('model-select').value;
    const resultsContainer = document.getElementById('train-results');
    
    resultsContainer.innerHTML = '<div class="loading">Training model...</div>';
    
    const params = {};
    
    if (modelType === 'knn') {
        params.n_neighbors = parseInt(document.getElementById('n_neighbors')?.value || 5);
    } else if (modelType === 'kmeans') {
        params.n_clusters = parseInt(document.getElementById('n_clusters')?.value || 3);
    }
    
    try {
        const response = await fetch('/api/models/train', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model_type: modelType,
                ...params
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            resultsContainer.innerHTML = `<div class="error">Error: ${data.error}</div>`;
            return;
        }
        
        let html = '<div class="success"><h3>Model Trained Successfully!</h3>';
        html += '<pre>' + JSON.stringify(data.results, null, 2) + '</pre></div>';
        
        resultsContainer.innerHTML = html;
        
        // Add to trained models list
        if (!trainedModels.includes(modelType)) {
            trainedModels.push(modelType);
            updatePredictModelSelect();
        }
    } catch (error) {
        resultsContainer.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Update predict model select
function updatePredictModelSelect() {
    const select = document.getElementById('predict-model-select');
    select.innerHTML = '<option value="">-- Select a model --</option>';
    
    trainedModels.forEach(model => {
        const option = document.createElement('option');
        option.value = model;
        option.textContent = model.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        select.appendChild(option);
    });
}

// Create feature inputs
function createFeatureInputs() {
    const container = document.getElementById('feature-inputs');
    
    let html = featureNames.map((name, idx) => `
        <div class="feature-input">
            <label for="feature-${idx}">${name}:</label>
            <input type="number" id="feature-${idx}" step="any" placeholder="Enter value">
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Make prediction
async function makePrediction() {
    const modelType = document.getElementById('predict-model-select').value;
    const resultsContainer = document.getElementById('prediction-result');
    
    if (!modelType) {
        resultsContainer.innerHTML = '<div class="error">Please select a trained model</div>';
        return;
    }
    
    // Get feature values
    const features = [];
    for (let i = 0; i < featureNames.length; i++) {
        const value = parseFloat(document.getElementById(`feature-${i}`).value);
        if (isNaN(value)) {
            resultsContainer.innerHTML = `<div class="error">Please fill in all feature values. Missing: ${featureNames[i]}</div>`;
            return;
        }
        features.push(value);
    }
    
    resultsContainer.innerHTML = '<div class="loading">Making prediction...</div>';
    
    try {
        const response = await fetch('/api/models/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model_type: modelType,
                features: features
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            resultsContainer.innerHTML = `<div class="error">Error: ${data.error}</div>`;
            return;
        }
        
        const prediction = data.prediction;
        const resultText = typeof prediction === 'number' && prediction < 1 
            ? (prediction > 0.5 ? 'Revenue: True (High probability)' : 'Revenue: False (Low probability)')
            : `Prediction: ${prediction}`;
        
        resultsContainer.innerHTML = `
            <div class="success">
                <h3>Prediction Result</h3>
                <p style="font-size: 1.2em; margin-top: 10px;"><strong>${resultText}</strong></p>
                <p style="margin-top: 10px; color: #666;">Raw value: ${prediction}</p>
            </div>
        `;
    } catch (error) {
        resultsContainer.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Load correlation heatmap
async function loadCorrelationHeatmap() {
    const container = document.getElementById('visualization-container');
    container.innerHTML = '<div class="loading">Loading correlation heatmap...</div>';
    
    try {
        const response = await fetch('/api/visualizations/correlation');
        const data = await response.json();
        
        if (data.error) {
            container.innerHTML = `<div class="error">Error: ${data.error}</div>`;
            return;
        }
        
        container.innerHTML = `<img src="${data.image}" alt="Correlation Heatmap">`;
    } catch (error) {
        container.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Load PCA visualization
async function loadPCAVisualization() {
    const container = document.getElementById('visualization-container');
    container.innerHTML = '<div class="loading">Loading PCA visualization...</div>';
    
    try {
        const response = await fetch('/api/visualizations/pca');
        const data = await response.json();
        
        if (data.error) {
            container.innerHTML = `<div class="error">Error: ${data.error}</div>`;
            return;
        }
        
        container.innerHTML = `<img src="${data.image}" alt="PCA Visualization">`;
    } catch (error) {
        container.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Compare all models
async function compareAllModels() {
    const container = document.getElementById('compare-results');
    container.innerHTML = '<div class="loading">Comparing all models...</div>';
    
    try {
        const response = await fetch('/api/models/compare');
        const data = await response.json();
        
        if (response.status !== 200) {
            container.innerHTML = `<div class="error">Error: ${data.error || 'Failed to compare models'}</div>`;
            return;
        }
        
        let html = '<h3>Model Comparison Results</h3>';
        html += '<div class="model-comparison">';
        
        Object.entries(data).forEach(([model, accuracy]) => {
            if (typeof accuracy === 'number') {
                html += `
                    <div class="model-card">
                        <h4>${model}</h4>
                        <div class="accuracy">${(accuracy * 100).toFixed(2)}%</div>
                    </div>
                `;
            }
        });
        
        html += '</div>';
        container.innerHTML = html;
    } catch (error) {
        container.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Load data info on page load
window.addEventListener('load', () => {
    loadDataInfo();
});

