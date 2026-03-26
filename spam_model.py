# spam_model.py

# 1. Import libraries
import pandas as pd
import numpy as np
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib

# Download stopwords if not already
nltk.download('stopwords')

# 2. Load dataset
df = pd.read_csv('spam.csv', encoding='latin-1')[['v1', 'v2']]
df.columns = ['label', 'message']
df['label'] = df['label'].map({'spam': 1, 'ham': 0})

print(f"Dataset loaded: {df.shape[0]} rows")
print(df.head())

# 3. Preprocessing function
ps = PorterStemmer()
stop_words = set(stopwords.words('english'))

def preprocess(text):
    text = re.sub('[^a-zA-Z]', ' ', text)  # keep letters only
    text = text.lower()
    words = text.split()
    words = [ps.stem(word) for word in words if word not in stop_words]
    return ' '.join(words)

df['clean_text'] = df['message'].apply(preprocess)

# 4. Vectorize text (TF-IDF)
vectorizer = TfidfVectorizer(max_features=3000)
X = vectorizer.fit_transform(df['clean_text'])
y = df['label']

# 5. Split into train/test
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 6. Train model
model = LogisticRegression()
model.fit(X_train, y_train)

# 7. Evaluate model
y_pred = model.predict(X_test)
print("\n✅ Model Evaluation:")
print("Accuracy:", accuracy_score(y_test, y_pred))
print("Confusion Matrix:\n", confusion_matrix(y_test, y_pred))
print("Classification Report:\n", classification_report(y_test, y_pred))

# 8. Test with a sample message
sample = ["Congratulations! You’ve won a free vacation. Click to claim."]
sample_vec = vectorizer.transform(sample)
print("\nSample prediction:", model.predict(sample_vec))
print("→ Spam" if model.predict(sample_vec)[0] == 1 else "→ Not Spam")

# 9. Save model & vectorizer
joblib.dump(model, 'spam_detector.pkl')
joblib.dump(vectorizer, 'tfidf_vectorizer.pkl')

print("\n🎉 Model and vectorizer saved successfully!")
