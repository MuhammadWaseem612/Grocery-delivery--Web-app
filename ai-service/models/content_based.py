"""
content_based.py — Layer 2: Content-Based Filtering
=====================================================
Recommends products SIMILAR to what the user has already bought/viewed.
Uses TF-IDF vectorization on product tags, categories, and names.

How it works:
  1. Build a text "profile" for each product using its tags + category + name
  2. Vectorize all profiles using TF-IDF (term frequency-inverse document frequency)
  3. Compute cosine similarity between products
  4. When a user views/buys product X → recommend products most similar to X

Why content-based?
  - Works for new users (only needs item metadata, not user history)
  - Very explainable: "Recommended because it matches your taste profile"
  - Good for niche/specific products
"""

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class ContentBasedRecommender:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.tfidf_matrix = None
        self.products = []
        self.is_fitted = False

    def _build_product_profile(self, product: dict) -> str:
        """
        Combine product attributes into a single text string for vectorization.
        Tags are repeated to give them higher weight in TF-IDF.
        """
        name     = product.get("name", "")
        category = product.get("category", "")
        tags     = " ".join(product.get("tags", []))
        # Repeat tags twice to boost their importance
        return f"{name} {category} {tags} {tags}"

    def fit(self, products: list):
        """
        Train the recommender on the product catalog.
        Must be called before get_recommendations().
        
        Args:
            products: List of product dicts with name, category, tags
        """
        if not products:
            return
        
        self.products = products
        profiles = [self._build_product_profile(p) for p in products]
        
        # TF-IDF matrix: rows=products, cols=unique words
        self.tfidf_matrix = self.vectorizer.fit_transform(profiles)
        self.is_fitted = True

    def get_recommendations(self, target_product_ids: list, top_n: int = 5) -> list:
        """
        Get content-similar products based on what user has interacted with.
        
        Args:
            target_product_ids: Product IDs user has viewed/bought
            top_n: Number of recommendations
        
        Returns:
            List of recommended product dicts
        """
        if not self.is_fitted or not target_product_ids:
            return self.products[:top_n]

        # Map product IDs to indices
        id_to_idx = {str(p["_id"]): i for i, p in enumerate(self.products)}
        target_indices = [id_to_idx[pid] for pid in target_product_ids if pid in id_to_idx]

        if not target_indices:
            return self.products[:top_n]

        # Average the TF-IDF vectors of all interacted products → user's "taste profile"
        user_profile = np.asarray(self.tfidf_matrix[target_indices].mean(axis=0))

        # Cosine similarity: 1.0 = identical, 0.0 = completely different
        similarities = cosine_similarity(user_profile, self.tfidf_matrix).flatten()

        # Exclude products already interacted with
        for idx in target_indices:
            similarities[idx] = -1

        # Get top N most similar products
        top_indices = similarities.argsort()[::-1][:top_n]
        return [self.products[i] for i in top_indices if similarities[i] > 0]

    def get_similar_products(self, product_id: str, top_n: int = 4) -> list:
        """
        Given a single product, find the most similar ones (for product detail page).
        """
        return self.get_recommendations([product_id], top_n)


# Singleton instance — loaded once when Flask app starts
recommender = ContentBasedRecommender()
