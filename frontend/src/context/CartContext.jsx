import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { useAuth } from './AuthContext'

const EMPTY_CART = { items: [], totalItems: 0, totalAmount: 0 }
const GUEST_CART_KEY = 'aurum_guest_cart'
const GUEST_WISHLIST_KEY = 'aurum_guest_wishlist'
const CartContext = createContext(null)

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function summarize(items) {
  return {
    items,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount: items.reduce((sum, item) => sum + Number(item.unitPrice) * item.quantity, 0),
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(() => summarize(readJson(GUEST_CART_KEY, [])))
  const [wishlist, setWishlist] = useState(() => readJson(GUEST_WISHLIST_KEY, []))
  const [cartLoading, setCartLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      const guestCart = summarize(readJson(GUEST_CART_KEY, []))
      setCart(guestCart)
      return guestCart
    }
    setCartLoading(true)
    try {
      const res = await axiosClient.get('/cart')
      setCart(res.data)
      return res.data
    } finally {
      setCartLoading(false)
    }
  }, [isAuthenticated])

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      const guestWishlist = readJson(GUEST_WISHLIST_KEY, [])
      setWishlist(guestWishlist)
      return guestWishlist
    }
    const res = await axiosClient.get('/wishlist')
    setWishlist(res.data)
    return res.data
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      const guestItems = readJson(GUEST_CART_KEY, [])
      Promise.all(
        guestItems.map((item) =>
          axiosClient.post('/cart', { productId: item.productId, quantity: item.quantity }).catch(() => null)
        )
      ).then(() => {
        if (guestItems.length) localStorage.removeItem(GUEST_CART_KEY)
        refreshCart().catch(() => {})
      })
      const guestWishlist = readJson(GUEST_WISHLIST_KEY, [])
      Promise.all(
        guestWishlist.map((product) =>
          axiosClient.post(`/wishlist/${product.id}`).catch(() => null)
        )
      ).then(() => {
        if (guestWishlist.length) localStorage.removeItem(GUEST_WISHLIST_KEY)
        refreshWishlist().catch(() => {})
      })
    } else {
      setCart(EMPTY_CART)
      setWishlist([])
    }
  }, [isAuthenticated, refreshCart, refreshWishlist])

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      const product = (await axiosClient.get(`/products/${productId}`)).data
      const existing = readJson(GUEST_CART_KEY, [])
      const index = existing.findIndex((item) => item.productId === productId)
      if (index >= 0) existing[index].quantity += quantity
      else existing.push({
        id: `guest-${productId}`,
        productId,
        productName: product.name,
        unitPrice: product.price,
        quantity,
        imageUrl: product.images?.[0]?.imageUrl || product.images?.[0] || '',
        purity: product.purity,
        weightGrams: product.weightGrams,
      })
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(existing))
      const next = summarize(existing)
      setCart(next)
      return next
    }
    const res = await axiosClient.post('/cart', { productId, quantity })
    setCart(res.data)
    return res.data
  }

  const updateCartQuantity = async (itemId, quantity) => {
    if (!isAuthenticated) {
      const existing = readJson(GUEST_CART_KEY, [])
      const nextItems = existing
        .map((item) => item.id === itemId ? { ...item, quantity } : item)
        .filter((item) => item.quantity > 0)
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextItems))
      const next = summarize(nextItems)
      setCart(next)
      return next
    }
    const res = await axiosClient.put(`/cart/${itemId}`, { quantity })
    setCart(res.data)
    return res.data
  }

  const removeFromCart = async (itemId) => {
    if (!isAuthenticated) {
      const existing = readJson(GUEST_CART_KEY, [])
      const nextItems = existing.filter((item) => item.id !== itemId)
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextItems))
      const next = summarize(nextItems)
      setCart(next)
      return next
    }
    const res = await axiosClient.delete(`/cart/${itemId}`)
    setCart(res.data)
    return res.data
  }

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY)
      setCart(EMPTY_CART)
      return
    }
    await axiosClient.delete('/cart')
    setCart(EMPTY_CART)
  }

  const resetLocalCart = () => setCart(EMPTY_CART)

  const wishlistIds = useMemo(() => new Set(wishlist.map((p) => p.id)), [wishlist])

  const isWishlisted = useCallback((productId) => wishlistIds.has(productId), [wishlistIds])

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      const existing = readJson(GUEST_WISHLIST_KEY, [])
      const found = existing.some((product) => product.id === productId)
      let next
      if (found) next = existing.filter((product) => product.id !== productId)
      else {
        const product = (await axiosClient.get(`/products/${productId}`)).data
        next = [...existing, product]
      }
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next))
      setWishlist(next)
      return !found
    }
    if (wishlistIds.has(productId)) {
      const res = await axiosClient.delete(`/wishlist/${productId}`)
      setWishlist(res.data)
      return false
    } else {
      const res = await axiosClient.post(`/wishlist/${productId}`)
      setWishlist(res.data)
      return true
    }
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: cart.totalItems || 0,
        cartLoading,
        wishlist,
        wishlistCount: wishlist.length,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        resetLocalCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return ctx
}
