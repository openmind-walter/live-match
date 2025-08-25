import * as Sentry from '@sentry/nestjs';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

Sentry.setTag('service', 'live_match_service');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [
    nodeProfilingIntegration(),
    Sentry.postgresIntegration(),
    Sentry.redisIntegration(),
    Sentry.httpIntegration(),
  ],
  tracesSampleRate: 1.0,
  profileSessionSampleRate: 1.0,
  profileLifecycle: 'trace',

  sendDefaultPii: true,
});

Sentry.startSpan(
  {
    name: 'My Span',
  },
  () => {
    // The code executed here will be profiled
  },
);
