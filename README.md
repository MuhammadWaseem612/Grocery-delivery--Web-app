# 🛒 GroceryMart — Full-Stack Grocery Delivery App
### MERN Stack + AI Recommendations + Chatbot | Final Year Project

---

## 🚀 Getting Started (3 services to run)

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local or Atlas)

---

## 1️⃣ Backend (Express API — Port 5000)

```bash
cd server
npm install
cp .env.example .env          # Fill in MONGO_URI, JWT_SECRET, STRIPE key
npm run seed                  # Seed DB with 8 categories + 18 products + admin user
npm run dev                   # Start backend
```
**Admin login:** admin@grocery.com / admin123

---

## 2️⃣ AI Microservice (Flask — Port 8000)

```bash
cd ai-service
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py                  # Start AI service
```
Test it: `GET http://localhost:8000/health`

---

## 3️⃣ Frontend (React + Vite — Port 3000)

```bash
cd client
npm install
cp .env.example .env           # Add Google Maps API key + Stripe public key
npm run dev                    # Start frontend
```
Open: `http://localhost:3000`

---

## 📁 Project Structure

```
grocery-delivery-app/
├── server/         ← Node.js + Express backend
│   ├── config/     ← DB + Stripe
│   ├── controllers/← Business logic (auth, products, cart, orders, admin)
│   ├── middleware/ ← JWT auth, admin guard, error handler
│   ├── models/     ← 6 Mongoose schemas
│   ├── routes/     ← 6 route files (25+ endpoints)
│   └── utils/      ← JWT utils + DB seeder
│
├── ai-service/     ← Python Flask AI microservice
│   ├── models/     ← rule_based.py, content_based.py, collaborative.py
│   ├── chatbot/    ← intents.json + chatbot_engine.py
│   └── app.py      ← Flask app with /recommend + /chat endpoints
│
├── client/         ← React + Vite + Tailwind frontend
│   └── src/
│       ├── components/ ← Navbar, ProductCard, ChatbotWidget, etc.
│       ├── context/    ← AuthContext, CartContext
│       ├── pages/      ← Home, Products, Cart, Checkout, Orders, Admin
│       └── services/   ← API service layer
│
└── docs/           ← AI explanation, API docs, flow diagrams
```

---

## 🤖 AI Features

| Feature | Technology | File |
|---------|-----------|------|
| Rule-Based Recs | Keyword matching | `ai-service/models/rule_based.py` |
| Content-Based Recs | TF-IDF + Cosine Similarity | `ai-service/models/content_based.py` |
| Collaborative Filter | User-Item Matrix | `ai-service/models/collaborative.py` |
| Grocery Chatbot | Intent matching (NLP-ready) | `ai-service/chatbot/` |

---

## 💳 Payment Testing (Stripe Test Mode)

Use these test card numbers:
- **Success:** 4242 4242 4242 4242
- **Decline:** 4000 0000 0000 0002
- Expiry: any future date | CVV: any 3 digits

---

## 🔑 Environment Variables

### server/.env
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/grocery_db
JWT_SECRET=your_super_secret_32char_key
STRIPE_SECRET_KEY=sk_test_...
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:3000
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
VITE_AI_SERVICE_URL=http://localhost:8000
VITE_GOOGLE_MAPS_API_KEY=your_key_here
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

---

## 📊 Database Models

| Model | Purpose |
|-------|---------|
| User | Auth, addresses, role (user/admin) |
| Product | Catalog, stock, tags for AI |
| Category | Product grouping |
| Cart | Per-user shopping cart |
| Order | Orders with price snapshots, status history |
| UserBehavior | AI training data (view/cart/purchase scores) |

---

## 🎓 Viva Preparation

**Q: How does your AI work?**
→ 3 layers: Rule-based (keyword rules), Content-based (TF-IDF similarity), Collaborative (user-item matrix)

**Q: How is user behavior used for AI?**
→ Every interaction (view=1, add_to_cart=3, purchase=5) is logged to UserBehavior collection and fed to the Flask microservice

**Q: Why a separate Python service?**
→ Python has better ML libraries (scikit-learn, numpy, pandas). Microservice architecture allows independent scaling

**Q: What security measures are in place?**
→ JWT auth, bcrypt password hashing, rate limiting, helmet HTTP headers, role-based access control

---

## 📚 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Authentication | JWT + bcrypt |
| AI/ML | Python, Flask, scikit-learn, pandas |
| Payment | Stripe (test mode) + Cash on Delivery |
| State Management | React Context API |
