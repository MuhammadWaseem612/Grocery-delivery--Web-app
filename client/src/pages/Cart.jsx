import { Link, useNavigate } from "react-router-dom"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import { useCart } from "../hooks/useCart"

export default function Cart() {
  const { cart, updateQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  if (!cart?.items?.length) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">🛒</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Looks like you haven't added any groceries yet!</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        <ShoppingBag size={18} /> Start Shopping
      </Link>
    </div>
  )

  const deliveryFee = (cart.total || 0) > 50 ? 0 : 5

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <ShoppingBag size={24} className="text-green-600"/> Shopping Cart
        <span className="text-base font-normal text-gray-400">({cart.itemCount || 0} items)</span>
      </h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Items */}
        <div className="md:col-span-2 space-y-4">
          {cart.items?.map(item => (
            <div key={item.product._id} className="card flex gap-4 p-4">
              <img src={item.product.images?.[0] || "https://via.placeholder.com/80"}
                alt={item.product.name} className="w-20 h-20 object-cover rounded-lg bg-gray-100 flex-shrink-0"/>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{item.product.name}</h3>
                <p className="text-sm text-gray-400">{item.product.unit}</p>
                <p className="text-green-700 font-bold mt-1">${item.product.price.toFixed(2)}</p>
              </div>
              <div className="flex flex-col items-end gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => item.quantity === 1 ? removeItem(item.product._id) : updateQuantity(item.product._id, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600">
                    {item.quantity === 1 ? <Trash2 size={14} className="text-red-400"/> : <Minus size={14}/>}
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 disabled:opacity-40">
                    <Plus size={14}/>
                  </button>
                </div>
                <p className="text-sm font-bold text-gray-700">${(item.product.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => removeItem(item.product._id)} className="text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={16}/>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="card p-5 h-fit">
          <h2 className="font-bold text-lg text-gray-800 mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${(cart.total || 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span className={deliveryFee === 0 ? "text-green-600 font-medium" : ""}>
                {deliveryFee === 0 ? "FREE 🎉" : `$${deliveryFee.toFixed(2)}`}
              </span>
            </div>
            {deliveryFee > 0 && (
              <p className="text-xs text-orange-500">Add ${(50 - (cart.total || 0)).toFixed(2)} more for free delivery!</p>
            )}
            <hr className="my-2" />
            <div className="flex justify-between font-bold text-gray-800 text-base">
              <span>Total</span>
              <span className="text-green-700">${((cart.total || 0) + deliveryFee).toFixed(2)}</span>
            </div>
          </div>
          <button onClick={() => navigate("/checkout")} className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
            Proceed to Checkout <ArrowRight size={18} />
          </button>
          <Link to="/products" className="block text-center text-green-600 text-sm mt-3 hover:underline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  )
}
