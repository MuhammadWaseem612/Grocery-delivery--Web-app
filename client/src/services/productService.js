import api from "./api"
export const productService = {
  getProducts:  (params) => api.get("/products",         { params }).then(r => r.data),
  getProduct:   (id)     => api.get(`/products/${id}`).then(r => r.data),
  getFeatured:  ()       => api.get("/products/featured").then(r => r.data),
  getCategories:()       => api.get("/categories").then(r => r.data),
  // Admin
  createProduct:(data)   => api.post("/products",        data).then(r => r.data),
  updateProduct:(id, data)=>api.put(`/products/${id}`,   data).then(r => r.data),
  deleteProduct:(id)     => api.delete(`/products/${id}`).then(r => r.data),
  createCategory:(data)  => api.post("/categories",      data).then(r => r.data),
  updateCategory:(id,d)  => api.put(`/categories/${id}`, d).then(r => r.data),
  deleteCategory:(id)    => api.delete(`/categories/${id}`).then(r => r.data),
}
