import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { useAuth } from './AuthContext'

const EMPTY_CART = { items: [], totalItems: 0, totalAmount: 0 }
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(EMPTY_CART)
  const [wishlist, setWishlist] = useState([])
  const [cartLoading, setCartLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART)
      return EMPTY_CART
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
      setWishlist([])
      return []
    }
    const res = await axiosClient.get('/wishlist')
    setWishlist(res.data)
    return res.data
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart().catch(() => {})
      refreshWishlist().catch(() => {})
    } else {
      setCart(EMPTY_CART)
      setWishlist([])
    }
  }, [isAuthenticated, refreshCart, refreshWishlist])

  const addToCart = async (productId, quantity = 1) => {
    const res = await axiosClient.post('/cart', { productId, quantity })
    setCart(res.data)
    return res.data
  }

  const updateCartQuantity = async (itemId, quantity) => {
    const res = await axiosClient.put(`/cart/${itemId}`, { quantity })
    setCart(res.data)
    return res.data
  }

  const removeFromCart = async (itemId) => {
    const res = await axiosClient.delete(`/cart/${itemId}`)
    setCart(res.data)
    return res.data
  }

  const clearCart = async () => {
    await axiosClient.delete('/cart')
    setCart(EMPTY_CART)
  }

  const resetLocalCart = () => setCart(EMPTY_CART)

  const wishlistIds = useMemo(() => new Set(wishlist.map((p) => p.id)), [wishlist])

  const isWishlisted = useCallback((productId) => wishlistIds.has(productId), [wishlistIds])

  const toggleWishlist = async (productId) => {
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
