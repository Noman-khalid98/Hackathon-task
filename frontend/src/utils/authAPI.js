// Authentication API utility functions

const API_BASE_URL = 'http://localhost:8000';

// Generic authenticated API call function
const authenticatedApiCall = async (endpoint, options = {}, token) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Add Authorization header if token is provided
  if (token) {
    defaultOptions.headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    console.log('Making API call to:', url);
    const response = await fetch(url, config);
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      console.error('API response not ok:', response.status, response.statusText);
      return {
        success: false,
        data: { message: `Server error: ${response.status} ${response.statusText}` },
        status: response.status,
        statusText: response.statusText
      };
    }

    const data = await response.json();
    console.log('API Response:', { url, status: response.status, data }); // Debug log

    // Check if token is expired (401 Unauthorized)
    if (response.status === 401) {
      console.log('Token expired or invalid, clearing storage');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Dispatch a custom event to notify the app
      window.dispatchEvent(new CustomEvent('tokenExpired'));
    }

    return {
      success: response.ok,
      data,
      status: response.status,
      statusText: response.statusText
    };
  } catch (error) {
    console.error('API call error:', error);
    return {
      success: false,
      data: { message: 'Network error. Please check your connection and make sure the backend server is running.' },
      error
    };
  }
};

// Authentication API calls
export const authAPI = {
  // Signup user
  signup: async (userData) => {
    return authenticatedApiCall('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  // Login user
  login: async (credentials) => {
    return authenticatedApiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },

  // Get user profile
  getProfile: async (token) => {
    return authenticatedApiCall('/auth/profile', {
      method: 'GET'
    }, token);
  },

  // Logout user
  logout: async (token) => {
    return authenticatedApiCall('/auth/logout', {
      method: 'POST'
    }, token);
  }
};

// Posts API calls
export const postsAPI = {
  // Get all posts
  getPosts: async (params = {}, token) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/posts?${queryString}` : '/posts';
    return authenticatedApiCall(endpoint, {
      method: 'GET'
    }, token);
  },

  // Get single post
  getPost: async (postId, token) => {
    return authenticatedApiCall(`/posts/${postId}`, {
      method: 'GET'
    }, token);
  },

  // Create new post
  createPost: async (postData, token) => {
    return authenticatedApiCall('/posts', {
      method: 'POST',
      body: JSON.stringify(postData)
    }, token);
  },

  // Update post
  updatePost: async (postId, postData, token) => {
    return authenticatedApiCall(`/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(postData)
    }, token);
  },

  // Delete post
  deletePost: async (postId, token) => {
    return authenticatedApiCall(`/posts/${postId}`, {
      method: 'DELETE'
    }, token);
  },

  // Like/Unlike post
  toggleLike: async (postId, token) => {
    return authenticatedApiCall(`/posts/${postId}/like`, {
      method: 'POST'
    }, token);
  },

  // Add comment
  addComment: async (postId, commentData, token) => {
    return authenticatedApiCall(`/posts/${postId}/comment`, {
      method: 'POST',
      body: JSON.stringify(commentData)
    }, token);
  },

  // Delete comment
  deleteComment: async (postId, commentId, token) => {
    return authenticatedApiCall(`/posts/${postId}/comment/${commentId}`, {
      method: 'DELETE'
    }, token);
  },

  // Generate AI draft
  generateAIDraft: async (draftData) => {
    return authenticatedApiCall('/posts/ai-draft', {
      method: 'POST',
      body: JSON.stringify(draftData)
    }, null); // No token required for AI draft generation
  }
};

// Utility function to handle API responses
export const handleAPIResponse = (response, setErrors) => {
  if (!response.success) {
    if (response.data.message) {
      setErrors({ general: response.data.message });
    } else if (response.data.errors) {
      const backendErrors = {};
      response.data.errors.forEach(error => {
        backendErrors[error.field] = error.message;
      });
      setErrors(backendErrors);
    } else {
      setErrors({ general: 'An error occurred. Please try again.' });
    }
    return false;
  }
  return true;
};

// Function to check if token is expired
export const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};

// Function to get token payload
export const getTokenPayload = (token) => {
  if (!token) return null;
  
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (error) {
    console.error('Error parsing token payload:', error);
    return null;
  }
};

// Function to extract token from various response formats
export const extractToken = (responseData) => {
  if (!responseData) return null;
  
  // Try different possible token field names
  const possibleTokenFields = [
    'token',
    'accessToken', 
    'access_token',
    'jwt',
    'jwtToken',
    'authToken',
    'bearerToken'
  ];
  
  for (const field of possibleTokenFields) {
    if (responseData[field]) {
      console.log(`Token found in field: ${field}`, responseData[field]);
      return responseData[field];
    }
  }
  
  // Check if token is nested in data object (new backend format)
  if (responseData.data && responseData.data.token) {
    console.log('Token found in data object:', responseData.data.token);
    return responseData.data.token;
  }
  
  // Check if token is nested in user object
  if (responseData.user && responseData.user.token) {
    console.log('Token found in user object:', responseData.user.token);
    return responseData.user.token;
  }
  
  console.warn('No token found in response:', responseData);
  return null;
};

// Function to extract user data from various response formats
export const extractUserData = (responseData) => {
  if (!responseData) return null;
  
  // If user data is nested in data object (new backend format)
  if (responseData.data && responseData.data.user) {
    return responseData.data.user;
  }
  
  // If user data is nested in user object
  if (responseData.user) {
    return responseData.user;
  }
  
  // If user data is at root level
  return responseData;
};

// Function to refresh token if it's close to expiration
export const refreshTokenIfNeeded = async (token) => {
  if (!token) return null;
  
  try {
    const payload = getTokenPayload(token);
    if (!payload) return null;
    
    // Refresh if token expires in less than 1 hour (3600 seconds)
    const timeUntilExpiry = payload.exp - (Date.now() / 1000);
    if (timeUntilExpiry < 3600) {
      console.log('Token is close to expiration, refreshing...');
      // For now, we'll just return the current token
      // In a real app, you might want to call a refresh endpoint
      return token;
    }
    
    return token;
  } catch (error) {
    console.error('Error checking token refresh:', error);
    return null;
  }
};

export default authenticatedApiCall;
