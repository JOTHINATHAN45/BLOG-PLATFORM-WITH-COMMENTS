import jwt
from functools import wraps
from flask import request, jsonify, g, current_app
from bson.objectid import ObjectId
from db import mongo

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
                
        if not token:
            return jsonify({'message': 'Access denied. Token is missing.'}), 401
            
        try:
            # Decode the token using the secret key configured on the app
            data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
            
            # Fetch the user matching user_id from database
            user = mongo.db.users.find_one({'_id': ObjectId(data['user_id'])})
            if not user:
                return jsonify({'message': 'Access denied. User not found.'}), 401
                
            # Serialize _id and strip password hash
            user['_id'] = str(user['_id'])
            if 'password_hash' in user:
                del user['password_hash']
                
            # Attach to request globals
            g.user = user
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Session expired. Please log in again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid token.'}), 401
        except Exception as e:
            return jsonify({'message': 'Authentication error.', 'error': str(e)}), 401
            
        return f(*args, **kwargs)
    return decorated
