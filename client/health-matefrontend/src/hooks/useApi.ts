import useSWR from 'swr';
import { useState } from 'react';
import { fetcher, mutator } from '@/lib/api';

// Custom fetch hook with SWR
export function useFetch<T = any>(endpoint: string) {
  const { data, error, isLoading, mutate } = useSWR<T>(
    endpoint,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      shouldRetryOnError: false,
    }
  );

  return {
    data,
    error: error?.info,
    isLoading,
    mutate,
  };
}

// Custom mutation hook for POST/PUT/DELETE requests
export function useMutation<T = any, P = any>() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const mutate = async (endpoint: string, payload: P, method: string = 'POST'): Promise<T> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await mutator<T, P>(endpoint, payload, method);
      return result;
    } catch (err: any) {
      setError(err.info);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Alias for POST requests
  const post = async (endpoint: string, payload: P): Promise<T> => {
    return mutate(endpoint, payload, 'POST');
  };

  // Alias for PUT requests
  const put = async (endpoint: string, payload: P): Promise<T> => {
    return mutate(endpoint, payload, 'PUT');
  };

  // Alias for DELETE requests
  const del = async (endpoint: string): Promise<T> => {
    return mutate(endpoint, {} as P, 'DELETE');
  };

  return {
    mutate,
    post,
    put,
    delete: del,
    isLoading,
    error,
  };
}

// Special hook for file uploads with FormData
export function useFileUpload() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  const upload = async (endpoint: string, formData: FormData): Promise<any> => {
    setIsLoading(true);
    setError(null);
    setProgress(0);

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const url = `${API_BASE_URL}${endpoint}`;
      const token = localStorage.getItem('healthmate_token');

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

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

      setProgress(100);
      return data.data;
    } catch (err: any) {
      setError(err.info);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    upload,
    isLoading,
    error,
    progress,
  };
}

const apiHooks = {
  useFetch,
  useMutation,
  useFileUpload,
};

export default apiHooks;