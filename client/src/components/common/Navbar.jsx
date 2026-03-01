import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ShoppingCart, User, Menu, X, Store, LogOut, LayoutDashboard } from "lucide-react"
import { useAuth } from "../../hooks/useAuth"
import { useCart } from "../../hooks/useCart"

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cart } = useCart()
  const navigate = useNavigate()
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [userMenuOpen,setUserMenuOpen]= useState(false)

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const itemCount = cart?.itemCount || 0

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-green-600 font-bold text-xl">
            <Store size={28} />
            <span>GroceryMart</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/"         className="text-gray-600 hover:text-green-600 font-medium transition-colors">Home</Link>
            <Link to="/products" className="text-gray-600 hover:text-green-600 font-medium transition-colors">Products</Link>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Cart Icon */}
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-green-600 transition-colors">
              <ShoppingCart size={24} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors">
                  <User size={18} />
                  <span className="hidden sm:block text-sm font-medium">{user.name?.split(" ")[0]}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    {user.role === "admin" && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <LayoutDashboard size={16} /> Admin Panel
                      </Link>
                    )}
                    <Link to="/orders" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <ShoppingCart size={16} /> My Orders
                    </Link>
                    <hr className="my-1" />
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"    className="text-sm text-gray-600 hover:text-green-600 font-medium">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5 px-3">Sign Up</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button className="md:hidden p-2 text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 mt-2 pt-3 flex flex-col gap-2">
            <Link to="/"         onClick={() => setMenuOpen(false)} className="px-2 py-1.5 text-gray-700 hover:text-green-600">Home</Link>
            <Link to="/products" onClick={() => setMenuOpen(false)} className="px-2 py-1.5 text-gray-700 hover:text-green-600">Products</Link>
            {user && <Link to="/orders" onClick={() => setMenuOpen(false)} className="px-2 py-1.5 text-gray-700 hover:text-green-600">My Orders</Link>}
          </div>
        )}
      </div>
    </nav>
  )
}
