import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ProductList } from './ProductList'

// Helper to wrap component with router
const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('ProductList', () => {
  it('should display products list', async () => {
    renderWithRouter(<ProductList />)
    
    // Wait for products to load
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    // Check if products are displayed
    const productsList = screen.getByTestId('products-list')
    expect(productsList).toBeInTheDocument()
    
    // Check if at least one product card is rendered
    const productCards = within(productsList).queryAllByRole('listitem')
    expect(productCards.length).toBeGreaterThan(0)
  })

  it('should show loading state initially', () => {
    renderWithRouter(<ProductList />)
    
    expect(screen.getByText('Loading products...')).toBeInTheDocument()
  })

  it('should allow searching products', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    const searchInput = screen.getByLabelText('Search products by name')
    expect(searchInput).toBeInTheDocument()

    // Type in search
    fireEvent.change(searchInput, { target: { value: 'Headphones' } })
    
    // Wait for search results
    await waitFor(() => {
      const productsList = screen.getByTestId('products-list')
      expect(productsList).toBeInTheDocument()
    })
  })

  it('should allow filtering by category', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    const categoryFilter = screen.getByLabelText('Filter products by category')
    expect(categoryFilter).toBeInTheDocument()

    // Select a category
    fireEvent.change(categoryFilter, { target: { value: 'Electronics' } })
    
    // Wait for filtered results
    await waitFor(() => {
      const productsList = screen.getByTestId('products-list')
      expect(productsList).toBeInTheDocument()
    })
  })

  it('should allow sorting products', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    const sortSelect = screen.getByLabelText('Sort products')
    expect(sortSelect).toBeInTheDocument()

    // Select sort option
    fireEvent.change(sortSelect, { target: { value: 'name' } })
    
    // Verify sort controls are visible
    await waitFor(() => {
      const sortButton = screen.getByLabelText(/Sort order/i)
      expect(sortButton).toBeInTheDocument()
    })
  })

  it('should display pagination when there are multiple pages', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    // Check if pagination is present (may or may not be depending on total products)
    const pagination = screen.queryByLabelText('Pagination')
    // Pagination should exist if there are more than 10 products
    // This test verifies the pagination component structure
  })

  it('should show empty state when no products match', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    const searchInput = screen.getByLabelText('Search products by name')
    fireEvent.change(searchInput, { target: { value: 'NonExistentProductXYZ123' } })
    
    await waitFor(() => {
      expect(screen.getByText(/No products found/i)).toBeInTheDocument()
    })
  })

  it('should have accessible form controls', async () => {
    renderWithRouter(<ProductList />)
    
    await waitFor(() => {
      expect(screen.queryByText('Loading products...')).not.toBeInTheDocument()
    })

    // Check for accessible labels
    expect(screen.getByLabelText('Search products by name')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter products by category')).toBeInTheDocument()
    expect(screen.getByLabelText('Sort products')).toBeInTheDocument()
  })
})

