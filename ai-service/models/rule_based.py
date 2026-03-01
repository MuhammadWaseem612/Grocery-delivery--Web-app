"""
rule_based.py — Layer 1: Rule-Based Recommendation Engine
=========================================================
The simplest recommendation layer. Uses handcrafted association rules
to suggest products that are commonly bought together.

These rules are based on domain knowledge:
  "If user bought MILK → recommend BREAD and EGGS"
  "If user bought RICE → recommend COOKING OIL"

Why use rule-based?
  - Explainable (professors love this)
  - Works for new users (no purchase history needed)
  - Fast — no computation required
"""

# Association rules: {product_name_keyword: [recommended_keywords]}
ASSOCIATION_RULES = {
    "milk":        ["bread", "eggs", "cheese", "yogurt", "butter"],
    "bread":       ["milk", "butter", "eggs", "cheese", "jam"],
    "eggs":        ["milk", "bread", "cheese", "butter", "spinach"],
    "rice":        ["cooking oil", "tomatoes", "onion", "spices", "lentils"],
    "cooking oil": ["rice", "flour", "spices", "tomatoes"],
    "pasta":       ["tomatoes", "cheese", "olive oil", "vegetables"],
    "oats":        ["milk", "bananas", "yogurt", "honey"],
    "bananas":     ["apples", "yogurt", "oats", "juice"],
    "yogurt":      ["bananas", "oats", "honey", "berries"],
    "juice":       ["water", "fruits", "yogurt"],
    "potatoes":    ["tomatoes", "cooking oil", "onion", "vegetables"],
    "tomatoes":    ["potatoes", "cooking oil", "cheese", "vegetables"],
    "cheese":      ["milk", "bread", "eggs", "crackers"],
    "spinach":     ["eggs", "tomatoes", "yogurt", "healthy"],
}


def get_rule_based_recommendations(product_names: list, all_products: list, top_n: int = 5) -> list:
    """
    Given a list of product names the user has interacted with,
    return recommended products based on association rules.
    
    Args:
        product_names: List of product names user has viewed/bought
        all_products: Full product catalog [{"_id", "name", "category", "price", ...}]
        top_n: Number of recommendations to return
    
    Returns:
        List of recommended product dicts
    """
    recommended_keywords = set()
    
    # Find matching rules for each product the user has interacted with
    for product_name in product_names:
        product_lower = product_name.lower()
        for rule_key, suggestions in ASSOCIATION_RULES.items():
            if rule_key in product_lower:
                recommended_keywords.update(suggestions)
    
    if not recommended_keywords:
        # Fallback: return first N products from catalog
        return all_products[:top_n]
    
    # Score each catalog product by how many keywords match
    scored = []
    for product in all_products:
        product_name_lower = product["name"].lower()
        score = sum(1 for kw in recommended_keywords if kw in product_name_lower)
        if score > 0:
            scored.append((score, product))
    
    # Sort by score descending, return top N
    scored.sort(key=lambda x: x[0], reverse=True)
    return [p for _, p in scored[:top_n]]


def explain_rule(product_name: str) -> str:
    """Returns a human-readable explanation for professors/viva."""
    for rule_key in ASSOCIATION_RULES:
        if rule_key in product_name.lower():
            return f"Rule: Users who buy '{product_name}' often also buy {ASSOCIATION_RULES[rule_key][:3]}"
    return f"No specific rule found for '{product_name}' — using popularity fallback"
