import api from "./api"
export const authService = {
  register:      (name, email, password, phone) => api.post("/auth/register", { name, email, password, phone }).then(r => r.data),
  login:         (email, password)              => api.post("/auth/login",    { email, password }).then(r => r.data),
  getMe:         ()                             => api.get ("/auth/me").then(r => r.data),
  updateProfile: (data)                         => api.put ("/auth/update-profile",  data).then(r => r.data),
  changePassword:(data)                         => api.put ("/auth/change-password", data).then(r => r.data),
}
