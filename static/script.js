let dataInfo = null;
let mainChart = null;
let compareChart = null;
const featureNames = []; 

// Theme Toggle
function toggleTheme() {
    const isLight = document.body.classList.toggle('light-theme');
    const icon = document.getElementById('theme-icon');
    icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
    if(mainChart) mainChart.update();
    if(compareChart) compareChart.update();
}

// Tab Management
function showTab(tabId, el) {
    document.querySelectorAll('.tab-pane').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    el.classList.add('active');
    
    if (tabId === 'data' && !dataInfo) loadDataInfo();
    if (tabId === 'predict') updatePredictModelSelect();
    if (tabId === 'visualizations' && !mainChart) loadVisualization('pca', document.querySelector('.viz-controls button'));
}

function showToast(msg, type='success') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Data Load
async function loadDataInfo() {
    try {
        const res = await fetch('/api/data/info');
        const data = await res.json();
        dataInfo = data;
        featureNames.length = 0; // clear
        featureNames.push(...data.columns);
        
        // Populate stats
        document.getElementById('data-stats').innerHTML = `
            <div class="stat-box">
                <i class="fas fa-table"></i>
                <div class="val">${data.shape[0].toLocaleString()}</div>
                <div class="label">Total Records</div>
            </div>
            <div class="stat-box">
                <i class="fas fa-columns"></i>
                <div class="val">${data.shape[1]}</div>
                <div class="label">Total Features</div>
            </div>
            <div class="stat-box">
                <i class="fas fa-robot"></i>
                <div class="val">${data.trained_models?.length || 0}</div>
                <div class="label">Saved Models</div>
            </div>
        `;
        
        let tbody = data.columns.map(col => `<tr><td>${col}</td><td>${data.dtypes[col]}</td></tr>`).join('');
        document.getElementById('data-columns').innerHTML = `<table><thead><tr><th>Feature Name</th><th>Data Type</th></tr></thead><tbody>${tbody}</tbody></table>`;
        
        createFeatureInputs();
    } catch (e) {
        showToast('Error loading data info', 'error');
    }
}

// Predict Inputs
function createFeatureInputs() {
    const container = document.getElementById('feature-inputs-container');
    let html = '';
    featureNames.forEach((name, idx) => {
        let min=0, max=100;
        if (dataInfo && dataInfo.describe && dataInfo.describe[name]) {
            min = Math.floor(dataInfo.describe[name].min) || 0;
            max = Math.ceil(dataInfo.describe[name].max) || 100;
            if(min === max) max = min + 1;
        }
        
        html += `
        <div class="slider-container">
            <div class="slider-header">
                <label>${name.replace('_', ' ')}</label>
                <span class="slider-val" id="val-${idx}">${min}</span>
            </div>
            <input type="range" id="feature-${idx}" min="${min}" max="${max}" step="any" value="${min}" 
                   oninput="document.getElementById('val-${idx}').innerText = parseFloat(this.value).toFixed(2)">
        </div>`;
    });
    container.innerHTML = html;
}

// Training Logic
function updateModelParams() {
    const type = document.getElementById('model-select').value;
    const container = document.getElementById('model-params');
    container.innerHTML = '';
    if (type === 'knn') {
        container.innerHTML = `<div class="form-group"><label>N Neighbors</label><input type="number" id="n_neighbors" class="input-control" value="5"></div>`;
    } else if (type === 'kmeans') {
        container.innerHTML = `<div class="form-group"><label>N Clusters</label><input type="number" id="n_clusters" class="input-control" value="3"></div>`;
    }
}

async function handleTrain() {
    const btn = document.querySelector('button[onclick="handleTrain()"]');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Training...';
    btn.disabled = true;
    
    const type = document.getElementById('model-select').value;
    const params = { model_type: type };
    if(type==='knn') params.n_neighbors = parseInt(document.getElementById('n_neighbors').value);
    if(type==='kmeans') params.n_clusters = parseInt(document.getElementById('n_clusters').value);
    
    try {
        const res = await fetch('/api/models/train', {
            method: 'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify(params)
        });
        const data = await res.json();
        
        if(data.error) throw new Error(data.error);
        
        const resDiv = document.getElementById('train-results');
        resDiv.classList.remove('hidden');
        let metricsHtml = Object.entries(data.results).map(([k,v]) => {
            if(typeof v === 'number') {
                return `<div class="metric-card"><div class="metric-title">${k}</div><div class="metric-value">${(k==='MSE'||k==='MAE'||k==='RMSE')?v.toFixed(4):(v*100).toFixed(2)+'%'}</div></div>`;
            }
            return '';
        }).join('');
        
        resDiv.innerHTML = `<h4 style="margin-bottom:15px">Training Successful</h4>${metricsHtml}`;
        
        if(dataInfo) {
            if(!dataInfo.trained_models) dataInfo.trained_models=[];
            if(!dataInfo.trained_models.includes(type)) dataInfo.trained_models.push(type);
            
            // Update stats
            document.querySelectorAll('.stat-box .val')[2].innerText = dataInfo.trained_models.length;
        }
        showToast('Model trained successfully!');
    } catch(e) {
        showToast(e.message, 'error');
    } finally {
        btn.innerHTML = '<i class="fas fa-bolt"></i> Train Model';
        btn.disabled = false;
    }
}

