import { Routes, Route, Link } from 'react-router-dom'
import { useTheme } from './contexts/ThemeContext'
import { ProductList } from './features/products/ProductList'
import { ProductDetails } from './features/products/ProductDetails'
import './App.css'

export default function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="app-container">
      <header>
        <nav>
          <Link to="/" aria-label="Home">Listings Manager</Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetails />} />
        </Routes>
      </main>
    </div>
  )
}
