# 📡 API Documentation

## Base URL
`http://localhost:5000/api`

## Authentication
Include JWT in the Authorization header:
```
Authorization: Bearer <your_token>
```

---

## Auth Endpoints

### POST /auth/register
```json
Body: { "name": "John", "email": "john@example.com", "password": "secret123", "phone": "+1234" }
Response: { "success": true, "token": "...", "user": {...} }
```

### POST /auth/login
```json
Body: { "email": "john@example.com", "password": "secret123" }
Response: { "success": true, "token": "...", "user": {...} }
```

---

## AI Service Endpoints (port 8000)

### POST /recommend
```json
Body: {
  "user_id": "mongo_id",
  "product_ids": ["id1", "id2"],
  "product_names": ["Milk", "Bread"],
  "all_products": [...],
  "top_n": 5
}
Response: {
  "success": true,
  "recommendations": [...],
  "layers_used": ["rule_based", "content_based"],
  "explanation": "..."
}
```

### POST /chat
```json
Body: { "message": "Where is my order?" }
Response: {
  "success": true,
  "response": "To track your order, go to My Account → Order History...",
  "intent": "order_status",
  "confidence": 0.8
}
```
