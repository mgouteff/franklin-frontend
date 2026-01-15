// Backend API configuration
// Contains NO business logic - only URLs and constants

export const API_CONFIG = {
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000',
  
  ENDPOINTS: {
    QUERY: '/query_plus',
  },
  
  TIMEOUT: 60000,
};
