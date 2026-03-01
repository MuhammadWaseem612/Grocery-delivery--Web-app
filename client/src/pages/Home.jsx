import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ShoppingBag, Truck, Shield, Star, ChevronRight } from "lucide-react"
import ProductCard from "../components/product/ProductCard"
import Loader from "../components/common/Loader"
import RecommendationSection from "../components/product/RecommendationSection"
import { productService } from "../services/productService"
import { useAuth } from "../hooks/useAuth"

export default function Home() {
  const { user } = useAuth()
  const [featured,   setFeatured]   = useState([])
  const [categories, setCategories] = useState([])
  const [allProducts,setAllProducts]= useState([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [feat, cats, all] = await Promise.all([
          productService.getFeatured(),
          productService.getCategories(),
          productService.getProducts({ limit: 50 })
        ])
        setFeatured(feat.data)
        setCategories(cats.data)
        setAllProducts(all.data)
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const features = [
    { icon: <Truck size={28} className="text-green-600" />,   title: "Fast Delivery",      desc: "Get your groceries within 2-3 days" },
    { icon: <Shield size={28} className="text-green-600" />,  title: "Quality Guaranteed", desc: "Fresh products from trusted suppliers" },
    { icon: <ShoppingBag size={28} className="text-green-600"/>,title: "Wide Selection",   desc: "200+ fresh grocery products available" },
    { icon: <Star size={28} className="text-green-600" />,    title: "Best Prices",         desc: "Competitive prices and weekly deals" },
  ]

  if (loading) return <Loader size="lg" text="Loading..." />

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-2xl text-white p-8 md:p-12 mb-10 relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-3">Fresh Groceries,<br/>Delivered to You 🥦</h1>
          <p className="text-green-100 text-lg mb-6">Order before 12PM for same-day dispatch. Free delivery on orders over $50!</p>
          <div className="flex gap-3 flex-wrap">
            <Link to="/products" className="bg-white text-green-700 font-bold px-6 py-3 rounded-xl hover:bg-green-50 transition-colors inline-flex items-center gap-2">
              Shop Now <ChevronRight size={18} />
            </Link>
            {!user && (
              <Link to="/register" className="border-2 border-white text-white font-bold px-6 py-3 rounded-xl hover:bg-white hover:text-green-700 transition-colors">
                Sign Up Free
              </Link>
            )}
          </div>
        </div>
        <div className="absolute right-0 bottom-0 text-[160px] opacity-10 select-none">🛒</div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {features.map(f => (
          <div key={f.title} className="card p-4 text-center">
            <div className="flex justify-center mb-2">{f.icon}</div>
            <h3 className="font-semibold text-gray-800 text-sm">{f.title}</h3>
            <p className="text-gray-500 text-xs mt-1">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Categories */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-800">Shop by Category</h2>
          <Link to="/products" className="text-green-600 text-sm font-medium hover:underline flex items-center gap-1">
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {categories.slice(0, 8).map(cat => (
            <Link key={cat._id} to={`/products?category=${cat._id}`}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-gray-100 hover:border-green-300 hover:shadow-sm transition-all group">
              <span className="text-3xl">
                {{"Dairy & Eggs":"🥛","Fruits":"🍎","Vegetables":"🥦","Bakery":"🍞",
                  "Beverages":"🧃","Snacks":"🍿","Cooking Essentials":"🫒","Rice & Grains":"🌾"}[cat.name] || "🛒"}
              </span>
              <span className="text-xs font-medium text-gray-600 text-center leading-tight group-hover:text-green-600">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-800">⭐ Featured Products</h2>
          <Link to="/products?featured=true" className="text-green-600 text-sm font-medium hover:underline flex items-center gap-1">
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {featured.slice(0, 10).map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* AI Recommendations (only if logged in) */}
      {user && featured.length > 0 && (
        <RecommendationSection
          userId={user._id}
          viewedProductIds={featured.slice(0, 3).map(p => p._id)}
          viewedProductNames={featured.slice(0, 3).map(p => p.name)}
          allProducts={allProducts}
        />
      )}

      {/* Promo Banner */}
      <div className="mt-10 bg-orange-50 border border-orange-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-orange-700">🎉 Free Delivery Offer!</h3>
          <p className="text-orange-600 text-sm mt-1">Order groceries worth $50 or more and get FREE delivery. Limited time!</p>
        </div>
        <Link to="/products" className="btn-secondary whitespace-nowrap">Shop & Save</Link>
      </div>
    </div>
  )
}
