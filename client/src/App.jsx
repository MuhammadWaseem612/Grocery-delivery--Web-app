import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./hooks/useAuth"
import Navbar from "./components/common/Navbar"
import Footer from "./components/common/Footer"
import ChatbotWidget from "./components/chatbot/ChatbotWidget"

// Pages
import Home          from "./pages/Home"
import Login         from "./pages/Login"
import Register      from "./pages/Register"
import Products      from "./pages/Products"
import ProductDetail from "./pages/ProductDetail"
import Cart          from "./pages/Cart"
import Checkout      from "./pages/Checkout"
import OrderHistory  from "./pages/OrderHistory"
import OrderTracking from "./pages/OrderTracking"

// Admin Pages
import AdminDashboard   from "./pages/admin/Dashboard"
import ManageProducts   from "./pages/admin/ManageProducts"
import ManageOrders     from "./pages/admin/ManageOrders"
import ManageCategories from "./pages/admin/ManageCategories"

// Route guards
const PrivateRoute = ({ children }) => {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

const AdminRoute = ({ children }) => {
  const { user } = useAuth()
  if (!user)             return <Navigate to="/login" replace />
  if (user.role !== "admin") return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/"                element={<Home />} />
          <Route path="/login"           element={<Login />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/products"        element={<Products />} />
          <Route path="/products/:id"    element={<ProductDetail />} />

          {/* Protected */}
          <Route path="/cart"     element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/orders"   element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
          <Route path="/orders/:id" element={<PrivateRoute><OrderTracking /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin"            element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/products"   element={<AdminRoute><ManageProducts /></AdminRoute>} />
          <Route path="/admin/orders"     element={<AdminRoute><ManageOrders /></AdminRoute>} />
          <Route path="/admin/categories" element={<AdminRoute><ManageCategories /></AdminRoute>} />
        </Routes>
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  )
}
