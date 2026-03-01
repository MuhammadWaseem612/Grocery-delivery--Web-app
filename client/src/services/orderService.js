import api from "./api"
export const orderService = {
  placeOrder:        (data)  => api.post("/orders",               data).then(r => r.data),
  createStripeIntent:(amount)=> api.post("/orders/stripe-payment",{ amount }).then(r => r.data),
  getMyOrders:       ()      => api.get ("/orders/my-orders").then(r => r.data),
  getOrder:          (id)    => api.get (`/orders/${id}`).then(r => r.data),
  cancelOrder:       (id)    => api.put (`/orders/${id}/cancel`).then(r => r.data),
  // Admin
  getAllOrders:       (params)=> api.get ("/admin/orders", { params }).then(r => r.data),
  updateStatus:      (id, status, note) => api.put(`/admin/orders/${id}/status`, { status, note }).then(r => r.data),
}
