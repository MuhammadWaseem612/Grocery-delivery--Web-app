import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "react-router-dom"
import { Search, SlidersHorizontal, X } from "lucide-react"
import ProductGrid from "../components/product/ProductGrid"
import { productService } from "../services/productService"

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products,    setProducts]    = useState([])
  const [categories,  setCategories]  = useState([])
  const [pagination,  setPagination]  = useState({})
  const [loading,     setLoading]     = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    search:   searchParams.get("search")   || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort:     searchParams.get("sort")     || "",
    featured: searchParams.get("featured") || "",
    page: 1
  })

  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      // Remove empty filters
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== ""))
      const res = await productService.getProducts(params)
      setProducts(res.data)
      setPagination(res.pagination)
    } finally { setLoading(false) }
  }, [filters])

  useEffect(() => { loadProducts() }, [loadProducts])
  useEffect(() => { productService.getCategories().then(r => setCategories(r.data)) }, [])

  const updateFilter = (key, value) => {
    setFilters(p => ({ ...p, [key]: value, page: 1 }))
    setSearchParams(p => { value ? p.set(key, value) : p.delete(key); return p })
  }

  const clearFilters = () => {
    setFilters({ search:"",category:"",minPrice:"",maxPrice:"",sort:"",featured:"",page:1 })
    setSearchParams({})
  }

  const sortOptions = [
    { value: "", label: "Relevance" },
    { value: "price_asc",  label: "Price: Low → High" },
    { value: "price_desc", label: "Price: High → Low" },
    { value: "newest",     label: "Newest First" },
    { value: "rating",     label: "Top Rated" },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={filters.search} onChange={e => updateFilter("search", e.target.value)}
            className="input-field pl-10" placeholder="Search groceries (e.g. milk, bread, apples)..." />
        </div>
        <select value={filters.sort} onChange={e => updateFilter("sort", e.target.value)}
          className="input-field sm:w-48">
          {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={() => setShowFilters(!showFilters)}
          className="btn-outline flex items-center gap-2 whitespace-nowrap">
          <SlidersHorizontal size={16} /> Filters
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={filters.category} onChange={e => updateFilter("category", e.target.value)} className="input-field">
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Price ($)</label>
            <input type="number" value={filters.minPrice} onChange={e => updateFilter("minPrice", e.target.value)}
              className="input-field" placeholder="0" min="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Price ($)</label>
            <input type="number" value={filters.maxPrice} onChange={e => updateFilter("maxPrice", e.target.value)}
              className="input-field" placeholder="100" min="0" />
          </div>
          <button onClick={clearFilters} className="flex items-center gap-1 text-red-500 text-sm hover:underline sm:col-span-3">
            <X size={14} /> Clear all filters
          </button>
        </div>
      )}

      {/* Category chips */}
      <div className="flex gap-2 flex-wrap mb-6">
        <button onClick={() => updateFilter("category", "")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${!filters.category ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
          All
        </button>
        {categories.map(c => (
          <button key={c._id} onClick={() => updateFilter("category", filters.category === c._id ? "" : c._id)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${filters.category === c._id ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            {c.name}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!loading && <p className="text-sm text-gray-500 mb-4">{pagination.totalProducts || 0} products found</p>}

      <ProductGrid products={products} loading={loading} />

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button disabled={!pagination.hasPrevPage}
            onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
            className="btn-outline py-1 px-4 disabled:opacity-40">← Prev</button>
          <span className="flex items-center text-sm text-gray-600 px-3">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button disabled={!pagination.hasNextPage}
            onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
            className="btn-outline py-1 px-4 disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  )
}
