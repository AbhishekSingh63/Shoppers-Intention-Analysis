# How to Run This Project on Mac

## Step-by-Step Instructions

### 1. Open Terminal
- Press `Cmd + Space` to open Spotlight
- Type "Terminal" and press Enter
- Or go to Applications → Utilities → Terminal

### 2. Navigate to Project Directory
```bash
cd ~/Downloads/INT234Project
```

### 3. Check Python Version
Make sure you have Python 3.7 or higher:
```bash
python3 --version
```

If Python is not installed, install it using Homebrew:
```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Python
brew install python3
```

### 4. Create Virtual Environment (Recommended)
This keeps your project dependencies isolated:
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` at the beginning of your terminal prompt.

### 5. Install Dependencies
```bash
pip install -r requirements.txt
```

**Note:** If you get permission errors, use:
```bash
pip install --user -r requirements.txt
```

### 6. Check for Dataset File
Make sure `online_shoppers_intention.csv` is in the project directory:
```bash
ls -la online_shoppers_intention.csv
```

If the file doesn't exist, you'll need to download it or place it in the project folder.

### 7. Run the Application
```bash
python3 app.py
```

You should see output like:
```
Data loaded successfully!
 * Running on http://127.0.0.1:5000
```

### 8. Open in Browser
- Open Safari, Chrome, or Firefox
- Go to: `http://localhost:5000` or `http://127.0.0.1:5000`

### 9. Stop the Server
When you're done, press `Ctrl + C` in the terminal to stop the server.

## Quick Start Script

You can also use the provided `run.sh` script:
```bash
chmod +x run.sh
./run.sh
```

## Troubleshooting

### Issue: "Module not found" errors
**Solution:** Make sure you activated the virtual environment:
```bash
source venv/bin/activate
```

### Issue: "Port 5000 already in use"
**Solution:** Either:
1. Stop the other application using port 5000, or
2. Change the port in `app.py` (last line) from `5000` to another port like `5001`

### Issue: "File not found: online_shoppers_intention.csv"
**Solution:** 
- Make sure the CSV file is in the same directory as `app.py`
- Check the filename matches exactly (case-sensitive on Mac)

### Issue: "Permission denied" when installing packages
**Solution:** Use `--user` flag:
```bash
pip install --user -r requirements.txt
```

### Issue: Python version conflicts
**Solution:** Use `python3` explicitly instead of `python`:
```bash
python3 app.py
```

## Alternative: Using Anaconda/Miniconda

If you have Anaconda installed:

```bash
# Create conda environment
conda create -n ml-project python=3.9
conda activate ml-project

# Install packages
pip install -r requirements.txt

# Run app
python app.py
```

## Project Structure
```
INT234Project/
├── app.py                    # Main Flask application
├── requirements.txt          # Python dependencies
├── online_shoppers_intention.csv  # Dataset (required)
├── templates/
│   └── index.html           # Web interface
├── static/
│   ├── style.css            # Styles
│   └── script.js           # JavaScript
└── venv/                   # Virtual environment (created)
```

## Next Steps

Once the app is running:
1. Click on "Data Overview" to see your dataset
2. Go to "Train Models" to train ML models
3. Use "Make Predictions" to test trained models
4. Check "Visualizations" for data insights
5. Compare models in "Compare Models" tab

Enjoy your ML dashboard! 🚀

