# Post Like and Comment APIs Documentation

## Overview
This document describes the APIs for managing post likes and comments in the social media system. The system automatically updates like and comment counts on posts when users interact with them.

## Features Implemented

### 1. Schema Updates
- **SocialPost Schema**: Added `likeCount` and `commentCount` fields
- **PostLike Schema**: Tracks individual likes with user and post references
- **PostComment Schema**: Stores comments with support for nested replies

### 2. Post Like APIs

#### Like a Post
```
POST /post-likes/like
Headers: x-access-token: <jwt_token>
Body: {
  "socialPostId": "post_id_here"
}
```

#### Unlike a Post
```
POST /post-likes/unlike
Headers: x-access-token: <jwt_token>
Body: {
  "socialPostId": "post_id_here"
}
```

#### Get Post Likes
```
GET /post-likes/post/{socialPostId}
Headers: x-access-token: <jwt_token>
```

#### Get User Likes
```
GET /post-likes/user
Headers: x-access-token: <jwt_token>
```

#### Check if User Liked Post
```
GET /post-likes/check/{socialPostId}
Headers: x-access-token: <jwt_token>
```

### 3. Post Comment APIs

#### Create Comment
```
POST /post-comments/create
Headers: x-access-token: <jwt_token>
Body: {
  "socialPostId": "post_id_here",
  "content": "Comment text here",
  "parentCommentId": "optional_parent_comment_id" // For replies
}
```

#### Update Comment
```
PATCH /post-comments/update/{commentId}
Headers: x-access-token: <jwt_token>
Body: {
  "content": "Updated comment text"
}
```

#### Delete Comment
```
DELETE /post-comments/delete/{commentId}
Headers: x-access-token: <jwt_token>
```

#### Get Post Comments
```
GET /post-comments/post/{socialPostId}
Headers: x-access-token: <jwt_token>
```

#### Get Comment Replies
```
GET /post-comments/replies/{commentId}
Headers: x-access-token: <jwt_token>
```

#### Get User Comments
```
GET /post-comments/user
Headers: x-access-token: <jwt_token>
```

## Database Schema Details

### SocialPost Schema
```typescript
{
  socialPostId: string;
  socialAppId: string;
  userId: string;
  content: string;
  mediaUrls: string[];
  postType: PostType;
  likeCount: number;        // NEW: Auto-updated
  commentCount: number;     // NEW: Auto-updated
  createdOn: Date;
  modifiedOn: Date;
  isDeleted: boolean;
}
```

### PostLike Schema
```typescript
{
  likeId: string;
  socialPostId: string;
  userId: string;
  createdOn: Date;
  isDeleted: boolean;
}
```

### PostComment Schema
```typescript
{
  commentId: string;
  socialPostId: string;
  userId: string;
  content: string;
  parentCommentId?: string; // For nested comments
  createdOn: Date;
  modifiedOn: Date;
  isDeleted: boolean;
}
```

## Key Features

1. **Automatic Count Updates**: Like and comment counts are automatically updated when users like/unlike or comment/delete comments
2. **Soft Delete**: All operations use soft delete to maintain data integrity
3. **Nested Comments**: Support for comment replies using parentCommentId
4. **User Authorization**: Users can only update/delete their own comments
5. **Duplicate Prevention**: Users cannot like the same post multiple times
6. **Comprehensive APIs**: Full CRUD operations for both likes and comments

## Error Handling

- **404 Not Found**: Post, comment, or like not found
- **409 Conflict**: User already liked the post
- **403 Forbidden**: User trying to modify someone else's comment
- **400 Bad Request**: Invalid input data

## Usage Examples

### Like a Post
```javascript
const response = await fetch('/post-likes/like', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-access-token': 'your_jwt_token'
  },
  body: JSON.stringify({
    socialPostId: 'post_123'
  })
});
```

### Create a Comment
```javascript
const response = await fetch('/post-comments/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-access-token': 'your_jwt_token'
  },
  body: JSON.stringify({
    socialPostId: 'post_123',
    content: 'Great post!',
    parentCommentId: null // or comment_id for replies
  })
});
```

## Notes

- All APIs require JWT authentication via the `x-access-token` header
- Like and comment counts are automatically maintained
- The system prevents duplicate likes from the same user
- Comments support nested replies for better conversation flow
- All operations are logged with timestamps for audit purposes
