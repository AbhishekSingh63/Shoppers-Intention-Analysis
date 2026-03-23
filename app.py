import os
from dotenv import load_dotenv
from backend import create_app

load_dotenv()

app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = str(os.environ.get('FLASK_DEBUG', 'False')).lower() in ('true', '1', 't')
    app.run(host='0.0.0.0', port=port, debug=debug)
