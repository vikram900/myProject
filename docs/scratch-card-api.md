# Scratch Card API Documentation

## Overview
The Scratch Card API provides endpoints to manage scratch card types and their rewards in the MongoDB database. This system allows users to create, read, update, and delete scratch card configurations.

## Base URL
```
/api/scratch-card
```

## Data Model

### Scratch Card Schema
```typescript
{
  _id: string;                    // MongoDB ObjectId
  name: string;                   // Name of the scratch card
  description: string;            // Description of the scratch card
  reward_type: 'coins' | 'cash' | 'partner_offer';  // Type of reward
  reward_value: number;           // Value of the reward
  min_activity_points: number;    // Minimum activity points required
  probability: number;            // Probability of winning (0-100)
  is_network_offer: boolean;     // Whether this is a network offer
  partner_id?: string;            // Partner ID for partner offers
  valid_days: number;             // Number of days the card is valid
  image_url?: string;             // URL of the card image
  terms_url?: string;             // URL of the terms and conditions
  status: 'active' | 'inactive' | 'expired';  // Status of the card
  created_at: Date;               // Creation timestamp
  updated_at: Date;               // Last update timestamp
}
```

## API Endpoints

### 1. Create Scratch Card
**POST** `/api/scratch-card`

Creates a new scratch card with optional image upload.

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `name` (string, required): Name of the scratch card
- `description` (string, required): Description of the scratch card
- `reward_type` (string, required): Type of reward (coins, cash, partner_offer)
- `reward_value` (number, required): Value of the reward
- `min_activity_points` (number, optional): Minimum activity points required
- `probability` (number, required): Probability of winning (0-100)
- `is_network_offer` (boolean, optional): Whether this is a network offer
- `partner_id` (string, optional): Partner ID for partner offers
- `valid_days` (number, required): Number of days the card is valid
- `terms_url` (string, optional): URL of the terms and conditions
- `status` (string, optional): Status of the card (active, inactive, expired)
- `image` (file, optional): Card image file (JPG, PNG, GIF) - Max 5MB

**Response:** Created scratch card object with S3 image_url field

**Example Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "scratch_card_id": "scratch_1234567890abcdef",
  "name": "Welcome Bonus Card",
  "description": "Scratch to win a welcome bonus!",
  "reward_type": "coins",
  "reward_value": 100,
  "min_activity_points": 0,
  "probability": 100,
  "is_network_offer": true,
  "partner_id": null,
  "valid_days": 30,
  "image_url": "https://your-bucket.s3.region.amazonaws.com/uploads/uuid-filename.png",
  "terms_url": "/terms/welcome",
  "status": "active",
  "created_at": "2025-01-17T10:00:00.000Z",
  "updated_at": "2025-01-17T10:00:00.000Z"
}
```

### 2. Get All Scratch Cards
**GET** `/api/scratch-card`

Retrieves all scratch cards with pagination and filtering.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)
- `search` (string, optional): Search by name or description
- `reward_type` (string, optional): Filter by reward type
- `status` (string, optional): Filter by status
- `is_network_offer` (boolean, optional): Filter by network offers
- `partner_id` (string, optional): Filter by partner ID

**Response:**
```json
{
  "data": [...], // Array of scratch cards
  "total": 10,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

### 3. Get Active Scratch Cards
**GET** `/api/scratch-card/active`

Retrieves all active scratch cards.

### 4. Get Network Offers
**GET** `/api/scratch-card/network-offers`

Retrieves all network offer scratch cards.

### 5. Get Partner Offers
**GET** `/api/scratch-card/partner-offers/:partnerId`

Retrieves scratch cards by partner ID.

### 6. Get Cards by Reward Type
**GET** `/api/scratch-card/reward-type/:rewardType`

Retrieves scratch cards by reward type.

### 7. Get Specific Scratch Card
**GET** `/api/scratch-card/:id`

Retrieves a specific scratch card by ID.

### 8. Update Scratch Card
**PATCH** `/api/scratch-card/:id`

Updates a scratch card.

**Request Body:** Partial scratch card object

### 9. Delete Scratch Card
**DELETE** `/api/scratch-card/:id`

Deletes a scratch card.

## Sample Data

The system comes with pre-configured sample data:

1. **Welcome Bonus Card**
   - Reward: 100 coins
   - Probability: 100%
   - Valid for: 30 days

2. **Consultation Win Card**
   - Reward: ₹50 cash
   - Probability: 60%
   - Min activity points: 10
   - Valid for: 15 days

3. **Referral Power Card**
   - Reward: 200 coins
   - Probability: 40%
   - Min activity points: 20
   - Valid for: 30 days

4. **Fit Partner Deal Card**
   - Reward: Partner offer
   - Probability: 25%
   - Min activity points: 5
   - Valid for: 20 days

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Failed to create scratch card: [error details]",
  "error": "Bad Request"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Scratch card with ID [id] not found",
  "error": "Not Found"
}
```

## Usage Examples

### Create a new scratch card with image
```bash
curl -X POST http://localhost:3000/api/scratch-card \
  -F "name=New Bonus Card" \
  -F "description=A new bonus card" \
  -F "reward_type=coins" \
  -F "reward_value=50" \
  -F "min_activity_points=5" \
  -F "probability=80" \
  -F "is_network_offer=false" \
  -F "valid_days=15" \
  -F "status=active" \
  -F "image=@/path/to/image.png"
```

### Create a new scratch card without image
```bash
curl -X POST http://localhost:3000/api/scratch-card \
  -F "name=New Bonus Card" \
  -F "description=A new bonus card" \
  -F "reward_type=coins" \
  -F "reward_value=50" \
  -F "min_activity_points=5" \
  -F "probability=80" \
  -F "is_network_offer=false" \
  -F "valid_days=15" \
  -F "status=active"
```

### Get all scratch cards with pagination
```bash
curl "http://localhost:3000/api/scratch-card?page=1&limit=5&status=active"
```

### Get network offers
```bash
curl "http://localhost:3000/api/scratch-card/network-offers"
```

## Database Seeding

To populate the database with sample data, run:

```bash
node scripts/seed-scratch-cards.js
```

Make sure to update the MongoDB connection string in the script before running.
