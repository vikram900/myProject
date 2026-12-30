# Membership Subscriptions API

This module provides comprehensive management of membership subscriptions for different user categories.

## Overview

The Membership Subscriptions API allows you to:
- Create and manage user subscriptions to membership plans
- Track subscription status (pending, active, expired, cancelled, refunded)
- Handle different subscription categories (AMB_AGENCY, AMB_DRIVER, BIKE_RIDER)
- Manage subscription lifecycle with automatic date validation
- Generate subscription statistics and reports

## Database Schema

### MembershipSubscriptions Collection

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string/uuid | ✅ | Unique subscription id (auto-generated) |
| userId | string | ✅ | Owner of the subscription |
| planId | string | ✅ | Which plan was purchased |
| categoryCode | enum | ✅ | AMB_AGENCY \| AMB_DRIVER \| BIKE_RIDER |
| status | enum | ✅ | pending \| active \| expired \| cancelled \| refunded |
| fromDate | date(ISO) | ✅ | Start date |
| tillDate | date(ISO) | ✅ | End date |
| pricePaid | integer | ✅ | Snapshot price at purchase |
| currency | string | ✅ | ISO currency code (default: INR) |
| planName | string | ✅ | Snapshot plan name at purchase |
| paymentId | string | ✅ | Payment transaction id |
| createdAt | datetime | ✅ | Record created (auto-generated) |
| updatedAt | datetime | ✅ | Last updated (auto-generated) |

## API Endpoints

### Authentication
All endpoints require JWT authentication via `x-access-token` header.

### 1. Create Subscription
```
POST /membership-subscriptions/create
```
Creates a new membership subscription with validation for:
- Date range validation (fromDate < tillDate)
- Active subscription conflicts (one active per category per user)

**Request Body:**
```json
{
  "userId": "user123",
  "planId": "plan456",
  "categoryCode": "AMB_AGENCY",
  "status": "pending",
  "fromDate": "2024-01-01T00:00:00.000Z",
  "tillDate": "2024-12-31T23:59:59.999Z",
  "pricePaid": 9999,
  "currency": "INR",
  "planName": "Premium Agency Plan",
  "paymentId": "pay_123456789"
}
```

### 2. Get All Subscriptions (Paginated)
```
GET /membership-subscriptions/list
```
Retrieves paginated list with filtering options.

**Query Parameters:**
- `pageNumber` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 10)
- `search` (optional): Search in planName or paymentId
- `userId` (optional): Filter by user ID
- `planId` (optional): Filter by plan ID
- `categoryCode` (optional): Filter by category
- `status` (optional): Filter by status
- `fromDate` (optional): Filter by start date range
- `toDate` (optional): Filter by end date range

### 3. Get Subscription by ID
```
GET /membership-subscriptions/:id
```
Retrieves a specific subscription by its ID.

### 4. Get User Subscriptions
```
GET /membership-subscriptions/user/:userId
```
Retrieves all subscriptions for a specific user.

### 5. Get Active User Subscriptions
```
GET /membership-subscriptions/user/:userId/active
```
Retrieves only active subscriptions for a specific user.

### 6. Get Subscriptions by Category
```
GET /membership-subscriptions/category/:categoryCode
```
Retrieves all subscriptions for a specific category.

### 7. Get Expired Subscriptions
```
GET /membership-subscriptions/expired
```
Retrieves all expired active subscriptions.

### 8. Get Subscription Statistics
```
GET /membership-subscriptions/stats
```
Retrieves aggregated statistics including:
- Count and revenue by status
- Count and revenue by category

### 9. Update Subscription
```
PUT /membership-subscriptions/:id
```
Updates an existing subscription with validation.

### 10. Update Subscription Status
```
PUT /membership-subscriptions/:id/status?status=active
```
Updates only the status of a subscription.

### 11. Delete Subscription
```
DELETE /membership-subscriptions/:id
```
Deletes a subscription (use with caution).

## Business Rules

### Subscription Validation
1. **Date Validation**: fromDate must be before tillDate
2. **Active Subscription Limit**: Only one active subscription per category per user
3. **Status Transitions**: Proper status flow management
4. **Payment Reference**: Unique payment ID tracking

### Category Codes
- `AMB_AGENCY`: Ambulance agency subscriptions
- `AMB_DRIVER`: Ambulance driver subscriptions  
- `BIKE_RIDER`: Bike rider subscriptions

### Status Flow
- `pending` → `active` (after payment confirmation)
- `active` → `expired` (automatic on tillDate)
- `active` → `cancelled` (manual cancellation)
- `active` → `refunded` (after refund processing)

## Error Handling

The API returns consistent error responses:
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

Common error scenarios:
- Invalid date ranges
- Duplicate active subscriptions
- Subscription not found
- Validation failures

## Usage Examples

### Creating a New Subscription
```typescript
const subscription = await membershipSubscriptionsService.createMembershipSubscription({
  userId: "user123",
  planId: "plan456",
  categoryCode: "AMB_AGENCY",
  fromDate: "2024-01-01T00:00:00.000Z",
  tillDate: "2024-12-31T23:59:59.999Z",
  pricePaid: 9999,
  planName: "Premium Agency Plan",
  paymentId: "pay_123456789"
});
```

### Getting User's Active Subscriptions
```typescript
const activeSubscriptions = await membershipSubscriptionsService
  .getActiveSubscriptionsByUserId("user123");
```

## Performance Considerations

- Database indexes on frequently queried fields
- Pagination for large result sets
- Lean queries for read operations
- Aggregation pipelines for statistics

## Security

- JWT authentication required for all endpoints
- Input validation and sanitization
- Business rule enforcement
- Audit trail with timestamps
