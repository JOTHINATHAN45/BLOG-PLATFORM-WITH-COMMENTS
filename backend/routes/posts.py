import datetime
from flask import Blueprint, request, jsonify, g
from bson.objectid import ObjectId
from db import mongo
from middleware import token_required

posts_bp = Blueprint('posts', __name__)

@posts_bp.route('', methods=['GET'])
def get_posts():
    # Build pipeline to retrieve posts and merge user profiles
    pipeline = [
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
        }
    ]
    
    # Matching filters
    match_stage = {}
    
    search_q = request.args.get('search', '').strip()
    if search_q:
        match_stage['$or'] = [
            {'title': {'$regex': search_q, '$options': 'i'}},
            {'content': {'$regex': search_q, '$options': 'i'}},
            {'category': {'$regex': search_q, '$options': 'i'}}
        ]
        
    category_q = request.args.get('category', '').strip()
    if category_q and category_q.lower() != 'all':
        match_stage['category'] = {'$regex': f"^{category_q}$", '$options': 'i'}
        
    if match_stage:
        pipeline.insert(0, {'$match': match_stage})
        
    # Sort by creation date descending
    pipeline.append({'$sort': {'created_at': -1}})
    
    try:
        posts_cursor = mongo.db.posts.aggregate(pipeline)
        posts_list = []
        for post in posts_cursor:
            # Map MongoDB format to client format
            post['id'] = str(post['_id'])
            del post['_id']
            if 'author_id_obj' in post:
                del post['author_id_obj']
                
            # Author details serialization
            author_info = post.get('author_details', {})
            if author_info:
                post['author'] = {
                    'username': author_info.get('username'),
                    'avatar': author_info.get('avatar', ''),
                    'bio': author_info.get('bio', '')
                }
            else:
                post['author'] = {
                    'username': 'Deleted User',
                    'avatar': 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted'
                }
                
            if 'author_details' in post:
                del post['author_details']
                
            posts_list.append(post)
            
        return jsonify({'posts': posts_list}), 200
    except Exception as e:
        return jsonify({'message': 'Error retrieving posts.', 'error': str(e)}), 500

@posts_bp.route('/<post_id>', methods=['GET'])
def get_post(post_id):
    if not ObjectId.is_valid(post_id):
        return jsonify({'message': 'Invalid post ID.'}), 400
        
    try:
        pipeline = [
            {'$match': {'_id': ObjectId(post_id)}},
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
            }
        ]
        
        results = list(mongo.db.posts.aggregate(pipeline))
        if not results:
            return jsonify({'message': 'Post not found.'}), 404
            
        post = results[0]
        post['id'] = str(post['_id'])
        del post['_id']
        if 'author_id_obj' in post:
            del post['author_id_obj']
            
        author_info = post.get('author_details')
        if author_info and '_id' in author_info:
            post['author'] = {
                'id': str(author_info['_id']),
                'username': author_info.get('username'),
                'avatar': author_info.get('avatar', ''),
                'bio': author_info.get('bio', '')
            }
        else:
            post['author'] = {
                'id': None,
                'username': 'Deleted User',
                'avatar': 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted'
            }
            
        if 'author_details' in post:
            del post['author_details']
            
        return jsonify({'post': post}), 200
    except Exception as e:
        return jsonify({'message': 'Error retrieving post.', 'error': str(e)}), 500

@posts_bp.route('', methods=['POST'])
@token_required
def create_post():
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()
    category = data.get('category', '').strip()
    cover_image = data.get('cover_image', '').strip()
    excerpt = data.get('excerpt', '').strip()
    
    if not title or not content:
        return jsonify({'message': 'Title and content are required.'}), 400
        
    if not category:
        category = 'General'
        
    if not cover_image:
        cover_image = f"https://picsum.photos/seed/{title.replace(' ', '_')}/800/450"
        
    if not excerpt:
        # Generate short excerpt from post body
        excerpt = content[:150] + '...' if len(content) > 150 else content
        
    post_doc = {
        'title': title,
        'content': content,
        'category': category,
        'cover_image': cover_image,
        'excerpt': excerpt,
        'author_id': g.user['_id'],  # saved as string by middleware
        'created_at': datetime.datetime.utcnow(),
        'updated_at': datetime.datetime.utcnow()
    }
    
    try:
        result = mongo.db.posts.insert_one(post_doc)
        post_doc['id'] = str(result.inserted_id)
        del post_doc['_id']
        return jsonify({
            'message': 'Post created successfully.',
            'post': post_doc
        }), 201
    except Exception as e:
        return jsonify({'message': 'Error creating post.', 'error': str(e)}), 500

@posts_bp.route('/<post_id>', methods=['PUT'])
@token_required
def update_post(post_id):
    if not ObjectId.is_valid(post_id):
        return jsonify({'message': 'Invalid post ID.'}), 400
        
    data = request.get_json() or {}
    
    try:
        post = mongo.db.posts.find_one({'_id': ObjectId(post_id)})
        if not post:
            return jsonify({'message': 'Post not found.'}), 404
            
        # Verify ownership
        if str(post.get('author_id')) != str(g.user['_id']):
            return jsonify({'message': 'Access denied. You are not the owner of this post.'}), 403
            
        title = data.get('title', '').strip()
        content = data.get('content', '').strip()
        category = data.get('category', '').strip()
        cover_image = data.get('cover_image', '').strip()
        excerpt = data.get('excerpt', '').strip()
        
        update_fields = {'updated_at': datetime.datetime.utcnow()}
        
        if title:
            update_fields['title'] = title
        if content:
            update_fields['content'] = content
            # Auto update excerpt if it wasn't customized
            if not excerpt:
                update_fields['excerpt'] = content[:150] + '...' if len(content) > 150 else content
        if category:
            update_fields['category'] = category
        if cover_image:
            update_fields['cover_image'] = cover_image
        if excerpt:
            update_fields['excerpt'] = excerpt
            
        mongo.db.posts.update_one({'_id': ObjectId(post_id)}, {'$set': update_fields})
        
        # Return complete updated post
        updated_post = mongo.db.posts.find_one({'_id': ObjectId(post_id)})
        updated_post['id'] = str(updated_post['_id'])
        del updated_post['_id']
        
        return jsonify({
            'message': 'Post updated successfully.',
            'post': updated_post
        }), 200
    except Exception as e:
        return jsonify({'message': 'Error updating post.', 'error': str(e)}), 500

@posts_bp.route('/<post_id>', methods=['DELETE'])
@token_required
def delete_post(post_id):
    if not ObjectId.is_valid(post_id):
        return jsonify({'message': 'Invalid post ID.'}), 400
        
    try:
        post = mongo.db.posts.find_one({'_id': ObjectId(post_id)})
        if not post:
            return jsonify({'message': 'Post not found.'}), 404
            
        # Verify ownership
        if str(post.get('author_id')) != str(g.user['_id']):
            return jsonify({'message': 'Access denied. You are not the owner of this post.'}), 403
            
        # Delete post
        mongo.db.posts.delete_one({'_id': ObjectId(post_id)})
        
        # Cascade delete comments
        mongo.db.comments.delete_many({'post_id': post_id})
        
        return jsonify({'message': 'Post deleted successfully.'}), 200
    except Exception as e:
        return jsonify({'message': 'Error deleting post.', 'error': str(e)}), 500
