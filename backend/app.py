
from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

client = MongoClient("mongodb://localhost:27017/")
db = client["quiz_database"]
results_collection = db["quiz_results"]

@app.route('/')
def home():
    return jsonify({"message": "Quiz Backend is running!"})

@app.route('/test-db')
def test_db():
    try:
        client.admin.command('ping')
        return jsonify({"message": "MongoDB Connected Successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/save-result', methods=['POST'])
def save_result():
    from flask import request

    data = request.get_json()

    results_collection.insert_one({
        "score": data["score"],
        "total_questions": data["total_questions"]
    })

    return jsonify({"message": "Result saved successfully!"})


if __name__ == '__main__':
    app.run(debug=True, port=5000)
