import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { fetchProduct } from '../../utils/api'
import type { Product } from '../../types'
import './ProductDetails.css'

export function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setError('Product ID is required')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    fetchProduct(id)
      .then(data => {
        setProduct(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Failed to fetch product')
        setLoading(false)
      })
  }, [id])

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  if (loading) {
    return (
      <article className="product-details-container" aria-labelledby="product-heading">
        <div className="state-message" role="status" aria-live="polite">
          <p>Loading product details...</p>
        </div>
      </article>
    )
  }

  if (error) {
    return (
      <article className="product-details-container" aria-labelledby="product-heading">
        <div className="state-message error" role="alert">
          <p>Error: {error}</p>
          <div className="action-buttons">
            <button
              onClick={() => {
                setError(null)
                if (id) {
                  fetchProduct(id)
                    .then(data => {
                      setProduct(data)
                      setLoading(false)
                    })
                    .catch(err => {
                      setError(err instanceof Error ? err.message : 'Failed to fetch product')
                      setLoading(false)
                    })
                }
              }}
              className="retry-button"
            >
              Try again
            </button>
            <Link to="/" className="back-link">
              Back to products
            </Link>
          </div>
        </div>
      </article>
    )
  }

  if (!product) {
    return (
      <article className="product-details-container" aria-labelledby="product-heading">
        <div className="state-message" role="status">
          <p>Product not found</p>
          <Link to="/" className="back-link">
            Back to products
          </Link>
        </div>
      </article>
    )
  }

  return (
    <article 
      className="product-details-container"
      aria-labelledby="product-heading"
    >
      <header className="product-details-header">
        <h1 id="product-heading">{product.name}</h1>
        <Link 
          to="/" 
          className="back-link"
          aria-label="Back to products list"
        >
          ← Back to products
        </Link>
      </header>

      <div className="product-details-content">
        <div className="product-details-main">
          <div className="product-info-section">
            <div className="product-meta">
              <span className="product-category">{product.category}</span>
              <span
                className={`stock-badge ${product.inStock ? 'in-stock' : 'out-of-stock'}`}
                aria-label={product.inStock ? 'In stock' : 'Out of stock'}
              >
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="product-price-large">
              {formatPrice(product.price)}
            </div>

            {product.description && (
              <div className="product-description">
                <h2>Description</h2>
                <p>{product.description}</p>
              </div>
            )}

            <div className="product-details-list">
              <dl>
                <dt>Product ID:</dt>
                <dd>{product.id}</dd>
                <dt>Category:</dt>
                <dd>{product.category}</dd>
                <dt>Price:</dt>
                <dd>{formatPrice(product.price)}</dd>
                <dt>Availability:</dt>
                <dd>{product.inStock ? 'In Stock' : 'Out of Stock'}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
