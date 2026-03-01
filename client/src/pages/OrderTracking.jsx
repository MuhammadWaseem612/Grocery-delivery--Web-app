import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Package, Truck, CheckCircle, Clock, XCircle, ChevronLeft } from "lucide-react"
import { orderService } from "../services/orderService"
import Loader from "../components/common/Loader"
import { Link } from "react-router-dom"
import toast from "react-hot-toast"

const STEPS = ["pending","confirmed","processing","shipped","delivered"]

const STEP_ICONS = {
  pending:    <Clock size={20} />,
  confirmed:  <Package size={20} />,
  processing: <Package size={20} />,
  shipped:    <Truck size={20} />,
  delivered:  <CheckCircle size={20} />,
  cancelled:  <XCircle size={20} />,
}

export default function OrderTracking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order,   setOrder]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    orderService.getOrder(id).then(r => setOrder(r.data)).finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return
    setCancelling(true)
    try {
      await orderService.cancelOrder(id)
      toast.success("Order cancelled successfully")
      orderService.getOrder(id).then(r => setOrder(r.data))
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot cancel this order")
    } finally { setCancelling(false) }
  }

  if (loading) return <Loader text="Loading order..." />
  if (!order)  return <p className="text-center py-10 text-gray-500">Order not found</p>

  const currentStepIndex = STEPS.indexOf(order.orderStatus)
  const isCancelled = order.orderStatus === "cancelled"

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/orders" className="flex items-center gap-1 text-green-600 hover:underline text-sm mb-6">
        <ChevronLeft size={16} /> Back to Orders
      </Link>

      <div className="card p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="text-gray-400 text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric"})}</p>
          </div>
          <p className="text-2xl font-bold text-green-700">${order.totalAmount.toFixed(2)}</p>
        </div>

        {/* Tracking Timeline */}
        {!isCancelled ? (
          <div className="mt-6">
            <div className="flex items-center justify-between relative">
              {/* Progress bar */}
              <div className="absolute top-5 left-0 h-1 bg-gray-200 w-full z-0 rounded">
                <div className="h-full bg-green-500 rounded transition-all duration-500"
                  style={{ width: `${(currentStepIndex / (STEPS.length-1)) * 100}%` }} />
              </div>
              {STEPS.map((step, i) => (
                <div key={step} className="flex flex-col items-center z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
                    ${i <= currentStepIndex ? "bg-green-600 text-white" : "bg-gray-200 text-gray-400"}`}>
                    {i < currentStepIndex ? "✓" : STEP_ICONS[step]}
                  </div>
                  <span className={`text-xs mt-2 capitalize font-medium hidden sm:block ${i <= currentStepIndex ? "text-green-700" : "text-gray-400"}`}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
            <XCircle size={24} /> Order has been cancelled
          </div>
        )}

        {/* Estimated Delivery */}
        {order.estimatedDelivery && order.orderStatus !== "delivered" && !isCancelled && (
          <p className="mt-4 text-sm text-gray-500">
            🚚 Estimated delivery: <strong>{new Date(order.estimatedDelivery).toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric"})}</strong>
          </p>
        )}
      </div>

      {/* Order Items */}
      <div className="card p-5 mb-5">
        <h2 className="font-bold text-gray-800 mb-4">Items Ordered</h2>
        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <img src={item.image || "https://via.placeholder.com/60"} alt={item.name}
                className="w-14 h-14 object-cover rounded-lg bg-gray-100" />
              <div className="flex-1">
                <p className="font-medium text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold text-gray-800">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-3 flex justify-between font-bold text-gray-800">
          <span>Total</span><span className="text-green-700">${order.totalAmount.toFixed(2)}</span>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="card p-5 mb-5">
        <h2 className="font-bold text-gray-800 mb-2">Delivery Address</h2>
        <p className="text-gray-600">{order.shippingAddress?.street}, {order.shippingAddress?.city} {order.shippingAddress?.zipCode}</p>
      </div>

      {/* Cancel Button */}
      {["pending","confirmed"].includes(order.orderStatus) && (
        <button onClick={handleCancel} disabled={cancelling}
          className="w-full py-3 border-2 border-red-300 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-colors disabled:opacity-50">
          {cancelling ? "Cancelling..." : "Cancel Order"}
        </button>
      )}
    </div>
  )
}
