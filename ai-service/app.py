"""
app.py — Flask AI Microservice
================================
Provides AI-powered endpoints for the Grocery Delivery App.

Endpoints:
  POST /recommend  — Product recommendations (3-layer AI)
  POST /chat       — Grocery chatbot response
  GET  /health     — Service health check

Architecture:
  Layer 1: Rule-Based    (always runs — no data needed)
  Layer 2: Content-Based (runs if product catalog is provided)
  Layer 3: Collaborative (runs if user behavior data is provided)

The results from all layers are merged and deduplicated.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

from models.rule_based    import get_rule_based_recommendations
from models.content_based import ContentBasedRecommender
from models.collaborative import CollaborativeRecommender
from chatbot.chatbot_engine import GroceryChatbot

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# ── Initialize AI models (loaded once at startup) ─────────────────────────
content_recommender  = ContentBasedRecommender()
collab_recommender   = CollaborativeRecommender()
chatbot              = GroceryChatbot()

print("\n🤖 AI Microservice initialized")
print("   ✅ Rule-based recommender: ready")
print("   ✅ Content-based recommender: ready")
print("   ✅ Collaborative recommender: ready")
print("   ✅ Chatbot: ready\n")


# ── POST /recommend ────────────────────────────────────────────────────────
@app.route("/recommend", methods=["POST"])
def recommend():
    """
    3-Layer Product Recommendation API

    Request body:
    {
        "user_id": "mongo_user_id",
        "product_ids": ["id1", "id2"],        // Products user interacted with
        "product_names": ["Milk", "Bread"],    // For rule-based layer
        "all_products": [{...}, {...}],         // Full product catalog
        "behaviors": [                          // User behavior data for collab
            {"user_id": "...", "product_id": "...", "score": 5}
        ],
        "top_n": 5
    }
    
    Response:
    {
        "recommendations": [{product}, ...],
        "layers_used": ["rule_based", "content_based"],
        "explanation": "..."
    }
    """
    try:
        data         = request.get_json()
        user_id      = data.get("user_id", "")
        product_ids  = data.get("product_ids", [])
        product_names= data.get("product_names", [])
        all_products = data.get("all_products", [])
        behaviors    = data.get("behaviors", [])
        top_n        = data.get("top_n", 5)

        recommendations = []
        layers_used     = []

        # ── LAYER 1: Rule-Based ───────────────────────────────────────────
        # Fast, explainable — always runs
        if product_names and all_products:
            rule_recs = get_rule_based_recommendations(product_names, all_products, top_n)
            recommendations.extend(rule_recs)
            layers_used.append("rule_based")

        # ── LAYER 2: Content-Based ────────────────────────────────────────
        # Requires product catalog and interaction history
        if all_products and product_ids:
            content_recommender.fit(all_products)
            content_recs = content_recommender.get_recommendations(product_ids, top_n)
            recommendations.extend(content_recs)
            layers_used.append("content_based")

        # ── LAYER 3: Collaborative Filtering ─────────────────────────────
        # Requires behavior data — skipped if not enough data
        if behaviors and len(behaviors) >= 10 and user_id and all_products:
            collab_recommender.fit(behaviors)
            collab_recs = collab_recommender.get_recommendations(user_id, all_products, top_n)
            recommendations.extend(collab_recs)
            layers_used.append("collaborative")

        # ── Deduplicate + Limit ───────────────────────────────────────────
        seen_ids = set()
        unique_recs = []
        for product in recommendations:
            pid = str(product.get("_id", product.get("id", "")))
            if pid not in seen_ids and pid not in product_ids:
                seen_ids.add(pid)
                unique_recs.append(product)
                if len(unique_recs) >= top_n:
                    break

        # Build explanation for transparency
        explanation = f"Recommendations generated using: {', '.join(layers_used)}. " \
                      f"Found {len(unique_recs)} suggestions for user."

        return jsonify({
            "success": True,
            "recommendations": unique_recs,
            "layers_used": layers_used,
            "count": len(unique_recs),
            "explanation": explanation
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# ── POST /chat ─────────────────────────────────────────────────────────────
@app.route("/chat", methods=["POST"])
def chat():
    """
    Grocery Chatbot API
    
    Request: { "message": "Where is my order?" }
    Response: { "response": "...", "intent": "order_status", "confidence": 0.8 }
    """
    try:
        data    = request.get_json()
        message = data.get("message", "").strip()
        
        if not message:
            return jsonify({"success": False, "error": "Message is required"}), 400
        
        result = chatbot.get_response(message)
        return jsonify({"success": True, **result})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# ── GET /health ────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "service": "Grocery AI Microservice",
        "version": "1.0.0",
        "models": {
            "rule_based":    "ready",
            "content_based": "ready",
            "collaborative": "ready",
            "chatbot":       "ready"
        }
    })


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_ENV") == "development")
