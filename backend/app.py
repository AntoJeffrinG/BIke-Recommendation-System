import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from tavily import TavilyClient
from langchain_nvidia_ai_endpoints import ChatNVIDIA

# ----------------------------
# API KEYS
# ----------------------------

TAVILY_API_KEY = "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"
NVIDIA_API_KEY = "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"

os.environ["NVIDIA_API_KEY"] = NVIDIA_API_KEY

# ----------------------------
# LLM + TAVILY SETUP
# ----------------------------

llm = ChatNVIDIA(
    model="meta/llama-3.1-70b-instruct",
    temperature=0.3,
    max_completion_tokens=2048
)

tavily = TavilyClient(api_key=TAVILY_API_KEY)

# ----------------------------
# FLASK APP
# ----------------------------

app = Flask(__name__)
CORS(app)


def web_search(query):
    response = tavily.search(
        query=query,
        search_depth="advanced",
        max_results=8
    )
    return response["results"]


def web_image_search(bike_name):
    """Search for a bike image using Tavily."""
    try:
        response = tavily.search(
            query=f"{bike_name} motorcycle India",
            search_depth="basic",
            max_results=3,
            include_images=True
        )
        images = response.get("images", [])
        if images:
            return images[0] if isinstance(images[0], str) else images[0].get("url", "")
    except Exception:
        pass
    return ""


def build_query_from_answers(answers, additional_info):
    labels = [
        "Budget", "Bike Type", "Engine CC", "Mileage Priority",
        "Primary Usage", "Riding Style", "Preferred Look",
        "Brand Preference", "Seat Height", "Key Feature"
    ]
    parts = []
    for label, answer in zip(labels, answers):
        if answer:
            parts.append(f"{label}: {answer}")
    query = "\n".join(parts)
    if additional_info and additional_info.strip():
        query += f"\nAdditional preferences: {additional_info.strip()}"
    return query


def research_bikes(query_text):
    compress_prompt = f"""
Given these bike preferences:
{query_text}

Write a very short web search query (maximum 60 characters) to find matching bikes in India.
Only return the search query text, nothing else. No quotes.
"""
    short_query = llm.invoke(compress_prompt).content.strip().strip('"').strip("'")
    if len(short_query) > 150:
        short_query = short_query[:150]

    search_query = f"{short_query} bikewale zigwheels"
    if len(search_query) > 390:
        search_query = search_query[:390]

    results = web_search(search_query)
    return results


def rank_bikes(user_preferences, search_results):
    context = "\n".join([r["content"] for r in search_results])

    prompt = f"""
You are an expert bike recommendation assistant for India.

The user answered a questionnaire about their preferences:
{user_preferences}

Here is research data about bikes:
{context}

Recommend the TOP 5 best-matching bikes available in India.
Return ONLY a valid JSON array with exactly 5 objects. No extra text.

Each object must have these exact keys:
- "rank": integer 1-5
- "name": bike model name (string)
- "price": ex-showroom price in INR (string, e.g. "₹1.25 Lakh")
- "engine": engine displacement (string, e.g. "149.1cc")
- "power": max power (string, e.g. "17.2 bhp")
- "mileage": fuel efficiency (string, e.g. "45 km/l")
- "kerb_weight": weight (string, e.g. "139 kg")
- "type": bike category (string, e.g. "Sport", "Cruiser", "Commuter")
- "top_speed": estimated top speed (string, e.g. "130 km/h")
- "key_features": list of 3-4 standout features (list of strings)
- "why_recommended": one sentence why it fits the user (string)

Return ONLY the JSON array. No markdown, no explanation.
"""
    response = llm.invoke(prompt)
    return response.content


def parse_bike_json(raw_json):
    text = raw_json.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1]
        if text.endswith("```"):
            text = text[:-3].strip()
    try:
        bikes = json.loads(text)
        return bikes
    except json.JSONDecodeError:
        return None


# ----------------------------
# API ENDPOINTS
# ----------------------------

@app.route("/api/recommend", methods=["POST"])
def recommend():
    data = request.get_json()
    answers = data.get("answers", [])
    additional_info = data.get("additional_info", "")

    if len(answers) != 10:
        return jsonify({"error": "Please answer all 10 questions."}), 400

    for i, a in enumerate(answers):
        if not a:
            return jsonify({"error": f"Question {i+1} is not answered."}), 400

    query_text = build_query_from_answers(answers, additional_info)
    search_results = research_bikes(query_text)
    raw_json = rank_bikes(query_text, search_results)
    bikes = parse_bike_json(raw_json)

    if bikes is None:
        return jsonify({"error": "Failed to generate recommendations. Please try again."}), 500

    # Fetch images for each bike
    for bike in bikes:
        bike["image_url"] = web_image_search(bike.get("name", ""))

    return jsonify({"bikes": bikes})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=False, port=5001)
