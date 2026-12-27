import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    release: import.meta.env.VITE_RELEASE,
    environment: import.meta.env.MODE,
    // The game is also played offline: errors met then are sent later.
    transport: Sentry.makeBrowserOfflineTransport(Sentry.makeFetchTransport),
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, urlQueryParams: false, httpBodies: [] },
  })
}
