# Agora User and Group Integration

This document describes the enhanced Agora integration functionality that ensures users exist in Agora and adds them to groups.

## Features

### 1. User Management
- **Check if user exists**: `getUser(username)`
- **Create user**: `createUser(username)`
- **Ensure user exists**: `ensureUserExists(username)` - Creates user if they don't exist, returns existing user if they do

### 2. Group Management
- **Add users to group**: `addUsersToGroup(groupId, usernames[])`
- **Remove user from group**: `removeUserFromGroup(groupId, username)`
- **Get group members**: `getGroupMembers(groupId)`

### 3. Combined Operations
- **Ensure user and add to group**: `ensureUserAndAddToGroup(username, groupId)` - One-step operation that:
  1. Checks if user exists in Agora
  2. Creates user if they don't exist
  3. Adds user to the specified group
  4. Returns detailed status of both operations

## Usage Examples

### Basic Usage in Service

```typescript
// In your service constructor, inject AgoraGroupService
constructor(
  private readonly agoraGroupService: AgoraGroupService
) {}

// Ensure user exists and add to group
async addUserToCallRoom(userId: string, groupId: string) {
  try {
    const result = await this.agoraGroupService.ensureUserAndAddToGroup(userId, groupId);
    
    if (result.success) {
      console.log(`User ${userId} ${result.userExisted ? 'already existed' : 'was created'} and ${result.addedToGroup ? 'added to' : 'failed to be added to'} group ${groupId}`);
      return result;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Failed to add user to group:', error);
    throw error;
  }
}
```

### Response Format

The `ensureUserAndAddToGroup` method returns:

```typescript
{
  success: boolean;
  message: string;
  data?: {
    userResult: any;
    groupResult: any;
  };
  userExisted?: boolean;    // true if user already existed, false if created
  addedToGroup?: boolean;   // true if successfully added to group
}
```

### Error Handling

The service includes comprehensive error handling:
- Network errors are caught and logged
- Agora API errors are properly formatted
- Failed operations don't break the main application flow
- Detailed error messages are provided for debugging

## Implementation Details

### User ID Format
- User IDs should be cleaned (remove hyphens) before sending to Agora
- Example: `doctor_id.replace(/-/g, '')`

### Group ID
- Group IDs come from the booking data (`customerData?.call_room`)
- These are typically generated when a consultation booking is created

### Logging
- All operations are logged with appropriate detail levels
- Success operations log user status and group addition status
- Failed operations log detailed error information

## Integration Points

Currently integrated in:
- **Requests Service**: When doctors accept consultation requests, they are automatically added to the call room

Potential integration points:
- User registration flows
- Booking confirmation processes
- Group chat initialization
- Video call setup

## Error Scenarios Handled

1. **User already exists**: Returns success with `userExisted: true`
2. **User doesn't exist**: Creates user and returns `userExisted: false`
3. **Group doesn't exist**: Returns error with details
4. **Network issues**: Returns error with network details
5. **Agora API errors**: Returns formatted error response

## Best Practices

1. Always wrap Agora operations in try-catch blocks
2. Don't fail the main operation if Agora integration fails
3. Log all Agora operations for debugging
4. Use the combined `ensureUserAndAddToGroup` method for better reliability
5. Clean user IDs before sending to Agora API
