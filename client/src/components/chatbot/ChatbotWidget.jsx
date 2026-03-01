import { useState, useRef, useEffect } from "react"
import { MessageCircle, X, Send, Bot } from "lucide-react"
import { aiService } from "../../services/aiService"

const WELCOME = "👋 Hi! I'm GroceryBot. Ask me about delivery, orders, products, or payment!"

export default function ChatbotWidget() {
  const [open,     setOpen]    = useState(false)
  const [messages, setMessages]= useState([{ role: "bot", text: WELCOME }])
  const [input,    setInput]   = useState("")
  const [loading,  setLoading] = useState(false)
  const bottomRef = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    setMessages(prev => [...prev, { role: "user", text }])
    setInput("")
    setLoading(true)

    try {
      const res = await aiService.chat(text)
      setMessages(prev => [...prev, { role: "bot", text: res.response }])
    } catch {
      setMessages(prev => [...prev, { role: "bot", text: "Sorry, I'm having trouble connecting. Please try again!" }])
    } finally { setLoading(false) }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const quickQuestions = ["Delivery time?", "Track my order", "Payment options", "Free delivery?"]

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 bg-green-600 hover:bg-green-700 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center z-50 transition-all hover:scale-110"
        title="Chat with GroceryBot"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 text-white px-4 py-3 flex items-center gap-3">
            <Bot size={22} />
            <div>
              <p className="font-semibold text-sm">GroceryBot 🤖</p>
              <p className="text-xs text-green-100">AI-powered assistant</p>
            </div>
            <button onClick={() => setOpen(false)} className="ml-auto hover:text-green-200"><X size={18} /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 max-h-80 min-h-[200px]">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm whitespace-pre-line
                  ${msg.role === "user"
                    ? "bg-green-600 text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-800 rounded-bl-sm"}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-3 py-2 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Questions */}
          <div className="px-3 py-2 border-t border-gray-100 flex gap-1 flex-wrap">
            {quickQuestions.map(q => (
              <button key={q} onClick={() => { setInput(q); setTimeout(sendMessage, 50) }}
                className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full hover:bg-green-100 transition-colors">
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading}
              className="bg-green-600 disabled:opacity-40 text-white p-2 rounded-lg hover:bg-green-700 transition-colors">
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
