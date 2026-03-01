# 🔄 System Flow Diagrams

## User Registration & Login Flow
```
User → POST /auth/register
         ↓
   Validate input (name, email, password)
         ↓
   Check if email exists in DB
         ↓
   Hash password (bcrypt, 12 rounds)
         ↓
   Save User to MongoDB
         ↓
   Generate JWT (userId + role, expires 30d)
         ↓
   Return { token, user } to client
```

## Order Placement Flow
```
User → POST /api/orders
         ↓
   Authenticate (JWT middleware)
         ↓
   Fetch cart from MongoDB
         ↓
   Validate all items have sufficient stock
         ↓
   Take price snapshots (freeze prices)
         ↓
   Create Order document in MongoDB
         ↓
   Deduct stock from each Product (atomic)
         ↓
   Log purchase in UserBehavior (score=5)
         ↓
   Clear the user's Cart
         ↓
   Return { success, order }
```

## AI Recommendation Flow
```
Frontend → GET product page / homepage
              ↓
   Collect: user_id, viewed_product_ids, product_names
              ↓
   POST to AI service (port 8000) /recommend
              ↓
   Layer 1: Rule-Based matching
              ↓
   Layer 2: TF-IDF → Cosine Similarity
              ↓
   Layer 3: User-Item Matrix → Collaborative
              ↓
   Merge + Deduplicate results
              ↓
   Return top 5-6 recommendations
              ↓
   Display in "Recommended For You" section
```

## Chatbot Flow
```
User types message → POST /chat
                          ↓
                   Tokenize + Clean input
                          ↓
                   Match against all intents
                          ↓
                   Jaccard Similarity scoring
                          ↓
                   Best match > 0.15 threshold?
                   YES → Return random response
                   NO  → Return fallback response
                          ↓
                   Show in chat widget
```
