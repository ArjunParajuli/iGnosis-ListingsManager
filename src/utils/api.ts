import type { Product, ListResponse } from '../types'

export interface ProductListParams {
  query?: string
  category?: string
  page?: number
  limit?: number
  sortBy?: 'name' | 'price'
  sortOrder?: 'asc' | 'desc'
}

export async function fetchProducts(params: ProductListParams = {}): Promise<ListResponse<Product>> {
  const { query = '', category = '', page = 1, limit = 10, sortBy, sortOrder } = params
  
  const searchParams = new URLSearchParams({
    query,
    category,
    page: String(page),
    limit: String(limit),
  })
  
  if (sortBy) {
    searchParams.set('sortBy', sortBy)
    if (sortOrder) {
      searchParams.set('sortOrder', sortOrder)
    }
  }

  const response = await fetch(`/products?${searchParams.toString()}`)
  
  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.statusText}`)
  }

  // Check if response is actually JSON (MSW should always return JSON)
  const contentType = response.headers.get('content-type')
  if (!contentType || !contentType.includes('application/json')) {
    // If we get HTML, it means MSW didn't intercept the request - clone to read it
    const clonedResponse = response.clone()
    const text = await clonedResponse.text()
    if (text.trim().startsWith('<!')) {
      throw new Error('MSW service worker may not be running. Make sure the dev server started correctly.')
    }
    throw new Error(`Expected JSON but got ${contentType}`)
  }

  const data: ListResponse<Product> = await response.json()
  
  // Client-side sorting if needed (since API doesn't handle it)
  let sortedItems = data.items
  if (sortBy) {
    sortedItems = [...data.items].sort((a, b) => {
      let comparison = 0
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name)
      } else if (sortBy === 'price') {
        comparison = a.price - b.price
      }
      return sortOrder === 'desc' ? -comparison : comparison
    })
  }
  
  // Apply pagination after sorting
  const start = (page - 1) * limit
  const paginatedItems = sortedItems.slice(start, start + limit)
  
  return { 
    ...data, 
    items: paginatedItems,
    total: sortedItems.length,
    page,
    limit
  }
}

export async function fetchProduct(id: string): Promise<Product> {
  const response = await fetch(`/products/${id}`)
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Product not found')
    }
    throw new Error(`Failed to fetch product: ${response.statusText}`)
  }

  return response.json()
}

