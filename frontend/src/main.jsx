import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { I18n } from './i18n.jsx'
import { Store } from './store.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter><I18n><Store><App /></Store></I18n></BrowserRouter>
)