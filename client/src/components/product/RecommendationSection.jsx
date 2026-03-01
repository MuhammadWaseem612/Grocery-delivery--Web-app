import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"
import ProductCard from "./ProductCard"
import { aiService } from "../../services/aiService"

export default function RecommendationSection({ userId, viewedProductIds, viewedProductNames, allProducts }) {
  const [recommendations, setRecommendations] = useState([])
  const [layersUsed,      setLayersUsed]      = useState([])
  const [loading,         setLoading]          = useState(false)

  useEffect(() => {
    if (!allProducts?.length) return
    const fetchRecs = async () => {
      setLoading(true)
      try {
        const res = await aiService.getRecommendations({
          userId,
          productIds:   viewedProductIds,
          productNames: viewedProductNames,
          allProducts,
        })
        setRecommendations(res.recommendations || [])
        setLayersUsed(res.layers_used || [])
      } finally { setLoading(false) }
    }
    fetchRecs()
  }, [userId, JSON.stringify(viewedProductIds), allProducts?.length])

  if (loading || !recommendations.length) return null

  return (
    <section className="mt-12">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles size={22} className="text-orange-500" />
        <h2 className="text-xl font-bold text-gray-800">Recommended For You</h2>
        <div className="flex gap-1 ml-2">
          {layersUsed.map(l => (
            <span key={l} className="badge-orange capitalize text-xs">{l.replace("_", " ")}</span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {recommendations.slice(0, 6).map((p, i) => <ProductCard key={p._id || i} product={p} />)}
      </div>
    </section>
  )
}
