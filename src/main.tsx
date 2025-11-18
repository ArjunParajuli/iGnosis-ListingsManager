import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App'
import './reset.css'

async function boot() {
if (import.meta.env.DEV || import.meta.env.PROD) {
  const { worker } = await import('./mocks/browser')
  await worker.start({
    serviceWorker: { url: '/mockServiceWorker.js' },
    onUnhandledRequest: 'warn',
  })

  console.info('[MSW] worker started');
  console.info('[Starter] Open DevTools → Console and run:',
    "await (await fetch('/products?page=1&limit=8')).json()");
}

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </React.StrictMode>
  )
}
boot()
