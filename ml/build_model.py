import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Synthetic dataset that matches the feature names used by the app.
features = []
labels = []

boards = ['CBSE', 'TN_STATE_BOARD']
streams = ['PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE']
careers = [
    'B.Tech / B.E. — Computer Science & IT',
    'B.Tech / B.E. — Electronics & Communication',
    'BCA — Computer Applications',
    'B.Sc. Computer Science',
    'MBBS',
    'B.Com — Commerce',
    'BA — Arts & Humanities',
]

for i in range(220):
    board = boards[i % len(boards)]
    stream = streams[i % len(streams)]
    english = np.random.randint(40, 95)
    physics = np.random.randint(35, 95)
    chemistry = np.random.randint(35, 95)
    mathematics = np.random.randint(30, 95)
    computer_science = np.random.randint(30, 95)
    biology = np.random.randint(30, 95)
    tamil_regional_language = np.random.randint(40, 95)
    economics = np.random.randint(35, 95)
    accountancy = np.random.randint(35, 95)
    business_studies = np.random.randint(35, 95)
    history = np.random.randint(35, 95)
    commerce = np.random.randint(35, 95)
    problem_solving = np.random.randint(1, 6)
    communication = np.random.randint(1, 6)

    q = [np.random.randint(1, 6) for _ in range(15)]
    career = careers[(i + board.count('C')) % len(careers)]

    features.append([
        board,
        stream,
        english,
        physics,
        chemistry,
        mathematics,
        computer_science,
        biology,
        tamil_regional_language,
        economics,
        accountancy,
        business_studies,
        history,
        commerce,
        problem_solving,
        communication,
        *q,
    ])
    labels.append(career)

feature_names = [
    'board', 'stream', 'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
    'biology', 'tamil_regional_language', 'economics', 'accountancy', 'business_studies', 'history', 'commerce',
    'problem_solving', 'communication',
    'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'q14', 'q15'
]

# Create encoded feature matrix.
board_encoder = LabelEncoder()
stream_encoder = LabelEncoder()
label_encoder = LabelEncoder()

encoded_features = []
for row in features:
    board_value = board_encoder.fit_transform([row[0]])[0]
    stream_value = stream_encoder.fit_transform([row[1]])[0]
    numeric_values = row[2:]
    encoded_features.append([board_value, stream_value, *numeric_values])

# Fit label encoder
label_encoder.fit(labels)

X = np.array(encoded_features, dtype=float)
y = label_encoder.transform(labels)

model = RandomForestClassifier(n_estimators=120, random_state=42)
model.fit(X, y)
model.feature_names_in_ = np.array(feature_names, dtype=object)

joblib.dump(model, os.path.join(BASE_DIR, 'career_model.joblib'))
joblib.dump(label_encoder, os.path.join(BASE_DIR, 'label_encoder.joblib'))
joblib.dump(board_encoder, os.path.join(BASE_DIR, 'board_encoder.joblib'))
joblib.dump(stream_encoder, os.path.join(BASE_DIR, 'stream_encoder.joblib'))

print('Model artifacts saved to', BASE_DIR)