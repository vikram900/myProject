import * as bcrypt from 'bcryptjs';

export const hashPassword = (password: string, salt = 10): string => {
  return bcrypt.hashSync(password, salt);
};

export const comparePassword = (userPassword: string, hashPass: string): boolean => {
  if (!userPassword) {
    throw new Error('Plain password is missing');
  }
  if (!hashPass) {
    throw new Error('Hashed password is missing');
  }

  return bcrypt.compareSync(userPassword, hashPass);
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};


export const extractCoordinates = (location: string): { lat: number; lng: number } | null => {
  try {
    const coords = location.split(',').map(coord => parseFloat(coord.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      return { lat: coords[0], lng: coords[1] };
    }
    return null;
  } catch (error) {
    return null;
  }
};
