/** Passwords come only from environment variables; see .env.example. */
export const applications = {
  app: {
    url: process.env['APP_URL'] ?? 'http://localhost:3000',
    login: {
      username: process.env['APP_LOGIN_USERNAME'] ?? '',
      password: process.env['APP_LOGIN_PASSWORD'] ?? '',
    },
  },
  /** Captured outgoing email; no sign-in. */
  mailpit: {
    url: process.env['MAILPIT_URL'] ?? 'http://localhost:8025',
  },
};
