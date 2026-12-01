// Rules shared with the backend's auth routes. Plain module, so the proxy,
// route handlers and client forms all read the same values.

/** Matches @MinLength on the backend's setup-password and change-password DTOs. */
export const MIN_PASSWORD_LENGTH = 8

/** Shown when the backend's rate limiter answers 429 (5 tries a minute on password routes). */
export const TOO_MANY_ATTEMPTS = 'Too many attempts, try again in a minute.'
