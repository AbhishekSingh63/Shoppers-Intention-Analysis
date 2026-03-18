#!/bin/bash

# Script to run the ML Web Application on Mac

echo "🚀 Starting ML Web Application..."
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Check if requirements are installed
if ! python3 -c "import flask" 2>/dev/null; then
    echo "📥 Installing dependencies..."
    pip install -r requirements.txt
fi

# Check if dataset exists
if [ ! -f "online_shoppers_intention.csv" ]; then
    echo "⚠️  WARNING: online_shoppers_intention.csv not found!"
    echo "   Please make sure the dataset file is in the project directory."
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Exiting..."
        exit 1
    fi
fi

echo "✅ Starting Flask server..."
echo "🌐 Open your browser to: http://localhost:5000"
echo "⏹️  Press Ctrl+C to stop the server"
echo ""

# Run the application
python3 app.py

