import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppErrorBoundary from './components/AppErrorBoundary.jsx'
import * as Sentry from '@sentry/react'

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Sentry.ErrorBoundary
      fallback={
        <main className="min-h-screen grid place-items-center p-6">
          <section role="alert" className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h1 className="text-3xl">Something went wrong</h1>
            <a className="inline-block mt-5 rounded-lg bg-maroon px-5 py-2.5 text-sm text-ivory" href="/">Return home</a>
          </section>
        </main>
      }
    >
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </Sentry.ErrorBoundary>
  </StrictMode>,
)
