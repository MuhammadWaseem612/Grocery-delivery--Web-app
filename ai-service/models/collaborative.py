"""
collaborative.py — Layer 3: Collaborative Filtering (User-Based)
================================================================
"Users who are similar to you also bought these products."

How it works:
  1. Build a User-Item interaction matrix (rows=users, cols=products, values=scores)
  2. Find users most similar to the target user (cosine similarity)
  3. Recommend products those similar users bought but target user hasn't seen

Why collaborative?
  - Discovers serendipitous recommendations (items user wouldn't expect)
  - Gets better with more data over time
  - The most powerful layer — used by Amazon, Netflix, etc.

Limitation: Needs enough data (cold-start problem for new users)
"""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


class CollaborativeRecommender:
    def __init__(self):
        self.user_item_matrix = None
        self.user_ids = []
        self.product_ids = []
        self.is_fitted = False

    def fit(self, behaviors: list):
        """
        Build user-item interaction matrix from behavior logs.
        
        Args:
            behaviors: List of {user_id, product_id, score} dicts
        """
        if not behaviors:
            return

        self.user_ids    = list(set(b["user_id"]    for b in behaviors))
        self.product_ids = list(set(b["product_id"] for b in behaviors))

        user_idx    = {u: i for i, u in enumerate(self.user_ids)}
        product_idx = {p: i for i, p in enumerate(self.product_ids)}

        # Initialize matrix with zeros
        matrix = np.zeros((len(self.user_ids), len(self.product_ids)))

        # Fill in interaction scores
        for b in behaviors:
            u_i = user_idx.get(b["user_id"])
            p_i = product_idx.get(b["product_id"])
            if u_i is not None and p_i is not None:
                matrix[u_i][p_i] = max(matrix[u_i][p_i], b["score"])  # Keep highest score

        self.user_item_matrix = matrix
        self.is_fitted = True

    def get_recommendations(self, user_id: str, all_products: list, top_n: int = 5) -> list:
        """
        Find similar users and recommend their purchased products.
        
        Args:
            user_id: Target user's MongoDB ID
            all_products: Full product catalog
            top_n: Number of recommendations
        """
        if not self.is_fitted or user_id not in self.user_ids:
            # Cold-start: return popular products for new/unknown users
            return all_products[:top_n]

        user_idx = self.user_ids.index(user_id)
        user_vector = self.user_item_matrix[user_idx].reshape(1, -1)

        # Compute similarity between this user and all other users
        similarities = cosine_similarity(user_vector, self.user_item_matrix).flatten()
        similarities[user_idx] = -1  # Exclude self

        # Get top 10 most similar users
        similar_user_indices = similarities.argsort()[::-1][:10]

        # Products already seen by target user
        seen_product_indices = set(np.where(self.user_item_matrix[user_idx] > 0)[0])

        # Aggregate scores from similar users for unseen products
        product_scores = np.zeros(len(self.product_ids))
        for sim_idx in similar_user_indices:
            sim_weight = similarities[sim_idx]
            if sim_weight <= 0:
                continue
            product_scores += self.user_item_matrix[sim_idx] * sim_weight

        # Zero out already-seen products
        for idx in seen_product_indices:
            product_scores[idx] = 0

        # Map back to product IDs
        top_product_indices = product_scores.argsort()[::-1][:top_n]
        recommended_ids = [self.product_ids[i] for i in top_product_indices if product_scores[i] > 0]

        # Return matching products from catalog
        id_map = {str(p["_id"]): p for p in all_products}
        return [id_map[pid] for pid in recommended_ids if pid in id_map]


collaborative_recommender = CollaborativeRecommender()
