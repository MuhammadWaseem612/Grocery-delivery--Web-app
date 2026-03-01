import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { MapPin, CreditCard, Banknote, CheckCircle } from "lucide-react"
import { useCart } from "../hooks/useCart"
import { useAuth } from "../hooks/useAuth"
import { orderService } from "../services/orderService"
import toast from "react-hot-toast"

export default function Checkout() {
  const { cart, clearCart } = useCart()
  const { user }  = useAuth()
  const navigate  = useNavigate()
  const [loading, setLoading] = useState(false)
  const [step,    setStep]    = useState(1) // 1=address, 2=payment, 3=success

  const [address, setAddress] = useState({
    street: user?.addresses?.[0]?.street  || "",
    city:   user?.addresses?.[0]?.city    || "",
    zipCode:user?.addresses?.[0]?.zipCode || "",
  })
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery")
  const [placedOrder,   setPlacedOrder]   = useState(null)

  const deliveryFee = (cart?.total || 0) > 50 ? 0 : 5
  const totalAmount = (cart?.total || 0) + deliveryFee

  const handlePlaceOrder = async () => {
    if (!address.street || !address.city) return toast.error("Please fill in your delivery address")
    setLoading(true)
    try {
      const res = await orderService.placeOrder({
        shippingAddress: address,
        paymentMethod,
        notes: ""
      })
      setPlacedOrder(res.data)
      await clearCart()
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.message || "Order failed. Please try again.")
    } finally { setLoading(false) }
  }

  if (!cart?.items?.length && step !== 3) {
    navigate("/cart"); return null
  }

  // ── Step 3: Success ─────────────────────────────────────────────────────
  if (step === 3) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <CheckCircle size={72} className="text-green-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed! 🎉</h2>
      <p className="text-gray-500 mb-2">Your groceries are being prepared.</p>
      <p className="text-gray-400 text-sm mb-8">Order #{placedOrder?._id?.slice(-8).toUpperCase()}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate("/orders")} className="btn-primary">Track Order</button>
        <button onClick={() => navigate("/")}       className="btn-outline">Continue Shopping</button>
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>

      {/* Progress steps */}
      <div className="flex items-center gap-2 mb-8">
        {["Delivery Address", "Payment"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${step > i+1 ? "bg-green-600 text-white" : step === i+1 ? "bg-green-600 text-white" : "bg-gray-200 text-gray-500"}`}>
              {step > i+1 ? "✓" : i+1}
            </div>
            <span className={`text-sm font-medium ${step === i+1 ? "text-green-700" : "text-gray-400"}`}>{s}</span>
            {i < 1 && <div className="w-12 h-0.5 bg-gray-200 mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {/* STEP 1 — Address */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-bold text-lg text-gray-800 mb-5 flex items-center gap-2">
                <MapPin size={20} className="text-green-600"/> Delivery Address
              </h2>
              <div className="space-y-4">
                {[
                  { key:"street", label:"Street Address", ph:"123 Main Street, Apt 4B", full:true },
                  { key:"city",   label:"City",           ph:"New York" },
                  { key:"zipCode",label:"ZIP Code",       ph:"10001" },
                ].map(f => (
                  <div key={f.key} className={f.full ? "col-span-2" : ""}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                    <input value={address[f.key]} onChange={e => setAddress(p => ({...p, [f.key]: e.target.value}))}
                      className="input-field" placeholder={f.ph} />
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(2)} className="btn-primary w-full mt-6">Continue to Payment →</button>
            </div>
          )}

          {/* STEP 2 — Payment */}
          {step === 2 && (
            <div className="card p-6">
              <h2 className="font-bold text-lg text-gray-800 mb-5 flex items-center gap-2">
                <CreditCard size={20} className="text-green-600"/> Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { val:"cash_on_delivery", icon:<Banknote size={22} className="text-green-600"/>, label:"Cash on Delivery", desc:"Pay when your order arrives" },
                  { val:"stripe",           icon:<CreditCard size={22} className="text-blue-600"/>, label:"Credit / Debit Card", desc:"Secure payment via Stripe (test mode)" },
                ].map(opt => (
                  <label key={opt.val} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors ${paymentMethod === opt.val ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="payment" value={opt.val} checked={paymentMethod === opt.val} onChange={e => setPaymentMethod(e.target.value)} className="hidden" />
                    {opt.icon}
                    <div>
                      <p className="font-semibold text-gray-800">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                    {paymentMethod === opt.val && <CheckCircle size={20} className="text-green-600 ml-auto" />}
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="btn-outline flex-1">← Back</button>
                <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary flex-1">
                  {loading ? "Placing Order..." : `Place Order — $${totalAmount.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card p-5 h-fit">
          <h2 className="font-bold text-gray-800 mb-4">Order Summary</h2>
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {cart.items?.map(item => (
              <div key={item.product._id} className="flex justify-between text-sm">
                <span className="text-gray-600 truncate mr-2">{item.product.name} ×{item.quantity}</span>
                <span className="font-medium text-gray-800 whitespace-nowrap">${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr className="mb-3" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${(cart.total || 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Delivery</span><span className={deliveryFee === 0 ? "text-green-600" : ""}>{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span></div>
            <div className="flex justify-between font-bold text-gray-800 text-base"><span>Total</span><span className="text-green-700">${totalAmount.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
