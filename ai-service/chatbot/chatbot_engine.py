"""
chatbot_engine.py — Grocery Chatbot Engine
==========================================
Rule-based NLP chatbot using keyword/intent matching.
Architecture is designed to be swapped with OpenAI GPT later.

How it works:
  1. Load intents from intents.json
  2. Tokenize and clean user input
  3. Match input against intent patterns using keyword overlap
  4. Return a random response from the matched intent
  5. Falls back to "fallback" intent if no match found
"""

import json
import random
import re
import os


class GroceryChatbot:
    def __init__(self, intents_path: str = None):
        if intents_path is None:
            intents_path = os.path.join(os.path.dirname(__file__), "intents.json")
        
        with open(intents_path, "r") as f:
            data = json.load(f)
        
        self.intents = data["intents"]
        # Pre-process patterns for faster matching
        self.intent_map = {
            intent["tag"]: {
                "patterns": [self._tokenize(p) for p in intent["patterns"]],
                "responses": intent["responses"]
            }
            for intent in self.intents
        }
        print("✅ Chatbot loaded with", len(self.intents), "intents")

    def _tokenize(self, text: str) -> set:
        """Lowercase, remove punctuation, split into word set."""
        text = text.lower()
        text = re.sub(r"[^\w\s]", "", text)
        return set(text.split())

    def _calculate_match_score(self, user_tokens: set, pattern_tokens: set) -> float:
        """
        Jaccard similarity — measures overlap between user input and pattern.
        Score = |intersection| / |union|
        """
        if not pattern_tokens:
            return 0.0
        intersection = user_tokens & pattern_tokens
        union = user_tokens | pattern_tokens
        return len(intersection) / len(union)

    def get_response(self, user_message: str) -> dict:
        """
        Main method: takes user message, returns best matching response.
        
        Returns:
            {
                "response": str,
                "intent": str,
                "confidence": float
            }
        """
        user_tokens = self._tokenize(user_message)
        
        best_intent = "fallback"
        best_score = 0.0
        
        for tag, data in self.intent_map.items():
            if tag == "fallback":
                continue
            
            for pattern_tokens in data["patterns"]:
                score = self._calculate_match_score(user_tokens, pattern_tokens)
                if score > best_score:
                    best_score = score
                    best_intent = tag
        
        # Minimum confidence threshold — below this, use fallback
        CONFIDENCE_THRESHOLD = 0.15
        if best_score < CONFIDENCE_THRESHOLD:
            best_intent = "fallback"
        
        responses = self.intent_map[best_intent]["responses"]
        response_text = random.choice(responses)
        
        return {
            "response": response_text,
            "intent": best_intent,
            "confidence": round(best_score, 3)
        }


# Singleton — loaded once when Flask app starts
chatbot = GroceryChatbot()
