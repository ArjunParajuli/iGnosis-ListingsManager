import React, { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../../utils/api'
import type { Product } from '../../types'
import './ProductList.css'

type SortOption = 'name' | 'price' | ''
type SortOrder = 'asc' | 'desc'
type ViewMode = 'grid' | 'list'

const CATEGORY_ICONS: Record<string, string> = {
  Electronics: '⚡',
  Home: '🏠',
  Clothing: '👕',
  Books: '📚',
}

export function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams()
  
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const limit = 10

  // Derive state from URL params for single source of truth
  const page = useMemo(() => Number(searchParams.get('page')) || 1, [searchParams])
  const query = searchParams.get('query') || ''
  const category = searchParams.get('category') || ''
  const sortBy = (searchParams.get('sortBy') || '') as SortOption
  const sortOrder = (searchParams.get('sortOrder') || 'asc') as SortOrder

  // Get unique categories for filter
  const [allCategories, setAllCategories] = useState<string[]>([])
  
  useEffect(() => {
    // Fetch all products to get categories (in a real app, this would be a separate endpoint)
    fetchProducts({ limit: 1000 })
      .then(data => {
        const categories = Array.from(new Set(data.items.map(p => p.category)))
        setAllCategories(categories.sort())
      })
      .catch(() => {}) // Silently fail, not critical
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetchProducts({
      query,
      category,
      page,
      limit,
      sortBy: sortBy || undefined,
      sortOrder,
    })
      .then(data => {
        setProducts(data.items)
        setTotal(data.total)
        setLoading(false)
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Failed to fetch products')
        setLoading(false)
      })
  }, [query, category, page, sortBy, sortOrder])

  const handleSearchChange = (value: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      if (value) {
        newParams.set('query', value)
      } else {
        newParams.delete('query')
      }
      newParams.set('page', '1') // Reset to page 1 on search
      return newParams
    })
  }

  const handleCategoryChange = (value: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      if (value) {
        newParams.set('category', value)
      } else {
        newParams.delete('category')
      }
      newParams.set('page', '1') // Reset to page 1 on filter
      return newParams
    })
  }

  const handleSortChange = (newSortBy: SortOption) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      if (newSortBy === sortBy) {
        // Toggle order if same field
        newParams.set('sortOrder', sortOrder === 'asc' ? 'desc' : 'asc')
      } else {
        newParams.set('sortBy', newSortBy)
        newParams.set('sortOrder', 'asc')
      }
      return newParams
    })
  }

  const handlePageChange = (newPage: number) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      newParams.set('page', String(newPage))
      return newParams
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const totalPages = Math.ceil(total / limit)

  const insights = useMemo(() => {
    if (!products.length) {
      return null
    }
    const inStockCount = products.filter(product => product.inStock).length
    const stockPercent = Math.round((inStockCount / products.length) * 100)
    const avgPrice =
      products.reduce((sum, product) => sum + product.price, 0) / products.length
    const categories = products.reduce<Record<string, number>>((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1
      return acc
    }, {})
    const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]
    const bestValueProduct = [...products].sort((a, b) => a.price - b.price)[0]

    return {
      visibleCount: products.length,
      inStockCount,
      stockPercent,
      avgPrice,
      categoryCount: Object.keys(categories).length,
      topCategoryName: topCategory?.[0],
      topCategoryCount: topCategory?.[1],
      bestValueProduct,
    }
  }, [products])

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  const getCategoryIcon = (category: string) => {
    return CATEGORY_ICONS[category] || '📦'
  }

  // Quick filter chips
  const activeFilters = useMemo(() => {
    const filters: Array<{ key: string; label: string; value: string }> = []
    if (query) filters.push({ key: 'query', label: 'Search', value: query })
    if (category) filters.push({ key: 'category', label: 'Category', value: category })
    if (sortBy) filters.push({ key: 'sort', label: 'Sort', value: `${sortBy} (${sortOrder === 'asc' ? '↑' : '↓'})` })
    return filters
  }, [query, category, sortBy, sortOrder])

  const removeFilter = (key: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      if (key === 'query') {
        newParams.delete('query')
      } else if (key === 'category') {
        newParams.delete('category')
      } else if (key === 'sort') {
        newParams.delete('sortBy')
        newParams.delete('sortOrder')
      }
      newParams.set('page', '1')
      return newParams
    })
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      
      if (e.key === '/' && e.target === document.body) {
        e.preventDefault()
        const searchInput = document.getElementById('search-input') as HTMLInputElement
        searchInput?.focus()
      }
      if (e.key === 'g' || e.key === 'G') {
        if (e.key === 'g' && viewMode !== 'grid') {
          e.preventDefault()
          setViewMode('grid')
        } else if (e.key === 'G' && viewMode !== 'list') {
          e.preventDefault()
          setViewMode('list')
        }
      }
    }
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [viewMode])

  return (
    <section aria-labelledby="products-heading" className="product-list-container">
      <h1 id="products-heading">Products</h1>

      {/* Toolbar: Search, Filter, Sort */}
      <div className="toolbar" role="toolbar" aria-label="Product filters and sorting">
        {/* Search */}
        <div className="toolbar-item">
          <label htmlFor="search-input" className="visually-hidden">
            Search products by name
          </label>
          <div className="search-wrapper">
            <input
              id="search-input"
              type="search"
              placeholder="Search products... (Press '/' to focus)"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
              aria-label="Search products by name"
            />
            <span className="search-shortcut-hint">/</span>
          </div>
        </div>

        {/* Category Filter */}
        <div className="toolbar-item">
          <label htmlFor="category-filter" className="visually-hidden">
            Filter by category
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="category-select"
            aria-label="Filter products by category"
          >
            <option value="">All Categories</option>
            {allCategories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="toolbar-item">
          <label htmlFor="sort-select" className="visually-hidden">
            Sort products
          </label>
          <select
            id="sort-select"
            value={sortBy || ''}
            onChange={(e) => handleSortChange(e.target.value as SortOption)}
            className={`sort-select ${sortBy ? 'sort-select-active' : ''}`}
            aria-label="Sort products"
            aria-describedby={sortBy ? 'sort-status' : undefined}
          >
            <option value="">No sorting</option>
            <option value="name">Sort by Name</option>
            <option value="price">Sort by Price</option>
          </select>
          {sortBy && (
            <>
              <button
                type="button"
                onClick={() => handleSortChange(sortBy)}
                className="sort-order-button sort-order-button-active"
                aria-label={`Sort order: ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
                title={`Currently ${sortOrder === 'asc' ? 'ascending' : 'descending'}. Click to toggle.`}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
              <span id="sort-status" className="sort-status-text" aria-live="polite">
                {sortBy === 'name' ? 'Name' : 'Price'} ({sortOrder === 'asc' ? 'A-Z' : 'Z-A'})
              </span>
            </>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="toolbar-item view-mode-toggle">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`view-mode-button ${viewMode === 'grid' ? 'active' : ''}`}
            aria-label="Grid view"
            title="Grid view (Press 'g')"
          >
            ⬜⬜
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`view-mode-button ${viewMode === 'list' ? 'active' : ''}`}
            aria-label="List view"
            title="List view (Press 'G')"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilters.length > 0 && (
        <div className="filter-chips" role="group" aria-label="Active filters">
          {activeFilters.map(filter => (
            <button
              key={filter.key}
              type="button"
              onClick={() => removeFilter(filter.key)}
              className="filter-chip"
              aria-label={`Remove ${filter.label} filter: ${filter.value}`}
            >
              <span className="filter-chip-label">{filter.label}:</span>
              <span className="filter-chip-value">{filter.value}</span>
              <span className="filter-chip-close">×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="filter-chip clear-all"
            aria-label="Clear all filters"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Insights Panel */}
      {!loading && !error && insights && (
        <section className="insights-panel" aria-label="Product insights">
          <article className="insight-card" role="status">
            <p className="insight-label">Showing</p>
            <p className="insight-value">
              {insights.visibleCount}
              <span>items</span>
            </p>
            <p className="insight-subtext">of {total} total matches</p>
          </article>

          <article className="insight-card" role="status">
            <p className="insight-label">In stock readiness</p>
            <div className="insight-progress" aria-label="In stock percentage">
              <div
                className="insight-progress-bar"
                style={{ width: `${insights.stockPercent}%` }}
              />
            </div>
            <p className="insight-subtext">
              {insights.inStockCount} ready ({insights.stockPercent}%)
            </p>
          </article>

          <article className="insight-card" role="status">
            <p className="insight-label">Avg. price</p>
            <p className="insight-value">
              {formatPrice(insights.avgPrice)}
            </p>
            {insights.topCategoryName && (
              <p className="insight-subtext">
                {insights.topCategoryName} leads ({insights.topCategoryCount})
              </p>
            )}
          </article>

          {insights.bestValueProduct && (
            <article className="insight-card highlight" role="status">
              <p className="insight-label">Best value pick</p>
              <Link
                to={`/products/${insights.bestValueProduct.id}`}
                className="insight-best-link"
              >
                <span>{insights.bestValueProduct.name}</span>
                <span>{formatPrice(insights.bestValueProduct.price)}</span>
              </Link>
              <p className="insight-subtext">
                {insights.bestValueProduct.inStock ? 'In stock' : 'Back soon'}
              </p>
            </article>
          )}
        </section>
      )}

      {/* Loading State */}
      {loading && (
        <div className="products-grid skeleton-grid" role="status" aria-live="polite">
          {Array.from({ length: limit }).map((_, i) => (
            <article key={i} className="product-card skeleton-card" aria-hidden="true">
              <div className="skeleton-header">
                <div className="skeleton-line skeleton-title"></div>
                <div className="skeleton-line skeleton-badge"></div>
              </div>
              <div className="skeleton-line skeleton-category"></div>
              <div className="skeleton-line skeleton-price"></div>
            </article>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="state-message error" role="alert">
          <p>Error: {error}</p>
          <button
            onClick={() => {
              setError(null)
              handleSearchChange(query)
            }}
            className="retry-button"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="state-message" role="status" aria-live="polite">
          <p>No products found{query || category ? ' matching your filters' : ''}.</p>
          {(query || category) && (
            <button
              onClick={() => {
                setSearchParams({})
              }}
              className="clear-filters-button"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Products List */}
      {!loading && !error && products.length > 0 && (
        <div
          className={`products-grid ${viewMode === 'list' ? 'products-list-view' : ''}`}
          data-testid="products-list"
          aria-live="polite"
          role="list"
          data-view-mode={viewMode}
        >
          {products.map((product, index) => (
            <article
              key={product.id}
              className="product-card"
              role="listitem"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <Link
                to={`/products/${product.id}`}
                className="product-link"
                aria-label={`View details for ${product.name}`}
              >
                <div className="product-header">
                  <h2 className="product-name">{product.name}</h2>
                  <span
                    className={`stock-badge ${product.inStock ? 'in-stock' : 'out-of-stock'}`}
                    aria-label={product.inStock ? 'In stock' : 'Out of stock'}
                  >
                    {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
                  </span>
                </div>
                <p className="product-category">
                  <span className="category-icon" aria-hidden="true">
                    {getCategoryIcon(product.category)}
                  </span>
                  {product.category}
                </p>
                <p className="product-price">{formatPrice(product.price)}</p>
              </Link>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <nav aria-label="Pagination" className="pagination">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="pagination-button"
            aria-label="Go to previous page"
          >
            Previous
          </button>
          
          <span className="pagination-info" aria-live="polite">
            Page {page} of {totalPages} ({total} products)
          </span>
          
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="pagination-button"
            aria-label="Go to next page"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  )
}
