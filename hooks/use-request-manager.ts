import { useRef, useCallback } from 'react';

/**
 * Custom hook to prevent duplicate simultaneous requests
 * Tracks ongoing requests and prevents duplicate calls
 */
export function useRequestManager() {
  const ongoingRequests = useRef<Map<string, Promise<any>>>(new Map());
  const loadingStates = useRef<Map<string, boolean>>(new Map());

  const executeRequest = useCallback(
    async <T>(
      key: string,
      requestFn: () => Promise<T>,
      options?: { preventDuplicate?: boolean }
    ): Promise<T> => {
      const preventDuplicate = options?.preventDuplicate ?? true;

      // If duplicate prevention is enabled and request is already ongoing
      if (preventDuplicate && ongoingRequests.current.has(key)) {
        return ongoingRequests.current.get(key) as Promise<T>;
      }

      // Mark as loading
      loadingStates.current.set(key, true);

      // Create and store the promise
      const promise = requestFn()
        .finally(() => {
          ongoingRequests.current.delete(key);
          loadingStates.current.delete(key);
        });

      if (preventDuplicate) {
        ongoingRequests.current.set(key, promise);
      }

      return promise;
    },
    []
  );

  const isRequestLoading = useCallback((key: string): boolean => {
    return loadingStates.current.get(key) ?? false;
  }, []);

  const cancelRequest = useCallback((key: string) => {
    ongoingRequests.current.delete(key);
    loadingStates.current.delete(key);
  }, []);

  return {
    executeRequest,
    isRequestLoading,
    cancelRequest,
  };
}

