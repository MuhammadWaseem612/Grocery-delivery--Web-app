import ProductCard from "./ProductCard"
import Loader from "../common/Loader"

export default function ProductGrid({ products, loading }) {
  if (loading) return <Loader text="Loading products..." />
  if (!products?.length) return (
    <div className="text-center py-16 text-gray-400">
      <p className="text-5xl mb-4">🛒</p>
      <p className="text-lg font-medium">No products found</p>
      <p className="text-sm mt-1">Try adjusting your search or filters</p>
    </div>
  )
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map(p => <ProductCard key={p._id} product={p} />)}
    </div>
  )
}
