from flask import Flask, jsonify
import pickle, pymongo, pandas as pd

app = Flask(__name__)
model = pickle.load(open("model.pkl", "rb"))

@app.route("/api/predict", methods=["GET"])
def predict():
    client = pymongo.MongoClient("mongodb://localhost:27017/")
    db = client["iot_dashboard"]
    collection = db["sensordatas"]

    data = pd.DataFrame(list(collection.find()))
    data["timestamp"] = pd.to_datetime(data["timestamp"])
    next_index = len(data)
    pred = model.predict([[next_index]])
    return jsonify({"predicted_temperature": float(pred[0])})

app.run(port=6000)
