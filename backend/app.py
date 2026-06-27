import os
import random
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import datetime
from prolog_engine import PrologEngine

app = Flask(__name__)
# Enable CORS for all routes so frontend can connect
CORS(app)

# MongoDB config
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)
db = client["smarthome_db"]
usage_collection = db["usage_records"]

# Init Prolog
# Current directory is typically backend/ when running or root when using app.py via wrapper
pl_path = os.path.abspath(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "prolog", "rules.pl")
)
engine = PrologEngine(pl_path)


@app.route("/api/predict-energy", methods=["POST"])
def predict_energy():
    data = request.json
    ac_hours = data.get("ac_hours", 0)
    lights_hours = data.get("lights_hours", 0)
    appliance_hours = data.get("appliance_hours", 0)

    category = engine.predict_category(ac_hours, lights_hours, appliance_hours)
    return jsonify({"prediction_category": category})


@app.route("/api/get-suggestions", methods=["POST"])
def get_suggestions():
    data = request.json
    ac_hours = data.get("ac_hours", 0)
    lights_hours = data.get("lights_hours", 0)
    appliance_hours = data.get("appliance_hours", 0)
    weather = data.get("weather", "Sunny")
    time_of_day = data.get("time_of_day", "Day")

    suggestions = engine.get_suggestions(
        ac_hours, lights_hours, appliance_hours, weather, time_of_day
    )
    return jsonify({"suggestions": suggestions})


@app.route("/api/add-usage", methods=["POST"])
def add_usage():
    data = request.json

    ac_hours = data.get("ac_hours", 0)
    lights_hours = data.get("lights_hours", 0)
    appliance_hours = data.get("appliance_hours", 0)
    weather = data.get("weather", "Sunny")
    time_of_day = data.get("time_of_day", "Day")

    # Calculations
    energy_kwh = (ac_hours * 1.5) + (lights_hours * 0.1) + (appliance_hours * 1.0)
    cost = energy_kwh * 6

    # Eco Score Logic (Baseline max is 25kWh for 0 score)
    # Penalty of 4 points per kWh, starting from 100.
    eco_score = max(0, min(100, int(100 - (energy_kwh * 4))))

    doc = {
        "ac_hours": ac_hours,
        "lights_hours": lights_hours,
        "appliance_hours": appliance_hours,
        "weather": weather,
        "time_of_day": time_of_day,
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "energy_kwh": round(energy_kwh, 2),
        "cost": round(cost, 2),
        "eco_score": eco_score,
    }

    # Fetch AI analysis
    doc["prediction"] = engine.predict_category(
        ac_hours, lights_hours, appliance_hours
    )
    doc["suggestions"] = engine.get_suggestions(
        ac_hours, lights_hours, appliance_hours, weather, time_of_day
    )
    doc["alerts"] = engine.get_alerts(
        ac_hours, lights_hours, appliance_hours, weather, time_of_day
    )

    usage_collection.insert_one(doc)
    doc["_id"] = str(doc["_id"])  # stringify objectId for JSON dump

    return jsonify({"status": "success", "data": doc}), 201


@app.route("/api/get-history", methods=["GET"])
def get_history():
    records = list(usage_collection.find().sort("timestamp", -1).limit(50))
    for r in records:
        r["_id"] = str(r["_id"])
    return jsonify({"history": records})


@app.route("/api/predict-tomorrow", methods=["GET"])
def predict_tomorrow():
    # Simple algorithm: average last 5 records
    records = list(usage_collection.find().sort("timestamp", -1).limit(5))
    if not records:
        return jsonify({"prediction_tomorrow": "Need more data", "forecast": "Sunny"})

    avg_ac = sum(r["ac_hours"] for r in records) / len(records)
    avg_lights = sum(r["lights_hours"] for r in records) / len(records)
    avg_app = sum(r["appliance_hours"] for r in records) / len(records)

    # We could hook to an external API, but let's statically forecast 'Sunny' or alternate
    forecast = random.choice(["Sunny", "Cloudy", "Cold", "Rainy"])

    cat = engine.predict_tomorrow(avg_ac, avg_lights, avg_app, forecast)

    return jsonify(
        {
            "prediction_category": cat,
            "forecast": forecast,
            "avg_ac": round(avg_ac, 2),
            "avg_lights": round(avg_lights, 2),
            "avg_appliance": round(avg_app, 2),
        }
    )


@app.route("/api/delete-log/<id>", methods=["DELETE"])
def delete_log(id):
    try:
        from bson.objectid import ObjectId

        res = usage_collection.delete_one({"_id": ObjectId(id)})
        if res.deleted_count > 0:
            return jsonify({"status": "success", "message": "Log deleted successfully"}), 200
        return jsonify({"status": "error", "message": "Log not found"}), 404
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


@app.route("/api/delete-multiple-logs", methods=["POST"])
def delete_multiple_logs():
    try:
        from bson.objectid import ObjectId

        data = request.json
        ids = data.get("ids", [])
        if not ids:
            return jsonify({"status": "error", "message": "No IDs provided"}), 400

        object_ids = [ObjectId(oid) for oid in ids]
        res = usage_collection.delete_many({"_id": {"$in": object_ids}})
        return (
            jsonify(
                {
                    "status": "success",
                    "message": f"{res.deleted_count} logs deleted successfully",
                }
            ),
            200,
        )
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


@app.route("/api/delete-all-logs", methods=["DELETE"])
def delete_all_logs():
    try:
        res = usage_collection.delete_many({})
        return (
            jsonify(
                {
                    "status": "success",
                    "message": "All logs deleted permanently",
                    "count": res.deleted_count,
                }
            ),
            200,
        )
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


if __name__ == "__main__":
    print("Starting Flask Backend...")
    app.run(debug=True, port=5000)
