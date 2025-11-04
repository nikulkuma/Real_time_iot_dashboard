import pandas as pd
from sklearn.linear_model import LinearRegression
import pickle, pymongo

# Connect to MongoDB
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["iot_dashboard"]
collection = db["sensordatas"]

# Load data
data = pd.DataFrame(list(collection.find()))
data["timestamp"] = pd.to_datetime(data["timestamp"])
data["time_index"] = range(len(data))

X = data[["time_index"]]
y = data["temperature"]

model = LinearRegression()
model.fit(X, y)

pickle.dump(model, open("model.pkl", "wb"))
print("✅ Model trained and saved as model.pkl")
