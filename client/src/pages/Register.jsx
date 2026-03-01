import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Store } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import toast from "react-hot-toast"

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ name: "", email: "", password: "", phone: "" })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters")
    setLoading(true)
    try {
      const res = await register(form.name, form.email, form.password, form.phone)
      toast.success(`Welcome, ${res.user.name}! 🎉`)
      navigate("/")
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 text-green-600 font-bold text-2xl mb-2">
            <Store size={32} /> GroceryMart
          </div>
          <h1 className="text-xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-500 text-sm mt-1">Fresh groceries await you!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: "name",     type: "text",  label: "Full Name",    ph: "John Doe" },
            { name: "email",    type: "email", label: "Email Address",ph: "you@example.com" },
            { name: "phone",    type: "tel",   label: "Phone (opt.)", ph: "+1 234 567 8900" },
            { name: "password", type: "password",label:"Password",    ph: "Min. 6 characters" },
          ].map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input name={f.name} type={f.type} value={form[f.name]} onChange={handleChange}
                className="input-field" placeholder={f.ph} required={f.name !== "phone"} />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          Already registered? <Link to="/login" className="text-green-600 font-semibold hover:underline">Sign In</Link>
        </div>
      </div>
    </div>
  )
}
