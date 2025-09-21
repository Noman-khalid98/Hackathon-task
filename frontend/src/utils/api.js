// API utility functions for making HTTP requests

const API_BASE_URL = 'http://localhost:8000';

// Generic API call function
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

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
      data: { message: 'Network error. Please check your connection.' },
      error
    };
  }
};

// Authentication API calls
export const authAPI = {
  // Signup user
  signup: async (userData) => {
    return apiCall('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  // Login user
  login: async (credentials) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },

  // Logout user (if you have a logout endpoint)
  logout: async (token) => {
    return apiCall('/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  },

  // Get user profile
  getProfile: async (token) => {
    return apiCall('/auth/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }
};

// Posts API calls
export const postsAPI = {
  // Get all posts
  getPosts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/posts?${queryString}` : '/posts';
    return apiCall(endpoint, {
      method: 'GET'
    });
  },

  // Get single post
  getPost: async (postId) => {
    return apiCall(`/posts/${postId}`, {
      method: 'GET'
    });
  },

  // Create new post
  createPost: async (postData, token) => {
    return apiCall('/posts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(postData)
    });
  },

  // Update post
  updatePost: async (postId, postData, token) => {
    return apiCall(`/posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(postData)
    });
  },

  // Delete post
  deletePost: async (postId, token) => {
    return apiCall(`/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  },

  // Like/Unlike post
  toggleLike: async (postId, token) => {
    return apiCall(`/posts/${postId}/like`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  },

  // Add comment
  addComment: async (postId, commentData, token) => {
    return apiCall(`/posts/${postId}/comment`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(commentData)
    });
  },

  // Share post
  sharePost: async (postId, token) => {
    return apiCall(`/posts/${postId}/share`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  },

  // Search posts
  searchPosts: async (searchParams) => {
    const queryString = new URLSearchParams(searchParams).toString();
    return apiCall(`/posts/search?${queryString}`, {
      method: 'GET'
    });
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

export default apiCall;
