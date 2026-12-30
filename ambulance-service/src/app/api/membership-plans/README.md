# Membership Plans API

This module provides CRUD operations for membership plans management.

## Table Structure

| Column Name | Type | Description |
|-------------|------|-------------|
| id | string/uuid | Unique ID for the category |
| code | string | Machine-friendly code (e.g., AMB_AGENCY, AMB_DRIVER) |
| name | string | Human-readable category name |
| description | string | Short description of the category |
| iconUrl | string | Optional – icon for UI (ambulance, steering wheel, bike) |
| isActive | boolean | Whether this category is enabled |
| createdAt | datetime | Creation timestamp |
| updatedAt | datetime | Last update timestamp |

## API Endpoints

### Authentication
All endpoints require JWT authentication via the `x-access-token` header.

### 1. Create Membership Plan
- **POST** `/membership-plans/create`
- **Body**: `CreateMembershipPlansDto`
- **Description**: Create a new membership plan

### 2. Get All Membership Plans (Paginated)
- **GET** `/membership-plans/list`
- **Query Parameters**:
  - `pageNumber` (optional): Page number (default: 1)
  - `pageSize` (optional): Page size (default: 10)
  - `search` (optional): Search term for name, code, or description
  - `isActive` (optional): Filter by active status
- **Description**: Get paginated list of membership plans

### 3. Get Active Membership Plans
- **GET** `/membership-plans/active`
- **Description**: Get all active membership plans

### 4. Get Membership Plan by ID
- **GET** `/membership-plans/:id`
- **Description**: Get a specific membership plan by ID

### 5. Update Membership Plan
- **PUT** `/membership-plans/:id`
- **Body**: `UpdateMembershipPlansDto`
- **Description**: Update an existing membership plan

### 6. Toggle Membership Plan Status
- **PUT** `/membership-plans/:id/toggle-status`
- **Description**: Toggle the active status of a membership plan

### 7. Delete Membership Plan
- **DELETE** `/membership-plans/:id`
- **Description**: Delete a membership plan

## DTOs

### CreateMembershipPlansDto
```typescript
{
  code: string;           // Required: Machine-friendly code
  name: string;           // Required: Human-readable name
  description?: string;   // Optional: Description
  iconUrl?: string;       // Optional: Icon URL
  isActive?: boolean;     // Optional: Active status (default: true)
}
```

### UpdateMembershipPlansDto
```typescript
{
  code?: string;          // Optional: Machine-friendly code
  name?: string;          // Optional: Human-readable name
  description?: string;   // Optional: Description
  iconUrl?: string;       // Optional: Icon URL
  isActive?: boolean;     // Optional: Active status
}
```

### PaginatedMembershipPlansDto
```typescript
{
  pageNumber?: number;    // Optional: Page number (default: 1)
  pageSize?: number;      // Optional: Page size (default: 10)
  search?: string;        // Optional: Search term
  isActive?: boolean;     // Optional: Filter by active status
}
```

## Response Format

All endpoints return responses in the following format:

```typescript
{
  success: boolean;
  message: string;
  data?: any;
}
```

For paginated responses:
```typescript
{
  success: boolean;
  message: string;
  data: {
    membershipPlans: MembershipPlan[];
    pagination: {
      pageNumber: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    }
  }
}
```

## Error Handling

The API includes comprehensive error handling for:
- Duplicate code validation
- Not found errors
- Invalid input validation
- Database operation errors

## Usage Examples

### Create a new membership plan
```bash
curl -X POST http://localhost:3000/membership-plans/create \
  -H "x-access-token: YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AMB_AGENCY",
    "name": "Ambulance Agency",
    "description": "Membership plan for ambulance agencies",
    "iconUrl": "ambulance-icon.png",
    "isActive": true
  }'
```

### Get paginated list
```bash
curl -X GET "http://localhost:3000/membership-plans/list?pageNumber=1&pageSize=10&search=ambulance" \
  -H "x-access-token: YOUR_JWT_TOKEN"
```

### Update a membership plan
```bash
curl -X PUT http://localhost:3000/membership-plans/MEMBERSHIP_PLAN_ID \
  -H "x-access-token: YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Ambulance Agency",
    "description": "Updated description"
  }'
```
