import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProductDetails } from './ProductDetails'

// Helper to render with router and route
const renderWithRouter = (path: string) => {
  window.history.pushState({}, 'Test page', path)
  return render(
    <BrowserRouter>
      <Routes>
        <Route path="/products/:id" element={<ProductDetails />} />
      </Routes>
    </BrowserRouter>
  )
}

describe('ProductDetails', () => {
  it('should display product details when product exists', async () => {
    renderWithRouter('/products/p-1')
    
    // Wait for product to load
    await waitFor(() => {
      expect(screen.queryByText('Loading product details...')).not.toBeInTheDocument()
    })

    // Check if product details are displayed
    const heading = screen.getByRole('article')
    expect(heading).toBeInTheDocument()
    
    // Product name should be visible
    await waitFor(() => {
      expect(screen.getByText(/Noise-Canceling Headphones/i)).toBeInTheDocument()
    })
  })

  it('should show loading state initially', () => {
    renderWithRouter('/products/p-1')
    
    expect(screen.getByText('Loading product details...')).toBeInTheDocument()
  })

  it('should show error state when product does not exist', async () => {
    renderWithRouter('/products/non-existent')
    
    await waitFor(() => {
      expect(screen.getByText(/Error/i)).toBeInTheDocument()
    })
    
    // Should have retry button or back link
    const retryButton = screen.queryByText(/Try again/i)
    const backLink = screen.queryByText(/Back/i)
    expect(retryButton || backLink).toBeInTheDocument()
  })

  it('should display product information correctly', async () => {
    renderWithRouter('/products/p-1')
    
    await waitFor(() => {
      expect(screen.queryByText('Loading product details...')).not.toBeInTheDocument()
    })

    // Check for product details
    await waitFor(() => {
      expect(screen.getByText(/Noise-Canceling Headphones/i)).toBeInTheDocument()
      expect(screen.getByText(/\$89\.99/i)).toBeInTheDocument()
    })
  })

  it('should have a back link to products list', async () => {
    renderWithRouter('/products/p-1')
    
    await waitFor(() => {
      expect(screen.queryByText('Loading product details...')).not.toBeInTheDocument()
    })

    const backLink = screen.getByLabelText('Back to products list')
    expect(backLink).toBeInTheDocument()
    expect(backLink).toHaveAttribute('href', '/')
  })
})

