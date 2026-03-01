import { Link } from "react-router-dom"
import { Store, Phone, Mail, MapPin } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-xl mb-3">
            <Store size={24} className="text-green-400" />
            <span>GroceryMart</span>
          </div>
          <p className="text-sm text-gray-400">Fresh groceries delivered to your door. Quality guaranteed.</p>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Quick Links</h3>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/"         className="hover:text-green-400 transition-colors">Home</Link>
            <Link to="/products" className="hover:text-green-400 transition-colors">Products</Link>
            <Link to="/orders"   className="hover:text-green-400 transition-colors">My Orders</Link>
          </div>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Categories</h3>
          <div className="flex flex-col gap-2 text-sm text-gray-400">
            <span>Dairy & Eggs</span><span>Fruits</span><span>Vegetables</span>
            <span>Bakery</span><span>Beverages</span>
          </div>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Contact</h3>
          <div className="flex flex-col gap-2 text-sm">
            <span className="flex items-center gap-2"><Phone size={14} />+923126371464</span>
            <span className="flex items-center gap-2"><Mail size={14} />support@grocerymart.com</span>
            <span className="flex items-center gap-2"><MapPin size={14} />GCUF FSD</span>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 text-center py-4 text-xs text-gray-500">
        &copy;Muhammad Waseem .
      </div>
    </footer>
  )
}
