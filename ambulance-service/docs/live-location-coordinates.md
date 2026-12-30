# Live Location Coordinates Format Fix

## Overview
This document explains the fixes made to ensure longitude and latitude coordinates are saved in the correct format for MongoDB GeoJSON storage.

## Problem
The previous implementation had several issues with coordinate handling:
1. **Incorrect coordinate order**: MongoDB GeoJSON requires `[longitude, latitude]` but the code was sometimes using `[latitude, longitude]`
2. **Missing validation**: No validation for coordinate ranges (-180 to 180 for longitude, -90 to 90 for latitude)
3. **Inconsistent formatting**: Different methods handled coordinates differently

## Solution
The following improvements have been implemented:

### 1. Coordinate Validation Helper Method
```typescript
private validateAndFormatCoordinates(longitude: number, latitude: number) {
    // Validates coordinate ranges
    // Returns properly formatted GeoJSON Point object
    // Ensures [longitude, latitude] order for MongoDB
}
```

### 2. Updated DTOs
- Added proper validation decorators (`@Min`, `@Max`) for coordinate ranges
- Clarified that coordinates should be in `[longitude, latitude]` order
- Added descriptive examples and error messages

### 3. Consistent Coordinate Handling
- All methods now use the same validation and formatting logic
- Coordinates are always stored as `[longitude, latitude]` in MongoDB
- Partial coordinate updates are handled properly

## Usage Examples

### Adding a New Location
```typescript
// Correct format - coordinates in [longitude, latitude] order
const locationData = {
    location: {
        type: 'Point',
        coordinates: [77.1025, 28.7041] // [longitude, latitude]
    },
    // ... other fields
};
```

### Updating Location Coordinates
```typescript
// Update with individual coordinates
const updateData = {
    latitude: 28.7041,
    longitude: 77.1025
};

// The service will automatically format this as:
// location: { type: 'Point', coordinates: [77.1025, 28.7041] }
```

### Direct Location Update
```typescript
// Update with complete location object
const updateData = {
    location: {
        type: 'Point',
        coordinates: [77.1025, 28.7041] // [longitude, latitude]
    }
};
```

## Coordinate Validation Rules

### Longitude
- **Range**: -180 to 180 degrees
- **Type**: Number
- **Example**: 77.1025 (Delhi, India)

### Latitude
- **Range**: -90 to 90 degrees
- **Type**: Number
- **Example**: 28.7041 (Delhi, India)

## MongoDB GeoJSON Format
The service now correctly stores coordinates in MongoDB's expected GeoJSON format:
```json
{
    "location": {
        "type": "Point",
        "coordinates": [longitude, latitude]
    }
}
```

## Error Handling
The service now provides clear error messages for:
- Invalid coordinate types
- Out-of-range coordinates
- Malformed location objects
- Missing required fields

## Testing
To test the coordinate format:
1. Send a request with valid coordinates
2. Check the MongoDB document to verify `[longitude, latitude]` order
3. Verify that geospatial queries work correctly
4. Test with edge cases (boundary values, negative coordinates)

## Migration Notes
- Existing data with incorrect coordinate order may need to be migrated
- The service will now reject invalid coordinate formats
- All new locations will use the correct format
- Geospatial queries will work properly with the corrected format
