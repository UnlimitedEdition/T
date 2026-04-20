import { useEffect, useState } from "react";

/**
 * Debounces a value — useful to avoid thrashing expensive queries
 * (e.g. price recalculation) while the user is still typing.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
