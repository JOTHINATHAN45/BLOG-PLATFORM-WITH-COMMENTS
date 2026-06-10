import datetime
import jwt
from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from db import mongo
from middleware import token_required

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    bio = data.get('bio', '').strip()
    avatar = data.get('avatar', '').strip()
    
    if not username or not email or not password:
        return jsonify({'message': 'Username, email, and password are required.'}), 400
        
    # Check if user already exists
    existing_user = mongo.db.users.find_one({
        '$or': [
            {'email': email.lower()},
            {'username': username}
        ]
    })
    
    if existing_user:
        if existing_user.get('email') == email.lower():
            return jsonify({'message': 'Email is already registered.'}), 400
        return jsonify({'message': 'Username is already taken.'}), 400
        
    # Generate password hash using werkzeug
    password_hash = generate_password_hash(password)
    
    # Set default avatar if none provided
    if not avatar:
        avatar = f"https://api.dicebear.com/7.x/adventurer/svg?seed={username}"
        
    user_doc = {
        'username': username,
        'email': email.lower(),
        'password_hash': password_hash,
        'bio': bio,
        'avatar': avatar,
        'created_at': datetime.datetime.utcnow()
    }
    
    try:
        result = mongo.db.users.insert_one(user_doc)
        user_id = str(result.inserted_id)
        
        # Generate JWT token
        token = jwt.encode(
            {
                'user_id': user_id,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
            },
            current_app.config['SECRET_KEY'],
            algorithm='HS256'
        )
        
        return jsonify({
            'message': 'Registration successful.',
            'token': token,
            'user': {
                'id': user_id,
                'username': username,
                'email': email.lower(),
                'bio': bio,
                'avatar': avatar
            }
        }), 201
    except Exception as e:
        return jsonify({'message': 'Error creating user.', 'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    
    if not email or not password:
        return jsonify({'message': 'Email and password are required.'}), 400
        
    user = mongo.db.users.find_one({'email': email})
    
    if not user or not check_password_hash(user.get('password_hash'), password):
        return jsonify({'message': 'Invalid email or password.'}), 401
        
    user_id = str(user['_id'])
    
    # Generate JWT token
    token = jwt.encode(
        {
            'user_id': user_id,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        },
        current_app.config['SECRET_KEY'],
        algorithm='HS256'
    )
    
    return jsonify({
        'message': 'Login successful.',
        'token': token,
        'user': {
            'id': user_id,
            'username': user.get('username'),
            'email': user.get('email'),
            'bio': user.get('bio', ''),
            'avatar': user.get('avatar', '')
        }
    }), 200

@auth_bp.route('/me', methods=['GET'])
@token_required
def get_me():
    from flask import g
    # g.user is already set by middleware and doesn't contain password_hash
    # We map the internal database _id to external id for consistency
    user_data = g.user.copy()
    user_data['id'] = user_data.pop('_id')
    return jsonify({'user': user_data}), 200
