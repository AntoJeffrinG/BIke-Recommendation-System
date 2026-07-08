import os
import json
import time
from app import build_query_from_answers, research_bikes, rank_bikes, parse_bike_json

# Test Personas (Answers to the 10 questions)
TEST_PERSONAS = [
    {
        "name": "Budget City Commuter",
        "answers": ["₹1 Lakh - ₹1.5 Lakh", "Commuter", "110cc - 125cc", "High Mileage", "City Commute", "Relaxed", "Simple/Classic", "No Preference", "790mm", "Fuel Efficiency"],
        "additional_info": "I want a bike for daily office use in heavy traffic.",
        "expected_price_max": 150000,
        "expected_type": "Commuter"
    },
    {
        "name": "Premium Weekend Cruiser",
        "answers": ["₹3 Lakh - ₹5 Lakh", "Cruiser", "350cc - 650cc", "Performance over Mileage", "Long Touring", "Relaxed", "Retro/Vintage", "Royal Enfield", "800mm", "Torque"],
        "additional_info": "Looking for a powerful cruiser for highway trips.",
        "expected_price_max": 500000,
        "expected_type": "Cruiser"
    },
    {
        "name": "Entry Level Sport",
        "answers": ["₹1.5 Lakh - ₹2.5 Lakh", "Sport", "150cc - 250cc", "Balanced", "College/Fun", "Leaning Forward", "Aggressive/Sporty", "Yamaha", "810mm", "Quick Acceleration"],
        "additional_info": "Want a stylish bike for college.",
        "expected_price_max": 250000,
        "expected_type": "Sport"
    }
]

def extract_price(price_str):
    """Helper to convert string like '₹1.25 Lakh' to integer."""
    try:
        clean = price_str.replace("₹", "").replace(",", "").lower()
        if "lakh" in clean:
            num = float(clean.replace("lakh", "").strip())
            return int(num * 100000)
        return int(clean.strip())
    except:
        return 0

def evaluate_performance():
    print("🚀 Starting AI Recommendation Quality Evaluation...\n")
    print("-" * 60)
    
    total_score = 0
    results_summary = []

    for persona in TEST_PERSONAS:
        print(f"Testing Persona: {persona['name']}...")
        start_time = time.time()
        
        # 1. Run the recommendation logic
        query_text = build_query_from_answers(persona["answers"], persona["additional_info"])
        search_results = research_bikes(query_text)
        raw_json = rank_bikes(query_text, search_results)
        bikes = parse_bike_json(raw_json)
        
        latency = time.time() - start_time
        
        if not bikes:
            print(f"❌ Failed to get results for {persona['name']}")
            continue

        # 2. Calculate Metrics
        budget_matches = 0
        type_matches = 0
        
        for bike in bikes:
            price_val = extract_price(bike.get("price", "0"))
            # Budget Adherence (within 10% margin of error for ex-showroom vs on-road)
            if price_val <= persona["expected_price_max"] * 1.1:
                budget_matches += 1
            
            # Type Match (Sub-string check)
            if persona["expected_type"].lower() in bike.get("type", "").lower():
                type_matches += 1

        # Scoring
        budget_rate = (budget_matches / 5) * 100
        type_rate = (type_matches / 5) * 100
        persona_score = (budget_rate + type_rate) / 2
        
        results_summary.append({
            "persona": persona["name"],
            "latency": f"{latency:.2f}s",
            "budget_adherence": f"{budget_rate}%",
            "type_match": f"{type_rate}%",
            "score": persona_score
        })
        
        print(f"✅ Completed in {latency:.2f}s | Score: {persona_score}%\n")

    # Final Report
    print("-" * 60)
    print(f"{'Persona':<25} | {'Latency':<10} | {'Budget':<10} | {'Type':<10} | {'Score'}")
    print("-" * 60)
    for r in results_summary:
        print(f"{r['persona']:<25} | {r['latency']:<10} | {r['budget_adherence']:<10} | {r['type_match']:<10} | {r['score']}%")
    
    avg_score = sum([r['score'] for r in results_summary]) / len(results_summary)
    print("-" * 60)
    print(f"OVERALL QUALITY SCORE: {avg_score:.2f}%")

if __name__ == "__main__":
    evaluate_performance()
