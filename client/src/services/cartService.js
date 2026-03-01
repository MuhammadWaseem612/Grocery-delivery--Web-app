import api from "./api"
export const cartService = {
  getCart:    ()                  => api.get ("/cart").then(r => r.data.data),
  addToCart:  (productId, quantity) => api.post("/cart/add", { productId, quantity }).then(r => r.data),
  updateItem: (productId, quantity) => api.put ("/cart/update", { productId, quantity }).then(r => r.data),
  removeItem: (productId)         => api.delete(`/cart/remove/${productId}`).then(r => r.data),
  clearCart:  ()                  => api.delete("/cart/clear").then(r => r.data),
}
