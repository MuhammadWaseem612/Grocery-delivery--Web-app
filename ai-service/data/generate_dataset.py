"""
generate_dataset.py — Generates synthetic user-behavior data for AI training
Run: python generate_dataset.py
Creates: sample_behaviors.csv for testing the recommendation engine
"""
import pandas as pd
import numpy as np
import random

# Seed for reproducibility
np.random.seed(42)
random.seed(42)

# Product catalog (mirrors seeder.js)
products = [
    {"id": "p01", "name": "Full Cream Milk 1L",   "category": "Dairy",    "price": 1.99, "tags": ["milk","dairy"]},
    {"id": "p02", "name": "Free Range Eggs 12pk", "category": "Dairy",    "price": 3.49, "tags": ["eggs","protein"]},
    {"id": "p03", "name": "Cheddar Cheese 500g",  "category": "Dairy",    "price": 4.99, "tags": ["cheese","dairy"]},
    {"id": "p04", "name": "Greek Yogurt 500g",    "category": "Dairy",    "price": 2.99, "tags": ["yogurt","healthy"]},
    {"id": "p05", "name": "Bananas 1kg",           "category": "Fruits",   "price": 1.49, "tags": ["banana","fruit"]},
    {"id": "p06", "name": "Red Apples 1kg",        "category": "Fruits",   "price": 2.49, "tags": ["apple","fruit"]},
    {"id": "p07", "name": "Oranges 1kg",           "category": "Fruits",   "price": 2.29, "tags": ["orange","vitamin-c"]},
    {"id": "p08", "name": "Tomatoes 500g",         "category": "Vegetables","price": 1.29,"tags": ["tomato","fresh"]},
    {"id": "p09", "name": "Spinach 250g",          "category": "Vegetables","price": 1.79,"tags": ["spinach","healthy"]},
    {"id": "p10", "name": "Potatoes 2kg",          "category": "Vegetables","price": 2.99,"tags": ["potato"]},
    {"id": "p11", "name": "White Bread 700g",      "category": "Bakery",   "price": 1.99, "tags": ["bread","wheat"]},
    {"id": "p12", "name": "Whole Wheat Bread",     "category": "Bakery",   "price": 2.49, "tags": ["bread","wholegrain"]},
    {"id": "p13", "name": "Orange Juice 1L",       "category": "Beverages","price": 2.99, "tags": ["juice","vitamin-c"]},
    {"id": "p14", "name": "Mineral Water 6pk",     "category": "Beverages","price": 3.49, "tags": ["water","healthy"]},
    {"id": "p15", "name": "Olive Oil 750ml",       "category": "Cooking",  "price": 6.99, "tags": ["oil","cooking"]},
    {"id": "p16", "name": "Sunflower Oil 1L",      "category": "Cooking",  "price": 3.49, "tags": ["oil","cooking"]},
    {"id": "p17", "name": "Basmati Rice 2kg",      "category": "Grains",   "price": 5.99, "tags": ["rice","staple"]},
    {"id": "p18", "name": "Rolled Oats 1kg",       "category": "Grains",   "price": 2.79, "tags": ["oats","healthy"]},
]

# Simulate 100 users with realistic shopping patterns
users = [f"user_{i:03d}" for i in range(1, 101)]
interaction_types = ["view", "add_to_cart", "purchase"]
weights = [0.6, 0.25, 0.15]  # Most interactions are views

# Realistic product affinities — e.g., milk buyers also buy bread/eggs
product_affinities = {
    "p01": ["p02", "p03", "p04", "p11"],  # Milk → Eggs, Cheese, Yogurt, Bread
    "p11": ["p01", "p02", "p03"],          # Bread → Milk, Eggs, Cheese
    "p17": ["p15", "p16", "p08"],          # Rice → Olive Oil, Sunflower Oil, Tomatoes
    "p15": ["p17", "p08", "p10"],          # Olive Oil → Rice, Tomatoes, Potatoes
    "p05": ["p06", "p07", "p13"],          # Bananas → Apples, Oranges, Juice
}

rows = []
for user in users:
    # Each user interacts with 5–15 products
    n_products = random.randint(5, 15)
    user_products = random.sample([p["id"] for p in products], min(n_products, len(products)))
    
    for product_id in user_products:
        interaction = random.choices(interaction_types, weights=weights)[0]
        score = {"view": 1, "add_to_cart": 3, "purchase": 5}[interaction]
        rows.append({"user_id": user, "product_id": product_id, "interaction": interaction, "score": score})
        
        # Add affinity-based recommendations
        if product_id in product_affinities and interaction == "purchase":
            for related_id in product_affinities[product_id][:2]:
                rows.append({
                    "user_id": user,
                    "product_id": related_id,
                    "interaction": random.choice(["view", "add_to_cart"]),
                    "score": random.choice([1, 3])
                })

df = pd.DataFrame(rows).drop_duplicates()
df.to_csv("sample_behaviors.csv", index=False)
print(f"✅ Generated {len(df)} behavior records for {len(users)} users and {len(products)} products")
print(df["interaction"].value_counts())
