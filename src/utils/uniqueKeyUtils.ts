// utils/uniqueKey.js

/**
 * Generates a short unique key using crypto.randomUUID().
 * Browser-safe (modern browsers only).
 */
export function generateUUIDKey(length = 8) {
    return crypto.randomUUID().replace(/-/g, '').slice(0, length);
  }
  
  /**
   * Generates a short key using timestamp and random base36 values.
   * Safe for most app-level uniqueness needs.
   */
  export function generateTimestampKey(length = 10) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, length);
    return (timestamp + random).substr(0, length);
  }
  
  /**
   * Generates a short random key using Math.random().
   * Least unique – good for non-critical use cases (e.g. temp IDs).
   */
  export function generateRandomKey(length = 8) {
    return Math.random().toString(36).substr(2, length);
  }
  