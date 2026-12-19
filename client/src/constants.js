// Must match the allowed values on the server (server/src/constants.js).
export const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment', icon: '🏢' },
  { value: 'house', label: 'House', icon: '🏠' },
  { value: 'villa', label: 'Villa', icon: '🏡' },
  { value: 'studio', label: 'Studio', icon: '🛋️' },
  { value: 'pg', label: 'PG / Hostel', icon: '🛏️' },
  { value: 'plot', label: 'Plot / Land', icon: '🌿' },
];

export const AMENITIES = [
  { value: 'parking', label: 'Parking', icon: '🚗' },
  { value: 'gym', label: 'Gym', icon: '💪' },
  { value: 'pool', label: 'Pool', icon: '🏊' },
  { value: 'balcony', label: 'Balcony', icon: '🌸' },
  { value: 'pet_friendly', label: 'Pet friendly', icon: '🐶' },
  { value: 'security', label: '24x7 security', icon: '🔒' },
  { value: 'lift', label: 'Lift', icon: '⬆️' },
  { value: 'power_backup', label: 'Power backup', icon: '🔋' },
  { value: 'wifi', label: 'Wi-Fi', icon: '📶' },
];

export const THEMES = [
  { value: 'rose', label: 'Rose', color: '#d6336c' },
  { value: 'lavender', label: 'Lavender', color: '#7048e8' },
  { value: 'peach', label: 'Peach', color: '#d9480f' },
];

export const typeInfo = (value) => PROPERTY_TYPES.find((t) => t.value === value) || PROPERTY_TYPES[0];
