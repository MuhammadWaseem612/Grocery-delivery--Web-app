import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Package, ChevronRight } from "lucide-react"
import { orderService } from "../services/orderService"
import Loader from "../components/common/Loader"

const STATUS_COLORS = {
  pending:    "bg-yellow-100 text-yellow-700",
  confirmed:  "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped:    "bg-indigo-100 text-indigo-700",
  delivered:  "bg-green-100 text-green-700",
  cancelled:  "bg-red-100 text-red-700",
}

export default function OrderHistory() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getMyOrders()
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader text="Loading orders..." />

  if (!orders.length) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <Package size={64} className="text-gray-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h2>
      <p className="text-gray-500 mb-6">Start shopping and your orders will appear here</p>
      <Link to="/products" className="btn-primary">Shop Now</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order._id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" })}</p>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[order.orderStatus] || "bg-gray-100 text-gray-600"}`}>
                  {order.orderStatus}
                </span>
                <p className="text-green-700 font-bold mt-1">${order.totalAmount.toFixed(2)}</p>
              </div>
            </div>

            {/* Items preview */}
            <div className="text-sm text-gray-600 mb-3 flex flex-wrap gap-1">
              {order.items.slice(0, 3).map(item => (
                <span key={item._id} className="bg-gray-50 px-2 py-0.5 rounded">{item.name} ×{item.quantity}</span>
              ))}
              {order.items.length > 3 && <span className="text-gray-400">+{order.items.length - 3} more</span>}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 capitalize">
                {order.paymentMethod.replace("_", " ")} · {order.paymentStatus}
              </span>
              <Link to={`/orders/${order._id}`}
                className="flex items-center gap-1 text-green-600 text-sm font-medium hover:underline">
                View Details <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
