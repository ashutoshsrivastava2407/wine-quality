# 🍷 Grand Reserve: Wine Quality AI Predictor

An interactive, premium, glassmorphic web dashboard that predicts wine quality in real time using a custom-trained machine learning model.

This project implements a **local-first (client-side) inference engine**. The Random Forest model is trained in Python and exported directly to a lightweight JavaScript module. Traversal of the 60 decision trees is executed instantly in the browser at 60fps as range sliders are adjusted.

---

## ✨ Features

- **Zero-Latency Real-Time Prediction**: Instant predictions updated as you slide chemical properties (no server API delays, zero network latency).
- **Responsive Theme Swapping**: Seamlessly shifts theme colors (deep burgundy for Red wine, amber gold for White wine) depending on the selected wine profile.
- **Dynamic Sommelier Summaries**: Generates human-like descriptive tasting profiles (e.g., *"A bold, full-bodied, bone-dry Red Wine"*) based on the current chemical balances.
- **Visual Chemistry Insights**: Flags chemical attributes that are Low, Normal, or High relative to the training distribution.
- **Feature Importance Charting**: Interactive rendering showing exactly which chemical properties the AI model prioritizes during predictions.
- **Preset Configurations**: Load typical presets like Cabernet Sauvignon, Chardonnay, Sweet Moscato, or an Award-Winning Red with one click.

---

## 📐 Architecture & Logic Flow

```mermaid
graph TD
    A[UCI Repository: Red & White Wine CSVs] -->|Data Engineering & Merging| B(train.py)
    B -->|Scikit-Learn Random Forest Regressor| C[Model Training]
    C -->|Serialize Decision Trees & Stats| D[model_data.js]
    D -->|Included in Browser Context| E(index.html / app.js)
    E -->|Interactive Sliders & Presets| F[Client-Side Real-Time Predictions]
```

---

## 📈 Model Performance

The model was trained on **6,497 samples** (1,599 red, 4,898 white) from the classic Vinho Verde dataset:

| Metric | Value | Description |
| :--- | :--- | :--- |
| **Algorithm** | Random Forest Regressor | Ensembled Decision Trees (60 estimators, max depth 12) |
| **Validation $R^2$** | **0.4520** | High score for highly subjective human wine ratings (scale 3–9) |
| **Validation MAE** | **0.4808** | Mean Absolute Error is under half a rating point |
| **Validation MSE** | **0.4047** | Mean Squared Error |
| **Edge Inference Time** | **< 1.0 ms** | Run completely locally in JavaScript |

---

## 🚀 Getting Started

### Prerequisites
You need **Python 3.10+** installed to retrain the model or serve locally.

### Local Development
To set up, install dependencies, and run:

1. **Clone the repository**:
   ```bash
   git clone <your-repository-url>
   cd "wine quality prediction"
   ```

2. **Set up virtual environment & install requirements**:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate      # On Windows
   source .venv/bin/activate   # On macOS/Linux
   pip install pandas scikit-learn numpy
   ```

3. **Train the model (Generates `model_data.js`)**:
   ```bash
   python train.py
   ```

4. **Launch the web application**:
   - Double-click [index.html](index.html) to open directly in any browser.
   - Or run the local webserver:
     ```bash
     python server.py
     ```
     This opens `http://localhost:8000` automatically.

---

## 🍷 Dataset Details
The dataset used is the **Wine Quality Dataset** from the UCI Machine Learning Repository:
* *P. Cortez, A. Cerdeira, F. Almeida, T. Matos and J. Reis.*
* Modeling wine preferences by data mining from physicochemical properties. In Decision Support Systems, Elsevier, 47(4):547-553, 2009.
