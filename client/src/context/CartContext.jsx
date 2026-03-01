import { createContext, useState, useEffect, useCallback } from "react"
import { cartService } from "../services/cartService"
import { useAuth } from "../hooks/useAuth"
import toast from "react-hot-toast"

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart,      setCart]      = useState({ items: [], total: 0, itemCount: 0 })
  const [cartLoading, setCartLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!user) return setCart({ items: [], total: 0, itemCount: 0 })
    try {
      setCartLoading(true)
      const data = await cartService.getCart()
      setCart(data)
    } catch { /* silent — user might not be logged in */ }
    finally { setCartLoading(false) }
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addToCart = async (productId, quantity = 1) => {
    try {
      await cartService.addToCart(productId, quantity)
      toast.success("Added to cart!")
      await fetchCart()
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart")
    }
  }

  const updateQuantity = async (productId, quantity) => {
    try {
      await cartService.updateItem(productId, quantity)
      await fetchCart()
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update cart")
    }
  }

  const removeItem = async (productId) => {
    try {
      await cartService.removeItem(productId)
      toast.success("Item removed")
      await fetchCart()
    } catch { toast.error("Failed to remove item") }
  }

  const clearCart = async () => {
    try {
      await cartService.clearCart()
      setCart({ items: [], total: 0, itemCount: 0 })
    } catch { /* silent */ }
  }

  return (
    <CartContext.Provider value={{ cart, cartLoading, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}
