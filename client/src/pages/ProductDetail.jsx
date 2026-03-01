import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { ShoppingCart, ChevronLeft, Star, Package, Tag } from "lucide-react"
import { productService } from "../services/productService"
import { useCart } from "../hooks/useCart"
import { useAuth } from "../hooks/useAuth"
import Loader from "../components/common/Loader"
import RecommendationSection from "../components/product/RecommendationSection"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [product,     setProduct]     = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [qty,         setQty]         = useState(1)
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    const load = async () => {
      setLoading(true)
      try {
        const [prod, all] = await Promise.all([
          productService.getProduct(id),
          productService.getProducts({ limit: 50 })
        ])
        setProduct(prod.data)
        setAllProducts(all.data)
      } catch { navigate("/products") }
      finally { setLoading(false) }
    }
    load()
  }, [id])

  const handleAddToCart = async () => {
    if (!user) return navigate("/login")
    await addToCart(product._id, qty)
  }

  if (loading) return <Loader size="lg" text="Loading product..." />
  if (!product) return null

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/products" className="flex items-center gap-1 text-green-600 hover:underline text-sm mb-6">
        <ChevronLeft size={16} /> Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Image */}
        <div className="bg-gray-50 rounded-2xl overflow-hidden aspect-square">
          <img src={product.images?.[0] || "https://via.placeholder.com/500?text=Product"}
            alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div>
          <span className="badge-green mb-3 inline-block">{product.category?.name}</span>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
          {product.brand && <p className="text-gray-500 text-sm mb-1">Brand: <span className="font-medium">{product.brand}</span></p>}
          <p className="text-gray-400 text-sm mb-4"><Package size={14} className="inline mr-1"/>{product.unit}</p>

          {/* Rating */}
          {product.ratings?.average > 0 && (
            <div className="flex items-center gap-2 mb-4">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={18} className={s <= Math.round(product.ratings.average) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
              ))}
              <span className="text-sm text-gray-600">({product.ratings.count} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-4xl font-bold text-green-700">${product.price.toFixed(2)}</span>
            {product.originalPrice && <>
              <span className="text-xl text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
              <span className="badge-orange">SAVE {discount}%</span>
            </>}
          </div>

          {/* Stock */}
          <p className={`text-sm font-medium mb-6 ${product.stock > 10 ? "text-green-600" : product.stock > 0 ? "text-orange-500" : "text-red-500"}`}>
            {product.stock > 10 ? `✅ In Stock (${product.stock} available)`
             : product.stock > 0 ? `⚠️ Low Stock — only ${product.stock} left!`
             : "❌ Out of Stock"}
          </p>

          {/* Add to Cart */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-2 text-gray-600 hover:bg-gray-100 text-lg font-bold">−</button>
                <span className="px-5 py-2 font-semibold text-gray-800 min-w-[3rem] text-center">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-4 py-2 text-gray-600 hover:bg-gray-100 text-lg font-bold">+</button>
              </div>
              <button onClick={handleAddToCart} className="btn-primary flex items-center gap-2 py-3 px-6 flex-1">
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag size={14} className="text-gray-400" />
              {product.tags.map(t => <span key={t} className="badge-green">{t}</span>)}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <h2 className="font-bold text-lg mb-3 text-gray-800">Product Description</h2>
        <p className="text-gray-600 leading-relaxed">{product.description}</p>
      </div>

      {/* AI Recommendations */}
      <RecommendationSection
        userId={user?._id}
        viewedProductIds={[product._id]}
        viewedProductNames={[product.name]}
        allProducts={allProducts}
      />
    </div>
  )
}
