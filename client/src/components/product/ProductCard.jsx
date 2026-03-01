import { Link } from "react-router-dom"
import { ShoppingCart, Star } from "lucide-react"
import { useCart } from "../../hooks/useCart"
import { useAuth } from "../../hooks/useAuth"
import { useNavigate } from "react-router-dom"

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!user) return navigate("/login")
    await addToCart(product._id, 1)
  }

  const discountPct = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  return (
    <Link to={`/products/${product._id}`} className="card group flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden rounded-t-xl bg-gray-100 aspect-square">
        <img
          src={product.images?.[0] || "https://via.placeholder.com/300x300?text=Product"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discountPct > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discountPct}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
            <span className="text-white font-bold text-sm bg-gray-800 px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <span className="badge-green text-xs self-start mb-1">{product.category?.name}</span>
        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 flex-1">{product.name}</h3>
        <p className="text-xs text-gray-400 mt-0.5">{product.unit}</p>

        {/* Rating */}
        {product.ratings?.average > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-600">{product.ratings.average.toFixed(1)}</span>
          </div>
        )}

        {/* Price + Cart */}
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="text-green-700 font-bold">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-gray-400 text-xs line-through ml-1">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white p-2 rounded-lg transition-colors"
            title="Add to cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  )
}
