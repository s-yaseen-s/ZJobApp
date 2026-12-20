import { useEffect, useState } from 'react'

/**
 * Returns the latest value after it has remained unchanged for the given delay.
 *
 * @template T
 * @param {T} value Value to debounce.
 * @param {number} delay Delay in milliseconds.
 * @returns {T} The debounced value.
 */
export default function useDebouncedValue(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debouncedValue
}
