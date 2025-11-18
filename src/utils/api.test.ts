import { describe, it, expect } from 'vitest'
import { fetchProducts, fetchProduct } from './api'
import type { Product } from '../types'

describe('API utilities', () => {
  describe('fetchProducts', () => {
    it('should fetch products without filters', async () => {
      const result = await fetchProducts({ page: 1, limit: 10 })
      
      expect(result).toHaveProperty('items')
      expect(result).toHaveProperty('page', 1)
      expect(result).toHaveProperty('limit', 10)
      expect(result).toHaveProperty('total')
      expect(Array.isArray(result.items)).toBe(true)
      expect(result.items.length).toBeGreaterThan(0)
    })

    it('should filter products by query', async () => {
      const result = await fetchProducts({ query: 'Headphones', page: 1, limit: 10 })
      
      expect(result.items.length).toBeGreaterThan(0)
      expect(result.items.every(p => p.name.toLowerCase().includes('headphones'))).toBe(true)
    })

    it('should filter products by category', async () => {
      const result = await fetchProducts({ category: 'Electronics', page: 1, limit: 10 })
      
      expect(result.items.length).toBeGreaterThan(0)
      expect(result.items.every(p => p.category === 'Electronics')).toBe(true)
    })

    it('should paginate products', async () => {
      const page1 = await fetchProducts({ page: 1, limit: 5 })
      const page2 = await fetchProducts({ page: 2, limit: 5 })
      
      expect(page1.items.length).toBeLessThanOrEqual(5)
      expect(page2.items.length).toBeLessThanOrEqual(5)
      expect(page1.page).toBe(1)
      expect(page2.page).toBe(2)
    })

    it('should sort products by name', async () => {
      const result = await fetchProducts({ sortBy: 'name', sortOrder: 'asc', page: 1, limit: 10 })
      
      if (result.items.length > 1) {
        const names = result.items.map(p => p.name)
        const sortedNames = [...names].sort()
        expect(names).toEqual(sortedNames)
      }
    })

    it('should sort products by price', async () => {
      const result = await fetchProducts({ sortBy: 'price', sortOrder: 'asc', page: 1, limit: 10 })
      
      if (result.items.length > 1) {
        const prices = result.items.map(p => p.price)
        const sortedPrices = [...prices].sort((a, b) => a - b)
        expect(prices).toEqual(sortedPrices)
      }
    })
  })

  describe('fetchProduct', () => {
    it('should fetch a single product by id', async () => {
      const result = await fetchProduct('p-1')
      
      expect(result).toHaveProperty('id', 'p-1')
      expect(result).toHaveProperty('name')
      expect(result).toHaveProperty('price')
      expect(result).toHaveProperty('category')
      expect(result).toHaveProperty('inStock')
    })

    it('should throw error for non-existent product', async () => {
      await expect(fetchProduct('non-existent')).rejects.toThrow('Product not found')
    })
  })
})

