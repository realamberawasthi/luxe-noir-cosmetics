import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Import all legacy styling in order of cascade
import './css/index.css'
import './css/animations.css'
import './css/navbar.css'
import './css/hero.css'
import './css/editorial.css'
import './css/campaign.css'
import './css/sale.css'
import './css/products.css'
import './css/reviews.css'
import './css/admin.css'
import './css/footer.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
