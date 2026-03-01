import { useEffect, useState } from "react"
import { Plus, Edit, Trash2, Search, Package } from "lucide-react"
import { productService } from "../../services/productService"
import toast from "react-hot-toast"

export default function ManageProducts() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState("")
  const [showForm,   setShowForm]   = useState(false)
  const [editProduct,setEditProduct]= useState(null)
  const [saving,     setSaving]     = useState(false)

  const emptyForm = { name:"", description:"", price:"", originalPrice:"", category:"", stock:"", unit:"", brand:"", tags:"", isFeatured:false }
  const [form, setForm] = useState(emptyForm)

  const load = async () => {
    setLoading(true)
    try {
      const [prods, cats] = await Promise.all([
        productService.getProducts({ limit: 100 }),
        productService.getCategories()
      ])
      setProducts(prods.data)
      setCategories(cats.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openForm = (product = null) => {
    setEditProduct(product)
    setForm(product ? {
      name: product.name, description: product.description, price: product.price,
      originalPrice: product.originalPrice || "", category: product.category?._id || "",
      stock: product.stock, unit: product.unit, brand: product.brand || "",
      tags: product.tags?.join(", ") || "", isFeatured: product.isFeatured
    } : emptyForm)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = { ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) }
      if (editProduct) {
        await productService.updateProduct(editProduct._id, data)
        toast.success("Product updated!")
      } else {
        await productService.createProduct(data)
        toast.success("Product created!")
      }
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed")
    } finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"?`)) return
    try {
      await productService.deleteProduct(id)
      toast.success("Product deactivated")
      load()
    } catch { toast.error("Failed to delete") }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Package size={24} className="text-green-600"/>Products</h1>
        <button onClick={() => openForm()} className="btn-primary flex items-center gap-2"><Plus size={18}/>Add Product</button>
      </div>

      <div className="relative mb-5">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" placeholder="Search products..."/>
      </div>

      {/* Product Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Product","Category","Price","Stock","Status","Actions"].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Loading...</td></tr>
            ) : filtered.map(p => (
              <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.images?.[0]||"https://via.placeholder.com/40"} className="w-10 h-10 rounded-lg object-cover bg-gray-100"/>
                    <div>
                      <p className="font-medium text-gray-800 max-w-[180px] truncate">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.unit}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{p.category?.name}</td>
                <td className="px-4 py-3 font-semibold text-green-700">${p.price.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`font-medium ${p.stock === 0 ? "text-red-500" : p.stock < 10 ? "text-orange-500" : "text-gray-700"}`}>{p.stock}</span>
                </td>
                <td className="px-4 py-3">
                  {p.isFeatured && <span className="badge-orange mr-1">Featured</span>}
                  <span className={p.isActive ? "badge-green" : "bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full"}>
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openForm(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={15}/></button>
                  <button onClick={() => handleDelete(p._id, p.name)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={15}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">{editProduct ? "Edit Product" : "Add New Product"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name:"name",        label:"Product Name",  full:true  },
                  { name:"price",       label:"Price ($)",     type:"number" },
                  { name:"originalPrice",label:"Original Price",type:"number" },
                  { name:"stock",       label:"Stock Qty",     type:"number" },
                  { name:"unit",        label:"Unit (e.g. 1kg)" },
                  { name:"brand",       label:"Brand" },
                ].map(f => (
                  <div key={f.name} className={f.full ? "col-span-2" : ""}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                    <input name={f.name} type={f.type||"text"} value={form[f.name]} step={f.type==="number"?"0.01":undefined}
                      onChange={e => setForm(p => ({...p, [f.name]: e.target.value}))}
                      className="input-field text-sm" required={["name","price","stock","unit"].includes(f.name)}/>
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm(p => ({...p, category: e.target.value}))} className="input-field text-sm" required>
                    <option value="">Select category...</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tags (comma separated)</label>
                  <input value={form.tags} onChange={e => setForm(p => ({...p, tags: e.target.value}))} className="input-field text-sm" placeholder="fresh, organic, dairy"/>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                    className="input-field text-sm h-20 resize-none" required />
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="featured" checked={form.isFeatured} onChange={e => setForm(p => ({...p, isFeatured: e.target.checked}))} className="w-4 h-4 accent-green-600"/>
                  <label htmlFor="featured" className="text-sm text-gray-700">Mark as Featured Product</label>
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editProduct ? "Update Product" : "Create Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
