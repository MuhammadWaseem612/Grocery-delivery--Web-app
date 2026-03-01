import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ShoppingBag, Users, Package, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { orderService } from "../../services/orderService"
import api from "../../services/api"
import Loader from "../../components/common/Loader"

const STATUS_COLORS = {
  pending:"bg-yellow-100 text-yellow-700", confirmed:"bg-blue-100 text-blue-700",
  processing:"bg-purple-100 text-purple-700", shipped:"bg-indigo-100 text-indigo-700",
  delivered:"bg-green-100 text-green-700", cancelled:"bg-red-100 text-red-700"
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/admin/dashboard").then(r => setStats(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader text="Loading dashboard..." />

  const statCards = [
    { label:"Total Orders",   value: stats?.stats.totalOrders,   icon:<ShoppingBag  size={22}/>, color:"bg-blue-500",   link:"/admin/orders" },
    { label:"Total Users",    value: stats?.stats.totalUsers,    icon:<Users        size={22}/>, color:"bg-purple-500", link:"/admin/users" },
    { label:"Active Products",value: stats?.stats.totalProducts, icon:<Package      size={22}/>, color:"bg-green-500",  link:"/admin/products" },
    { label:"Total Revenue",  value:`$${(stats?.stats.totalRevenue||0).toFixed(2)}`, icon:<DollarSign size={22}/>, color:"bg-orange-500", link:"/admin/orders" },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="flex gap-3">
          <Link to="/admin/products"   className="btn-primary text-sm py-1.5">+ Add Product</Link>
          <Link to="/admin/categories" className="btn-outline text-sm py-1.5">Categories</Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(c => (
          <Link to={c.link} key={c.label} className="card p-5 flex items-center gap-4 hover:shadow-md">
            <div className={`${c.color} text-white w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
              {c.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{c.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2"><TrendingUp size={18} className="text-green-600"/>Recent Orders</h2>
            <Link to="/admin/orders" className="text-green-600 text-sm hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {stats?.recentOrders?.map(order => (
              <div key={order._id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-800">#{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-gray-400 text-xs">{order.user?.name}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[order.orderStatus]||"bg-gray-100 text-gray-600"}`}>{order.orderStatus}</span>
                  <p className="text-green-700 font-bold text-xs mt-0.5">${order.totalAmount?.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <AlertCircle size={18} className="text-orange-500"/> Low Stock Alert
          </h2>
          {stats?.lowStockProducts?.length === 0 ? (
            <p className="text-green-600 text-sm">✅ All products are well-stocked!</p>
          ) : (
            <div className="space-y-2">
              {stats?.lowStockProducts?.map(p => (
                <div key={p._id} className="flex justify-between items-center text-sm bg-orange-50 rounded-lg px-3 py-2">
                  <span className="font-medium text-gray-800 truncate">{p.name}</span>
                  <span className={`font-bold ml-2 ${p.stock === 0 ? "text-red-500" : "text-orange-500"}`}>{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="card p-5 md:col-span-2">
          <h2 className="font-bold text-gray-800 mb-4">Orders by Status</h2>
          <div className="flex flex-wrap gap-3">
            {stats?.ordersByStatus?.map(s => (
              <div key={s._id} className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${STATUS_COLORS[s._id]||"bg-gray-100 text-gray-600"}`}>
                {s._id}: {s.count}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
