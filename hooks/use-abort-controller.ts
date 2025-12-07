import { useEffect, useRef } from 'react';

/**
 * Custom hook for managing AbortController to cancel requests
 * @returns AbortController instance that is cleaned up on unmount
 */
export function useAbortController() {
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortControllerRef.current = new AbortController();
    
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return abortControllerRef.current;
}

