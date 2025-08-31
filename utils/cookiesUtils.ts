// Cookie utility functions for managing browser cookies in Next.js applications
// Provides a simple interface for setting, getting, and removing cookies with proper encoding
'use client';

interface CookieOptions {
  expires?: number; // days
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
}

export const cookieUtils = {
  /**
   * Creates a new cookie with the specified name and value
   * Automatically encodes special characters for safe storage
   * @param name - Unique identifier for the cookie
   * @param value - Data to store in the cookie
   * @param options - Additional configuration options
   */
  set: (name: string, value: string, options: CookieOptions = {}): void => {
    if (typeof document === 'undefined') return; // Server-side safety

    const {
      expires = 30, // Default 30 days
      path = '/',
      domain,
      secure = false,
      sameSite = 'lax'
    } = options;

    let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

    if (expires) {
      const expirationDate = new Date();
      expirationDate.setTime(expirationDate.getTime() + (expires * 24 * 60 * 60 * 1000));
      cookieString += `; expires=${expirationDate.toUTCString()}`;
    }

    if (path) cookieString += `; path=${path}`;
    if (domain) cookieString += `; domain=${domain}`;
    if (secure) cookieString += `; secure`;
    cookieString += `; samesite=${sameSite}`;

    document.cookie = cookieString;
  },

  /**
   * Retrieves the value of a specific cookie
   * Returns null if the cookie doesn't exist or has expired
   * @param name - Name of the cookie to retrieve
   * @returns Cookie value or null if not found
   */
  get: (name: string): string | null => {
    if (typeof document === 'undefined') return null; // Server-side safety

    const nameEQ = encodeURIComponent(name) + '=';
    const cookies = document.cookie.split(';');

    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    return null;
  },

  /**
   * Removes a cookie by setting its expiration date to the past
   * This effectively deletes the cookie from the browser
   * @param name - Name of the cookie to remove
   * @param path - Path where the cookie was originally set (default: '/')
   */
  remove: (name: string, path: string = '/'): void => {
    if (typeof document === 'undefined') return; // Server-side safety
    
    document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}`;
  },

  /**
   * Checks whether a specific cookie exists in the browser
   * Useful for conditional logic based on cookie presence
   * @param name - Name of the cookie to check for
   * @returns True if the cookie exists, false otherwise
   */
  exists: (name: string): boolean => {
    return cookieUtils.get(name) !== null;
  }
};