function updatePredictModelSelect() {
    const select = document.getElementById('predict-model-select');
    select.innerHTML = '<option value="">-- Select Model --</option>';
    if(dataInfo?.trained_models) {
        dataInfo.trained_models.forEach(m => {
            select.innerHTML += `<option value="${m}">${m.toUpperCase().replace(/_/g,' ')}</option>`;
        });
    }
}

async function handlePredict() {
    const model = document.getElementById('predict-model-select').value;
    if(!model) return showToast('Select a trained model','error');
    
    const features = featureNames.map((_, i) => parseFloat(document.getElementById(`feature-${i}`).value));
    
    try {
        const res = await fetch('/api/models/predict', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({model_type: model, features})
        });
        const data = await res.json();
        if(data.error) throw new Error(data.error);
        
        const card = document.getElementById('prediction-result');
        card.classList.remove('hidden', 'pred-true', 'pred-false');
        
        let val = typeof data.prediction === 'number' ? data.prediction : parseFloat(data.prediction);
        
        if (val > 0.5) {
            card.classList.add('pred-true');
            card.querySelector('.pred-text').innerText = 'Likely to Buy';
        } else {
            card.classList.add('pred-false');
            card.querySelector('.pred-text').innerText = 'Unlikely to Buy';
        }
        
    } catch(e) {
        showToast(e.message, 'error');
    }
}

// Charts
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Outfit', sans-serif";

async function loadVisualization(type, btn) {
    document.querySelectorAll('.viz-controls button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const ctx = document.getElementById('mainChart').getContext('2d');
    if(mainChart) mainChart.destroy();
    
    document.getElementById('viz-container').classList.add('skeleton');
    
    try {
        const res = await fetch(`/api/visualizations/${type}`);
        const data = await res.json();
        
        document.getElementById('viz-container').classList.remove('skeleton');
        
        const isLight = document.body.classList.contains('light-theme');
        const gridColor = isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
        
        if (type === 'pca') {
            mainChart = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'PCA Projection (Sampled)',
                        data: data.points,
                        backgroundColor: ctx => {
                            return ctx.raw?.label === 1 ? '#10b981' : '#6366f1';
                        },
                        pointRadius: 4
                    }]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    scales: {
                        x: { grid: { color: gridColor } },
                        y: { grid: { color: gridColor } }
                    },
                    plugins: { legend: { display: false } }
                }
            });
        } else if (type === 'correlation') {
            const labels = Object.keys(data.matrix.Revenue).filter(k=>k!=='Revenue');
            const vals = labels.map(k => data.matrix.Revenue[k]);
            
            mainChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels,
                    datasets: [{
                        label: 'Correlation w/ Revenue',
                        data: vals,
                        backgroundColor: vals.map(v => v>0 ? '#10b981' : '#ef4444'),
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    scales: {
                        x: { grid: { display: false } },
                        y: { grid: { color: gridColor } }
                    }
                }
            });
        }
    } catch(e) {
        showToast('Chart load failed', 'error');
    }
}

async function runComparison() {
    const btn = document.querySelector('button[onclick="runComparison()"]');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running Benchmark...';
    btn.disabled = true;
    
    document.getElementById('compare-container').style.display = 'block';
    document.getElementById('compare-container').classList.add('skeleton');
    
    try {
        const res = await fetch('/api/models/compare');
        const data = await res.json();
        
        document.getElementById('compare-container').classList.remove('skeleton');
        
        const ctx = document.getElementById('compareChart').getContext('2d');
        if(compareChart) compareChart.destroy();
        
        const models = [];
        const accuracies = [];
        Object.entries(data).forEach(([m, errOrAcc]) => {
            if(typeof errOrAcc === 'number') {
                models.push(m);
                accuracies.push((errOrAcc*100).toFixed(2));
            }
        });
        
        const isLight = document.body.classList.contains('light-theme');
        const gridColor = isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
        
        compareChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: models,
                datasets: [{
                    label: 'Accuracy (%)',
                    data: accuracies,
                    backgroundColor: 'rgba(99,102,241,0.8)',
                    borderColor: '#4f46e5',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                scales: {
                    y: { min: Math.max(0, Math.min(...accuracies)-10), max: 100, grid: { color: gridColor } },
                    x: { grid: { display: false } }
                }
            }
        });
        
        showToast('Benchmark complete');
    } catch(e) {
        showToast('Comparison failed', 'error');
    } finally {
        btn.innerHTML = '<i class="fas fa-play"></i> Run Benchmark';
        btn.disabled = false;
    }
}

// Initial Load
window.addEventListener('load', () => {
    loadDataInfo();
});
