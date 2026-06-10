import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from db import mongo
from routes.auth import auth_bp
from routes.posts import posts_bp
from routes.comments import comments_bp

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Configurations
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'antigravity_premium_blog_secret_key_2026')
app.config['MONGO_URI'] = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/blog_platform')

# Enable CORS for all API routes
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Initialize Flask-PyMongo instance
mongo.init_app(app)

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(posts_bp, url_prefix='/api/posts')
app.register_blueprint(comments_bp, url_prefix='/api')

@app.route('/health', methods=['GET'])
def health_check():
    try:
        # Ping the MongoDB server to verify connection
        mongo.db.command('ping')
        return jsonify({'status': 'healthy', 'database': 'connected'}), 200
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'database': 'disconnected', 'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    # Run the server on host 0.0.0.0
    app.run(host='0.0.0.0', port=port, debug=True)
