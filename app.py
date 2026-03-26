from flask import Flask, render_template, request
import joblib
import re
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# Initialize Flask app
app = Flask(__name__)

# Load saved model and vectorizer
model = joblib.load('spam_detector.pkl')
vectorizer = joblib.load('tfidf_vectorizer.pkl')

# Preprocessing function
ps = PorterStemmer()
stop_words = set(stopwords.words('english'))

def preprocess(text):
    text = re.sub('[^a-zA-Z]', ' ', text)
    text = text.lower()
    words = text.split()
    words = [ps.stem(word) for word in words if word not in stop_words]
    return ' '.join(words)

# Home page route
@app.route('/')
def home():
    return render_template('email.html', prediction=None,user_input='.')

# Prediction route
@app.route('/predict', methods=['POST'])
def predict():
    message = request.form['emailInput']
    clean_message = preprocess(message)
    message_vec = vectorizer.transform([clean_message])
    prediction = model.predict(message_vec)[0]
    result = "🚫 This email is likely SPAM!" if prediction == 1 else "✅ This email looks SAFE."

    return render_template('email.html', prediction=result, user_input=message)

if __name__ == '__main__':
    app.run(debug=True)
