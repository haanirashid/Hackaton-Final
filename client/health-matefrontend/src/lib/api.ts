const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
  token?: string;
}

// Get token from localStorage
const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('healthmate_token');
  }
  return null;
};

export async function mutator<T = any, P = any>(
  endpoint: string,
  payload: P,
  method: string = 'POST'
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();
  
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (token) {
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    };
  }

  if (payload && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(payload);
  }

  try {
    const response = await fetch(url, options);
    const data: ApiResponse<T> = await response.json();

    console.log('🔍 MUTATOR RAW RESPONSE:', { // Debug log
      endpoint,
      status: response.status,
      data: data
    });

    if (!response.ok) {
      throw {
        info: data,
        status: response.status
      };
    }

    if (!data.success) {
      throw {
        info: data,
        status: response.status
      };
    }

    // FIX: For auth endpoints, return the full response structure
    if (endpoint.includes('/auth/')) {
      console.log('🔄 Handling auth endpoint, returning full response');
      // Return the structure that AuthForm expects: { token, user }
      return {
        token: data.token,
        user: data.data
      } as T;
    }

    // For non-auth endpoints, return just the data
    return data.data as T;
  } catch (error: any) {
    console.error('API Error:', error);
    
    if (error.info) {
      throw error;
    }

    throw {
      info: {
        message: 'Network error. Please check your connection and try again.',
        success: false
      },
      status: 500
    };
  }
}

export async function fetcher<T = any>(endpoint: string): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    headers,
  });

  const data: ApiResponse<T> = await response.json();

  if (!response.ok) {
    throw {
      info: data,
      status: response.status
    };
  }

  if (!data.success) {
    throw {
      info: data,
      status: response.status
    };
  }

  return data.data as T;
}