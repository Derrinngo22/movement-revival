from flask import Flask, jsonify, request, send_file
import base64
from db_func.db_create import insert_injury_data, get_data_body_part

app = Flask(__name__)

@app.route("/test")
def send_data():
    return jsonify({
        'injuryName': "Name of Injury",
        'symptoms': "Test Symptoms",
        'causes': "Test Causes"
    })

@app.route('/post', methods=['POST'])
def save_data():
    try:
        injury_name = request.form.get('injuryName')
        symptoms = request.form.get('symptoms')
        causes = request.form.get('causes')
        rehab = request.form.get('rehab')
        prevention = request.form.get('prevention')
        sports = request.form.get('sports')
        body_parts = request.form.get('bodyParts')
        image = request.files['image'].read()
        insert_injury_data([injury_name, symptoms, causes, image, rehab, prevention, sports, body_parts])

        data = {'message': 'Data processed successfully'}
        return jsonify(data)

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    # print("here")
    # image = request.json['image']
    # insert_injury_data(list(request.json.values()))
    
    # data = {'message': 'Data processed successfully'}
    # return jsonify(data)

@app.route('/get', methods=['GET'])
def get_data():
    body_part = request.args.get('bodyPart')
    data = get_data_body_part(body_part) # list of tuples, where every tuple is a row of data
    processed_data = []
    image_data = []
    for row in data:
        processed_data.append({
            "id" : row[0],
            "injuryName": row[1],
            "symptoms": row[2],
            "causes": row[3],
            "image": base64.b64encode(row[4]).decode('utf-8') if row[4] is not None else None,
            "sports": row[5],
            "rehab": row[6],
            "prevention": row[7],
            "bodyParts": row[8]
        })

    return jsonify(processed_data)


if __name__ == "__main__":
    app.run()