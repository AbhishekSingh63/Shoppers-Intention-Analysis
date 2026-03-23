from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__, template_folder='../templates', static_folder='../static')
    CORS(app)
    
    from backend.routes import api
    from backend.data_utils import init_data

    app.register_blueprint(api)
    
    # Initialize data on startup
    if init_data():
        print("Data initialized successfully.")
    else:
        print("Failed to initialize data.")
        
    return app
