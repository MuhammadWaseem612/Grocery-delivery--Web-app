import axios from "axios"

const AI_URL = import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:8000"

const aiApi = axios.create({ baseURL: AI_URL })

export const aiService = {
  // Get product recommendations for a user
  getRecommendations: async ({ userId, productIds, productNames, allProducts, behaviors }) => {
    try {
      const res = await aiApi.post("/recommend", {
        user_id:       userId,
        product_ids:   productIds,
        product_names: productNames,
        all_products:  allProducts,
        behaviors:     behaviors,
        top_n:         6
      })
      return res.data
    } catch {
      return { recommendations: [], layers_used: [] }
    }
  },

  // Send message to chatbot
  chat: async (message) => {
    const res = await aiApi.post("/chat", { message })
    return res.data
  }
}
