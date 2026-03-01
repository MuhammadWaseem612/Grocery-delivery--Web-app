import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Store, Eye, EyeOff } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import toast from "react-hot-toast"

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form,      setForm]      = useState({ email: "", password: "" })
  const [showPass,  setShowPass]  = useState(false)
  const [loading,   setLoading]   = useState(false)

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await login(form.email, form.password)
      toast.success(`Welcome back, ${res.user.name}!`)
      navigate(res.user.role === "admin" ? "/admin" : "/")
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 text-green-600 font-bold text-2xl mb-2">
            <Store size={32} /> GroceryMart
          </div>
          <h1 className="text-xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              className="input-field" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input name="password" type={showPass ? "text" : "password"} value={form.password} onChange={handleChange}
                className="input-field pr-10" placeholder="••••••" required />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          No account? <Link to="/register" className="text-green-600 font-semibold hover:underline">Create one</Link>
        </div>

        {/* Demo credentials hint */}
        <div className="mt-6 p-3 bg-blue-50 rounded-lg text-xs text-blue-700">
          <strong>Demo Admin:</strong> admin@grocery.com / admin123
        </div>
      </div>
    </div>
  )
}
