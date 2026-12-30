# Video Call Notification with Dynamic URL Parsing - Example

This document shows how the enhanced notification system works with dynamic URL parsing for video call one-to-one functionality.

## API Response Example

When you call the API with video call parameters:

```bash
GET /notification-sound/by-type/videocall?channelId=channel_123&participantName=John%20Doe&organizerName=Dr.%20Smith&consultationId=consultation_456
```

**Response:**
```json
[
  {
    "_id": "68edfa7bb42c0d7c43dbac55",
    "soundId": "c7be52c2-d77f-46d7-aca5-21765e04759b",
    "name": "videocall",
    "notificationType": "videocall",
    "soundUrl": "https://development-docty-notification-access.s3.ap-south-1.amazonaws.com/uploads/cd034da9-7ca6-4510-ac1a-43961ad14c9b.mp3",
    "fileName": "apple-iphone-x-whatsapp-message-ringtone-mp3-128k-55688.mp3",
    "fileSize": 33271,
    "mimeType": "audio/mpeg",
    "isActive": true,
    "isDeleted": false,
    "createdAt": "2025-10-14T07:23:39.692Z",
    "updatedAt": "2025-10-14T07:23:39.692Z",
    "__v": 0,
    "preassignedUrl": "https://development-docty-notification-access.s3.ap-south-1.amazonaws.com/uploads/cd034da9-7ca6-4510-ac1a-43961ad14c9b.mp3?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAX2DZEDBQ6AIQL24M%2F20251014%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251014T075646Z&X-Amz-Expires=300&X-Amz-Security-Token=IQoJb3JpZ2luX2VjELD%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCmFwLXNvdXRoLTEiRzBFAiAQ85v59k4Aj24ipWPDH7vDVEs7UfvGTSEac4P%2FgmsaOQIhAI61ykTCpyU08tG6nXzBLJjazg%2FG8b6MffBIIH5y05qHKp4ECFkQABoMNTM3MTI0OTM1Nzc3Igy8SW5t1sqXmGk0X4oq%2BwPi9xhGI4OaIhyeWdZmezToa7y1jXrB8P1OX0jl77%2BIstzg2d3F6dCnMZlVAeIfrD6GgnFu000%2FCeeErEkDe3RgDotEIwzi6BTuLHq24myXuhrn%2FQoLPkc0YYjOCvoXCH%2BWRuooyKG87wR4LHrWlcFIHZ4cOeOTbZisrrggcS27GWeDE13L%2Bwx0tZvEpS%2Bzyq7w6NSnuNpabKxdANVkCW1boUPqMduLnLJSZNzEAwQDpg91IX122E5xOJWm%2BBLDNVkBpeJTwELCRop55gaMeqvenmn8%2FR9DkfAVOODD7f28zTUNSN%2BlBzGX%2FXu08NQwLZw8Bp26ZA%2FIxypKoKhy%2FHjjMX9e69EDGD3GjUc04hxN5gYoKPla28Uv4qnwU5noh36tvmH%2FS5XC7jkfjl98y%2Bwq9EZKlCVKtySr4%2B9ZLJjwvtHbShwpl%2FzdtvskbwgFiy6tIYcqQerXbWIZL047iQHovN9a3bUYDrj4jppH7zBeshHFP6%2FI49tfGAt%2BxI7Cqr7lItkNvUrVjQ5uNoWOo6rzhMV%2FMP108ZLzSwJodpoBZMb1QsZWTcHt9cmVt02gl2hVHkXub7tZTV2bIkGcBT8%2Bb%2BG94rYbqjE3q%2FADoXQgOOcIJ3gS%2FZZoVlMreOvMPC1b80GENW2NtjxyCKEb3mdjtq7wo%2B7Xz3PEDFMwzP%2B3xwY6pgHhxpCBSNmPkOZlWu%2FWSy%2FIGQ1rs9MRfU%2FtC5KzoBwtqEBHjxuUCAvlgEkSy%2BLhqcyulO7ifafs5IgmfOH2i7eiyteKduMbjRwMaM7jq9dZrWxHqn1YmK62JbTpP2m3jjiTn24ZIiR%2FfodslkJnkdc3XRxnD4Mx%2BZCMvWuevGc4CxmQhpMueFg2YyPcAkOoCitKXyDay%2FLOqvujdT1uRg70w1pUtcif&X-Amz-Signature=b1264e3d633fe36c78af8515d01c58080bd754aab21f4e671f38b23f753dec85&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject&channelId=channel_123&participantName=John%20Doe&organizerName=Dr.%20Smith&consultationId=consultation_456&callType=one-to-one&video=1&audio=1&timestamp=1703123456789"
  }
]
```

## How It Works

### 1. **Dynamic URL Generation**
The `preassignedUrl` contains:
- **Original S3 URL**: The base notification sound file
- **AWS Authentication**: Pre-signed URL parameters for secure access
- **Dynamic Parameters**: Video call context added as query parameters

### 2. **Video Call Integration**
In the `BookingService.videocallOnetoOne()` method:

```typescript
// Get notification sounds with dynamic parameters
const dynamicParams = {
  channelId: consulationReqId,
  participantName: patientname,
  organizerName: Drname,
  consultationId: consulationReqId,
  callType: 'one-to-one',
  videoEnabled: true,
  audioEnabled: true,
};

const notificationSounds: NotificationSoundWithUrl[] = 
  await this.notificationSoundService.getByNotificationType('videocall', dynamicParams);

// Use the first available sound or fallback to default
const soundUrl = notificationSounds.length > 0 
  ? notificationSounds[0].preassignedUrl 
  : 'Message.mp3';
```

### 3. **Firebase Notification**
The enhanced sound URL is used in Firebase push notifications:

```typescript
await this.fireBaseService.sendMessage({
  token: fcmTokens,
  data: {
    title: `Hi ${patientname}, ${Drname} started video call/chat. Join Now`,
    body: `${Drname} started a video call. ${uri}`,
    collapseKey: 'Video Call',
    sound: soundUrl  // Dynamic notification sound with context
  },
});
```

## Benefits

1. **Contextual Notifications**: Each video call gets a unique notification sound with embedded context
2. **Secure Access**: AWS pre-signed URLs ensure secure file access
3. **Personalization**: URLs contain participant and organizer names
4. **Call Settings**: Video and audio settings are embedded in the URL
5. **Cache Busting**: Timestamps ensure fresh URLs for each request
6. **Fallback Support**: Graceful fallback to default sound if no custom sound is available

## Frontend Usage

The frontend can parse the notification sound URL to extract call information:

```javascript
const url = new URL(notificationSound.preassignedUrl);
const channelId = url.searchParams.get('channelId');
const participantName = url.searchParams.get('participantName');
const organizerName = url.searchParams.get('organizerName');
const videoEnabled = url.searchParams.get('video') === '1';
const audioEnabled = url.searchParams.get('audio') === '1';
```

This allows the frontend to:
- Display contextual information about the call
- Configure the video call interface based on settings
- Show participant and organizer names
- Handle call-specific logic based on the embedded parameters
