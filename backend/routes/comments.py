import datetime
from flask import Blueprint, request, jsonify, g
from bson.objectid import ObjectId
from db import mongo
from middleware import token_required

comments_bp = Blueprint('comments', __name__)

@comments_bp.route('/posts/<post_id>/comments', methods=['GET'])
def get_comments(post_id):
    if not ObjectId.is_valid(post_id):
        return jsonify({'message': 'Invalid post ID.'}), 400
        
    try:
        pipeline = [
            {'$match': {'post_id': post_id}},
            {
                "$addFields": {
                    "author_id_obj": {
                        "$cond": {
                            "if": { "$eq": [{ "$type": "$author_id" }, "string"] },
                            "then": { "$toObjectId": "$author_id" },
                            "else": "$author_id"
                        }
                    }
                }
            },
            {
                "$lookup": {
                    "from": "users",
                    "localField": "author_id_obj",
                    "foreignField": "_id",
                    "as": "author_details"
                }
            },
            {
                "$unwind": {
                    "path": "$author_details",
                    "preserveNullAndEmptyArrays": True
                }
            },
            {'$sort': {'created_at': 1}}  # Chronological order
        ]
        
        comments_cursor = mongo.db.comments.aggregate(pipeline)
        comments_list = []
        for comment in comments_cursor:
            comment['id'] = str(comment['_id'])
            del comment['_id']
            if 'author_id_obj' in comment:
                del comment['author_id_obj']
                
            author_info = comment.get('author_details')
            if author_info and '_id' in author_info:
                comment['author'] = {
                    'id': str(author_info['_id']),
                    'username': author_info.get('username'),
                    'avatar': author_info.get('avatar', '')
                }
            else:
                comment['author'] = {
                    'id': None,
                    'username': 'Deleted User',
                    'avatar': 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted'
                }
                
            if 'author_details' in comment:
                del comment['author_details']
                
            comments_list.append(comment)
            
        return jsonify({'comments': comments_list}), 200
    except Exception as e:
        return jsonify({'message': 'Error retrieving comments.', 'error': str(e)}), 500

@comments_bp.route('/posts/<post_id>/comments', methods=['POST'])
@token_required
def create_comment(post_id):
    if not ObjectId.is_valid(post_id):
        return jsonify({'message': 'Invalid post ID.'}), 400
        
    data = request.get_json() or {}
    content = data.get('content', '').strip()
    
    if not content:
        return jsonify({'message': 'Comment content cannot be empty.'}), 400
        
    # Check if post exists
    post = mongo.db.posts.find_one({'_id': ObjectId(post_id)})
    if not post:
        return jsonify({'message': 'Post not found.'}), 404
        
    comment_doc = {
        'content': content,
        'post_id': post_id,
        'author_id': g.user['_id'],
        'created_at': datetime.datetime.utcnow()
    }
    
    try:
        result = mongo.db.comments.insert_one(comment_doc)
        comment_id = str(result.inserted_id)
        
        # Build immediate response with current user detail embedded
        response_data = {
            'id': comment_id,
            'content': content,
            'post_id': post_id,
            'author_id': g.user['_id'],
            'created_at': comment_doc['created_at'].isoformat() + 'Z',
            'author': {
                'id': g.user['_id'],
                'username': g.user.get('username'),
                'avatar': g.user.get('avatar')
            }
        }
        
        return jsonify({
            'message': 'Comment posted successfully.',
            'comment': response_data
        }), 201
    except Exception as e:
        return jsonify({'message': 'Error posting comment.', 'error': str(e)}), 500

@comments_bp.route('/comments/<comment_id>', methods=['DELETE'])
@token_required
def delete_comment(comment_id):
    if not ObjectId.is_valid(comment_id):
        return jsonify({'message': 'Invalid comment ID.'}), 400
        
    try:
        comment = mongo.db.comments.find_one({'_id': ObjectId(comment_id)})
        if not comment:
            return jsonify({'message': 'Comment not found.'}), 404
            
        # Get associated post to verify if current user is the post author
        post_id = comment.get('post_id')
        post = None
        if post_id and ObjectId.is_valid(post_id):
            post = mongo.db.posts.find_one({'_id': ObjectId(post_id)})
        
        is_comment_author = str(comment.get('author_id')) == str(g.user['_id'])
        is_post_author = post and str(post.get('author_id')) == str(g.user['_id'])
        
        if not is_comment_author and not is_post_author:
            return jsonify({'message': 'Access denied. You cannot delete this comment.'}), 403
            
        mongo.db.comments.delete_one({'_id': ObjectId(comment_id)})
        return jsonify({'message': 'Comment deleted successfully.'}), 200
    except Exception as e:
        return jsonify({'message': 'Error deleting comment.', 'error': str(e)}), 500
