// SmartQ Centralized API Client

const BASE_URL = ''; // Relative path leverages Vite proxy /api -> http://localhost:5000

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('smartq_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  try {
    const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
    const res = await fetch(url, config);

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (!res.ok) {
      if (isJson) {
        const errorData = await res.json();
        return {
          success: false,
          status: res.status,
          message: errorData.message || `HTTP Error ${res.status}`
        };
      }
      return {
        success: false,
        status: res.status,
        message: `API endpoint returned status ${res.status}`
      };
    }

    if (isJson) {
      const data = await res.json();
      return { success: true, status: res.status, ...data };
    }

    return { success: true, status: res.status, message: 'Response received' };
  } catch (err) {
    return {
      success: false,
      isNetworkError: true,
      message: err.message || 'Network error / API server unavailable'
    };
  }
}

export default {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' })
};
