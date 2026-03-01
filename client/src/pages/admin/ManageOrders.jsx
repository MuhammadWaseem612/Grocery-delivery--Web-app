import { useEffect, useState } from "react"
import { orderService } from "../../services/orderService"
import { Link } from "react-router-dom"
import { Eye } from "lucide-react"
import toast from "react-hot-toast"
import Loader from "../../components/common/Loader"

const STATUS_COLORS = {
  pending:"bg-yellow-100 text-yellow-700", confirmed:"bg-blue-100 text-blue-700",
  processing:"bg-purple-100 text-purple-700", shipped:"bg-indigo-100 text-indigo-700",
  delivered:"bg-green-100 text-green-700", cancelled:"bg-red-100 text-red-700"
}
const ALL_STATUSES = ["pending","confirmed","processing","shipped","delivered","cancelled"]

export default function ManageOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState("")
  const [updating, setUpdating] = useState(null)

  const load = (status="") => {
    setLoading(true)
    orderService.getAllOrders(status ? { status } : {})
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(filter) }, [filter])

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId)
    try {
      await orderService.updateStatus(orderId, status)
      toast.success(`Order updated to "${status}"`)
      load(filter)
    } catch { toast.error("Failed to update status") }
    finally { setUpdating(null) }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Orders</h1>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["", ...ALL_STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter === s ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            {s || "All Orders"}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{["Order ID","Customer","Date","Amount","Payment","Status","Update Status","Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">#{order._id.slice(-6).toUpperCase()}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{order.user?.name}</p>
                    <p className="text-xs text-gray-400">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-bold text-green-700">${order.totalAmount?.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs capitalize text-gray-600">{order.paymentMethod?.replace("_"," ")}</span><br/>
                    <span className={`text-xs font-medium ${order.paymentStatus==="paid"?"text-green-600":"text-orange-500"}`}>{order.paymentStatus}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[order.orderStatus]||"bg-gray-100 text-gray-600"}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={order.orderStatus} onChange={e => updateStatus(order._id, e.target.value)}
                      disabled={updating === order._id || order.orderStatus === "delivered" || order.orderStatus === "cancelled"}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50">
                      {ALL_STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/orders/${order._id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg inline-flex"><Eye size={15}/></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!orders.length && <p className="text-center py-10 text-gray-400">No orders found</p>}
        </div>
      )}
    </div>
  )
}
