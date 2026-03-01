import { useEffect, useState } from "react"
import { Plus, Edit, Trash2, Layers } from "lucide-react"
import { productService } from "../../services/productService"
import toast from "react-hot-toast"

export default function ManageCategories() {
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showForm,   setShowForm]   = useState(false)
  const [editCat,    setEditCat]    = useState(null)
  const [form,       setForm]       = useState({ name:"", description:"" })
  const [saving,     setSaving]     = useState(false)

  const load = () => {
    setLoading(true)
    productService.getCategories().then(r => setCategories(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openForm = (cat = null) => {
    setEditCat(cat)
    setForm(cat ? { name: cat.name, description: cat.description || "" } : { name:"", description:"" })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editCat) {
        await productService.updateCategory(editCat._id, form)
        toast.success("Category updated!")
      } else {
        await productService.createCategory(form)
        toast.success("Category created!")
      }
      setShowForm(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || "Failed") }
    finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"? (Only works if no products use it)`)) return
    try {
      await productService.deleteCategory(id)
      toast.success("Category deleted")
      load()
    } catch (err) { toast.error(err.response?.data?.message || "Cannot delete") }
  }

  const EMOJIS = {"Dairy & Eggs":"🥛","Fruits":"🍎","Vegetables":"🥦","Bakery":"🍞","Beverages":"🧃","Snacks":"🍿","Cooking Essentials":"🫒","Rice & Grains":"🌾"}

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Layers size={24} className="text-green-600"/>Categories</h1>
        <button onClick={() => openForm()} className="btn-primary flex items-center gap-2"><Plus size={18}/>Add Category</button>
      </div>

      {loading ? <p className="text-center text-gray-400 py-10">Loading...</p> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat._id} className="card p-4 flex flex-col">
              <div className="text-4xl mb-2">{EMOJIS[cat.name] || "📦"}</div>
              <h3 className="font-bold text-gray-800">{cat.name}</h3>
              {cat.description && <p className="text-xs text-gray-400 mt-1 flex-1">{cat.description}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => openForm(cat)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50">
                  <Edit size={13}/> Edit
                </button>
                <button onClick={() => handleDelete(cat._id, cat.name)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs border border-red-200 text-red-500 rounded-lg hover:bg-red-50">
                  <Trash2 size={13}/> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">{editCat ? "Edit Category" : "Add Category"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
                <input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
                  className="input-field" placeholder="e.g. Dairy & Eggs" required/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                  className="input-field h-20 resize-none" placeholder="Short description..."/>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : editCat ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
