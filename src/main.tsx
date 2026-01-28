import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { DependencyProvider } from './application/DependencyContext.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DependencyProvider>
      <App />
    </DependencyProvider>
  </React.StrictMode>,
)

