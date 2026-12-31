/** Passwords come only from environment variables; see .env.example. */
export const applications = {
  app: {
    url: process.env['APP_URL'] ?? 'http://localhost:3000',
    login: {
      username: process.env['APP_LOGIN_USERNAME'] ?? '',
      password: process.env['APP_LOGIN_PASSWORD'] ?? '',
    },
    /** Users of the synthetic seed data. They all have the password above. */
    users: {
      adminA: 'admin.a@staff.example.test',
      agentA: 'agent.a.private@staff.example.test',
      adminB: 'admin.b@staff.example.test',
    },
  },
  /** Captured outgoing email; no sign-in. */
  mailpit: {
    url: process.env['MAILPIT_URL'] ?? 'http://localhost:8025',
  },
};
