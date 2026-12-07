<div align="center">

# 🧠 Student Mental Health Score Predictor

### *How is social media shaping a student's wellbeing?*

🐍 **Python** · ⚡ **FastAPI** · 🧪 **scikit-learn** · 🐼 **Pandas** · 🌐 **HTML / CSS / JS**

📈 **R² = 0.877** · 🎯 **MAE = 0.347** · 👩‍🎓 **5,000 students**

**A machine learning web app that estimates a student's mental health score (≈ 3 – 10, higher = better) from their social media usage and daily lifestyle habits.**

</div>

> ⚠️ **Disclaimer:** This is an educational project. The output is a statistical estimate, **not a medical diagnosis**. If you are worried about someone's wellbeing, please talk to a counsellor or doctor.

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🗂️ Project Structure](#️-project-structure)
- [📊 Dataset](#-dataset)
- [🤖 Model](#-model)
- [🚀 Getting Started](#-getting-started)
- [🔌 API Reference](#-api-reference)
- [🎨 Score Bands](#-score-bands)
- [🛠️ Tech Stack](#️-tech-stack)
- [🔮 Future Improvements](#-future-improvements)

---

## ✨ Features

| | Feature |
|---|---|
| 🎯 | Predicts a mental health score from **12 input features** |
| 🎨 | Responsive UI with dark-mode support and an **animated gauge** |
| 🛡️ | Client-side + server-side validation (Pydantic) |
| ⚡ | Fast REST API with auto-generated Swagger docs |
| 📦 | Preprocessing + model saved as **one scikit-learn pipeline** |

---

## 🏗️ Architecture

How a prediction travels from the browser to the model and back:

```mermaid
flowchart LR
    A["👩‍🎓 User<br/>fills the form"]:::user --> B["🌐 Frontend<br/>HTML · CSS · JS"]:::front
    B -- "POST /predict<br/>(JSON)" --> C["⚡ FastAPI<br/>Pydantic validation"]:::api
    C --> D["🔧 Preprocessing<br/>Pipeline"]:::prep
    D --> E["🌲 Random Forest<br/>Regressor"]:::model
    E -- "score" --> C
    C -- "JSON response" --> B
    B --> F["📈 Animated gauge<br/>+ wellbeing band"]:::out

    classDef user fill:#fde68a,stroke:#d97706,color:#1b2a41
    classDef front fill:#bfdbfe,stroke:#2563eb,color:#1b2a41
    classDef api fill:#a7f3d0,stroke:#059669,color:#1b2a41
    classDef prep fill:#fbcfe8,stroke:#db2777,color:#1b2a41
    classDef model fill:#ddd6fe,stroke:#7c3aed,color:#1b2a41
    classDef out fill:#fecaca,stroke:#dc2626,color:#1b2a41
```

### Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor U as 👩‍🎓 Student
    participant F as 🌐 Frontend
    participant A as ⚡ FastAPI
    participant M as 🌲 Model Pipeline

    U->>F: Enter habits & click Predict
    F->>F: Validate numeric ranges
    F->>A: POST /predict (JSON)
    A->>A: Validate with Pydantic
    alt Invalid input
        A-->>F: 422 + field errors
        F-->>U: Highlight wrong fields
    else Valid input
        A->>A: Group country → top 9 or "Other"
        A->>M: predict(DataFrame)
        M-->>A: score (float)
        A-->>F: {"predicted_mental_health_score": 6.8}
        F-->>U: Animated gauge + message
    end
```

---

## 🗂️ Project Structure

```
📁 Mental-Health-Score-Prediction
├── 🐍 main.py                    # FastAPI app (loads model, /predict endpoint)
├── 📦 Mental_Health_Model.pkl    # Trained scikit-learn pipeline
├── 📓 ML_PROJECT.ipynb           # EDA, preprocessing, training & evaluation
├── 📊 Student_mental_health.csv  # Dataset (5,000 records)
├── 🌐 index.html                 # Frontend page
├── 🎨 style.css                  # Styling
├── ⚙️ script.js                  # Frontend logic (calls the API)
├── 📋 requirements.txt           # Python dependencies
└── 📖 README.md
```

---

## 📊 Dataset

`Student_mental_health.csv` contains **5,000 student records**.

| Feature | Type | Description |
|---|---|---|
| `Age` | 🔢 Numeric | Age of the student |
| `Gender` | 🏷️ Categorical | Male / Female |
| `Country` | 🏷️ Categorical | Top countries + `Other` |
| `Academic_Level` | 🏷️ Categorical | High School / Undergraduate / Graduate |
| `Most_Used_Platform` | 🏷️ Categorical | Instagram, TikTok, YouTube, WhatsApp, … |
| `Purpose_Of_Use` | 🏷️ Categorical | Networking / Education / Entertainment / News |
| `Avg_Daily_Usage_Hours` | 🔢 Numeric | Daily social media hours |
| `Daily_Unlocks` | 🔢 Numeric | Phone unlocks per day |
| `Study_Hours` | 🔢 Numeric | Study hours per day |
| `Physical_Activity_Hours` | 🔢 Numeric | Physical activity hours per day |
| `Sleep_Hours_Per_Night` | 🔢 Numeric | Hours of sleep per night |
| `Stress_Level` | 📶 Ordinal | Low < Medium < High < Very High |
| **`Mental_Health_Score`** | 🎯 **Target** | Score to predict |

---

## 🤖 Model

### Preprocessing pipeline

```mermaid
flowchart TD
    DATA["📊 Raw features"]:::raw --> CT{{"ColumnTransformer"}}:::ct

    CT --> S["Skewed numeric"]:::skew --> S1["log1p"] --> S2["StandardScaler"]
    CT --> N["Other numeric"]:::num --> N2["StandardScaler"]
    CT --> O["Stress level<br/>(ordinal)"]:::ord --> O1["OrdinalEncoder<br/>Low→Very High"]
    CT --> C["Nominal categoricals"]:::cat --> C1["OneHotEncoder"]

    S2 --> MERGE(("Combined<br/>features")):::merge
    N2 --> MERGE
    O1 --> MERGE
    C1 --> MERGE
    MERGE --> RF["🌲 RandomForestRegressor"]:::rf --> OUT["🎯 Mental Health Score"]:::out

    classDef raw fill:#fde68a,stroke:#d97706,color:#1b2a41
    classDef ct fill:#e5e7eb,stroke:#6b7280,color:#1b2a41
    classDef skew fill:#fecaca,stroke:#dc2626,color:#1b2a41
    classDef num fill:#bfdbfe,stroke:#2563eb,color:#1b2a41
    classDef ord fill:#fbcfe8,stroke:#db2777,color:#1b2a41
    classDef cat fill:#a7f3d0,stroke:#059669,color:#1b2a41
    classDef merge fill:#fef3c7,stroke:#d97706,color:#1b2a41
    classDef rf fill:#ddd6fe,stroke:#7c3aed,color:#1b2a41
    classDef out fill:#bbf7d0,stroke:#16a34a,color:#1b2a41
```

### Results (test set)

| Model | R² | MAE | RMSE | Train R² |
|---|---|---|---|---|
| 📉 Linear Regression | 0.740 | 0.536 | 0.676 | 0.724 |
| 🏆 **Random Forest (default)** | **0.877** | **0.347** | **0.464** | 0.981 |
| 🎛️ Random Forest (tuned) | 0.865 | 0.369 | 0.487 | 0.955 |

```mermaid
xychart-beta
    title "Test R² Score by Model (higher is better)"
    x-axis ["Linear Reg.", "RF (default)", "RF (tuned)"]
    y-axis "R² Score" 0.6 --> 1.0
    bar [0.740, 0.877, 0.865]
```

```mermaid
xychart-beta
    title "Test MAE by Model (lower is better)"
    x-axis ["Linear Reg.", "RF (default)", "RF (tuned)"]
    y-axis "Mean Absolute Error" 0 --> 0.7
    bar [0.536, 0.347, 0.369]
```

> 💡 The Random Forest clearly beats the linear baseline. The default forest overfits somewhat (train R² ≈ 0.98); tuning narrowed that gap at a small cost in test accuracy.

---

## 🚀 Getting Started

```mermaid
flowchart LR
    A["1️⃣ Clone"]:::s --> B["2️⃣ Install<br/>dependencies"]:::s --> C["3️⃣ Run<br/>uvicorn"]:::s --> D["4️⃣ Open<br/>index.html"]:::s
    classDef s fill:#bfdbfe,stroke:#2563eb,color:#1b2a41
```

**1. Clone the repository**

```bash
git clone https://github.com/<your-username>/Mental-Health-Score-Prediction.git
cd Mental-Health-Score-Prediction
```

**2. Install dependencies**

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

> 📌 The pickled model must be loaded with the **same scikit-learn version** it was trained with (`scikit-learn==1.9.1`, pinned in `requirements.txt`).

**3. Run the API**

```bash
uvicorn main:app --reload --port 2200
```

- 🔗 API: http://127.0.0.1:2200
- 📚 Swagger docs: http://127.0.0.1:2200/docs

**4. Open the frontend**

In `script.js`, point `API_URL` to your backend (including the `/predict` route):

```js
const API_URL = 'http://127.0.0.1:2200/predict';
```

Then open `index.html` in your browser (or run `python -m http.server 5500`).

---

## 🔌 API Reference

### `POST /predict`

**Request**

```json
{
  "age": 21,
  "gender": "Male",
  "country": "India",
  "academic_level": "Undergraduate",
  "most_used_platform": "Instagram",
  "purpose_of_use": "Entertainment",
  "avg_daily_usage_hours": 4,
  "daily_unlocked": 100,
  "study_hours": 5,
  "physical_activity_hours": 1,
  "sleep_hours_per_night": 7,
  "stress_level": "Medium"
}
```

**Response**

```json
{
  "predicted_mental_health_score": 6.8
}
```

| Status | Meaning |
|---|---|
| ✅ `200` | Prediction returned |
| ⚠️ `422` | Validation error (details per field) |
| ❌ `500` | Server / model error |

---

## 🎨 Score Bands

The frontend turns the numeric score into a friendly message:

| Score | Band | Meaning |
|---|---|---|
| 🟢 **8 – 10** | Strong wellbeing | Habits point to a healthy balance |
| 🔵 **6.5 – 8** | Good wellbeing | Mostly healthy, some room to improve |
| 🟠 **5 – 6.5** | Moderate wellbeing | Mixed signals; check sleep, stress & screen time |
| 🔴 **< 5** | Needs attention | Several habits linked with lower wellbeing |

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| 🧪 **ML** | Python, pandas, NumPy, scikit-learn, joblib |
| ⚡ **Backend** | FastAPI, Uvicorn, Pydantic |
| 🎨 **Frontend** | HTML, CSS, vanilla JavaScript |
| ☁️ **Deployment** | Render (API) |

---

## 🔮 Future Improvements

- [ ] Add feature-importance / explainability (e.g. SHAP) to the UI
- [ ] Try gradient boosting models (XGBoost, LightGBM)
- [ ] Add unit tests and CI
- [ ] Containerise with Docker

---

## 📄 License

This project is open source. Add a license of your choice (e.g. MIT) in a `LICENSE` file.

---

<div align="center">

⭐ **If you found this project useful, give it a star!** ⭐

</div>


