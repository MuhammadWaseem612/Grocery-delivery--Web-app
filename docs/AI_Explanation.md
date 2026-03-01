# 🤖 AI Recommendation System — Explained Simply (Viva Guide)

## Overview
The Grocery AI Recommendation System uses **3 layers** to predict what products a user might want to buy.

---

## Layer 1: Rule-Based Recommendations
**What it is:** Handcrafted "if-this-then-that" rules based on domain knowledge.

**How it works:**
- We define association rules: `"milk" → ["bread", "eggs", "cheese"]`
- When a user views/buys milk, we recommend bread and eggs
- Uses keyword matching between product names and rule keys

**Example:**
```
User buys: "Full Cream Milk 1L"
Rule match: milk → [bread, eggs, cheese, yogurt]
Output: Recommends "White Bread 700g", "Free Range Eggs 12pk"
```

**Why we use it:**
- Works immediately — no training data needed
- Fully explainable (important for trust)
- Fast — no computation required

---

## Layer 2: Content-Based Filtering
**What it is:** Recommends products *similar* to what the user has already interacted with.

**How it works:**
1. Every product gets a text "profile" from its name + category + tags
   - Example: `"Full Cream Milk 1L Dairy & Eggs milk dairy fresh milk dairy"`
2. We use **TF-IDF** to convert these text profiles into numerical vectors
   - TF-IDF = Term Frequency × Inverse Document Frequency
   - Words that appear often in one product but not others get higher scores
3. We use **Cosine Similarity** to measure how similar two product vectors are
   - 1.0 = identical, 0.0 = completely different
4. We average the vectors of all products the user has interacted with → user's "taste profile"
5. We find products with the highest cosine similarity to that profile

**Example:**
```
User views: "Bananas 1kg" (tags: fruit, banana)
Content profile: "Bananas 1kg Fruits fruit banana fruit banana"
Similar products: Apples (fruit), Oranges (fruit, vitamin-c), Orange Juice (juice, vitamin-c)
```

**Why we use it:**
- Doesn't need user history from others — works for new users
- Transparent: we can explain WHY a product was recommended
- Gets better as we add more product metadata (tags, descriptions)

---

## Layer 3: Collaborative Filtering
**What it is:** "Users who are similar to you also bought these products."

**How it works:**
1. Build a **User-Item Matrix**: rows=users, columns=products, values=interaction scores
   - Scores: view=1, click=2, add_to_cart=3, wishlist=4, purchase=5
2. Calculate **Cosine Similarity** between all users
3. Find the top 10 most similar users to our target user
4. Recommend products that similar users purchased but target user hasn't seen
5. Weight recommendations by similarity score

**Example:**
```
User A bought: Milk, Eggs, Bread, Cheese
User B bought: Milk, Eggs, Yogurt           ← similar to User A
User A hasn't bought: Yogurt

Recommendation for User A: Yogurt (because similar User B bought it)
```

**Why we use it:**
- Discovers unexpected recommendations
- Gets smarter as more users shop
- Powers Amazon's "Customers also bought" feature

---

## How the 3 Layers Work Together
```
User Request → /recommend API
                    ↓
         [Layer 1] Rule-Based     → Quick, explainable recs
                    +
         [Layer 2] Content-Based  → Similar product recs
                    +
         [Layer 3] Collaborative  → Social proof recs
                    ↓
            Merge + Deduplicate
                    ↓
         Return Top 5 Recommendations
```

---

## Evaluation Metrics (for viva)
- **Precision@K**: Of the top K recommendations, how many did the user actually buy?
- **Recall@K**: Of all items user bought, how many were in the top K recommendations?
- **RMSE**: Root Mean Square Error for rating prediction accuracy
- **Coverage**: % of catalog that can be recommended
- **Diversity**: How varied the recommendations are

---

## Future Enhancements
1. **Deep Learning**: Use neural collaborative filtering (NCF) with embeddings
2. **Real-time updates**: Stream behavior data via WebSockets for instant recommendations
3. **OpenAI Integration**: Use GPT-4 to explain recommendations in natural language
4. **A/B Testing**: Compare algorithm performance with real users
5. **Seasonal awareness**: Weight recommendations by time of year (e.g., BBQ items in summer)
6. **Price sensitivity**: Factor in user's typical price range when recommending
