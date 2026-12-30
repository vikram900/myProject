# Notification Sound Dynamic URL Parsing for Video Calls

This document explains how to use the enhanced `getByNotificationType` method with dynamic URL parsing for video call one-to-one functionality.

## Overview

The `getByNotificationType` method has been enhanced to support dynamic URL parameters specifically for video call notifications. This allows you to include contextual information like channel ID, participant names, and call settings directly in the notification sound URLs.

## API Endpoint

```
GET /notification-sound/by-type/{notificationType}
```

## Parameters

### Path Parameters
- `notificationType` (string): The type of notification (e.g., 'videocall', 'general', 'emergency')

### Query Parameters (for video call notifications)
- `channelId` (string, optional): The channel ID for the video call
- `participantName` (string, optional): Name of the participant joining the call
- `organizerName` (string, optional): Name of the organizer who started the call
- `callType` (string, optional): Type of call (e.g., 'one-to-one', 'group')
- `consultationId` (string, optional): Consultation ID associated with the call
- `videoEnabled` (boolean, optional): Whether video is enabled for the call
- `audioEnabled` (boolean, optional): Whether audio is enabled for the call

## Examples

### 1. Basic Video Call Notification Sound Request

```bash
GET /notification-sound/by-type/videocall?channelId=channel_123&participantName=John%20Doe&organizerName=Dr.%20Smith
```

**Response:**
```json
[
  {
    "soundId": "uuid-123",
    "name": "Video Call Notification",
    "soundUrl": "https://bucket.s3.region.amazonaws.com/uploads/sound.mp3",
    "preassignedUrl": "https://bucket.s3.region.amazonaws.com/uploads/sound.mp3?channelId=channel_123&participantName=John%20Doe&organizerName=Dr.%20Smith&callType=one-to-one&video=1&audio=1&timestamp=1703123456789",
    "notificationType": "videocall",
    "isActive": true,
    "createdAt": "2023-12-21T10:30:00.000Z"
  }
]
```

### 2. Complete Video Call Parameters

```bash
GET /notification-sound/by-type/videocall?channelId=channel_456&participantName=Jane%20Smith&organizerName=Dr.%20Johnson&callType=one-to-one&consultationId=consultation_789&videoEnabled=true&audioEnabled=true
```

### 3. Non-Video Call Notification (No Dynamic Parameters)

```bash
GET /notification-sound/by-type/general
```

**Response:**
```json
[
  {
    "soundId": "uuid-456",
    "name": "General Notification",
    "soundUrl": "https://bucket.s3.region.amazonaws.com/uploads/general.mp3",
    "preassignedUrl": "https://bucket.s3.region.amazonaws.com/uploads/general.mp3",
    "notificationType": "general",
    "isActive": true,
    "createdAt": "2023-12-21T10:30:00.000Z"
  }
]
```

## Integration with Video Call Service

The booking service has been enhanced to automatically use dynamic notification sounds for video calls:

```typescript
// In BookingService.videocallOnetoOne()
const notificationSounds = await this.getVideoCallNotificationSounds(
  consultationId,
  channelId,
  participantName,
  organizerName
);

// Use the first available sound or fallback to default
const soundUrl = notificationSounds.length > 0 
  ? notificationSounds[0].preassignedUrl 
  : 'Message.mp3';
```

## URL Structure

The dynamic URLs include the following parameters:

- **channelId**: Identifies the specific video call channel
- **participantName**: Name of the person receiving the notification
- **organizerName**: Name of the person who initiated the call
- **callType**: Type of call (one-to-one, group, etc.)
- **consultationId**: Associated consultation ID
- **video**: 1 if video is enabled, 0 if disabled
- **audio**: 1 if audio is enabled, 0 if disabled
- **timestamp**: Current timestamp for cache busting

## Error Handling

- If URL parsing fails, the original preassigned URL is returned
- Missing parameters are gracefully ignored
- Invalid parameter values are filtered out

## Benefits

1. **Contextual Information**: Notification sounds can include call-specific context
2. **Personalization**: URLs can be customized based on participant and organizer names
3. **Call Settings**: Video and audio settings are embedded in the URL
4. **Cache Busting**: Timestamps ensure fresh URLs for each request
5. **Backward Compatibility**: Non-video call notifications work as before

## Usage in Frontend

The frontend can parse these URLs to extract call information:

```javascript
const url = new URL(notificationSound.preassignedUrl);
const channelId = url.searchParams.get('channelId');
const participantName = url.searchParams.get('participantName');
const organizerName = url.searchParams.get('organizerName');
const videoEnabled = url.searchParams.get('video') === '1';
const audioEnabled = url.searchParams.get('audio') === '1';
```

This allows the frontend to display contextual information and configure the video call interface accordingly.
