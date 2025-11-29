# 🧠 Smart Task Analyzer

A full-stack intelligent task management system that uses a weighted scoring algorithm to prioritize workloads. Built with **Django** (Backend) and **Vanilla JS + Tailwind CSS** (Frontend).

> **Problem Solved:** Traditional to-do lists are flat. This app adds depth by calculating *Urgency*, *Importance*, *Effort*, and *Task Dependencies* to tell you **exactly what to work on next**.

---

## ✨ Features

### 🚀 Core Features
- **AI-like Smart Prioritization** using weighted scoring.
- **Strategy Switching** between:
  - ⚖️ Smart Balance
  - ⚡ Fastest Wins (Low Effort First)
  - 💎 High Impact (Importance Only)
  - 📅 Deadline-Driven
- **Bulk JSON Task Input** for power users.
- **Frontend Score Visualization** and live-sorted lists.

### 🌟 Bonus Features
1. **Eisenhower Matrix Visualization**  
   Auto-splits tasks into: Do First, Schedule, Delegate, Delete.

2. **Business-Day Urgency Calculation**  
   Weekends do not inflate urgency.

3. **Circular Dependency Detection**  
   DFS-powered detection to avoid infinite task loops.

4. **Comprehensive Unit Tests**  
   Validating scoring, overdue logic, dependencies, and strategy behavior.

---

## 🛠️ Tech Stack

- **Backend:** Python 3.12, Django 5, Django REST Framework  
- **Frontend:** HTML5, Tailwind CSS, JavaScript (ES6)  
- **Database:** SQLite  
- **Tools:** FontAwesome, Fetch API, DFS search logic  

---

## 🚀 Setup & Installation (Step-by-Step)

Follow these steps to run the project locally.

### **1. Clone & Enter Project Directory**
```bash
git clone <your-repo-url>
cd task-analyzer
```

Ensure this folder contains:
- `backend/`
- `frontend/`
- `requirements.txt`

---

### **2. Create & Activate Virtual Environment**

#### **Windows**
```bash
python -m venv venv
.\venv\Scripts\activate
```

#### **Mac/Linux**
```bash
python3 -m venv venv
source venv/bin/activate
```

---

### **3. Install Dependencies**
```bash
pip install -r requirements.txt
```

---

### **4. Setup the Database**

Go inside the backend folder:
```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

---

### **5. Start the Django Server**
```bash
python manage.py runserver
```

---

### **6. Open the App**
Visit:  
👉 **http://127.0.0.1:8000/**

This serves your frontend directly.

---

## 🧠 Algorithm Design

The scoring logic lives in:  
`backend/tasks/scoring.py`  
It uses a **Strategy Pattern** to switch priority modes dynamically.

---

### **Base Scoring Formula**

$$ Score = (Urgency \times W_u) + (Importance \times W_i) + (DependencyBonus) - (Effort \times W_e) $$

Where:
- `W` = strategy-dependent weights  
- `DependencyBonus` = bonus if task unblocks other tasks  

---

## 🔍 Important Algorithm Behaviors

### **1. Overdue Boost**
Overdue tasks get an exponential boost:

```
urgency = 15 + (days_overdue * 0.5)
```

### **2. Effort Penalty or Reward**
- In Smart Balance → higher effort lowers score  
- In Fastest Wins → low effort is mathematically rewarded:  
  `10 / effort`

### **3. Circular Dependency Detection**
Depth-First Search flags cycles and assigns:

```
score = -1
status = "BLOCKED"
```

---

## 🧪 Running Tests

Inside the backend folder:

```bash
python manage.py test tasks
```

Covers:
- scoring
- overdue logic
- dependency cycles
- strategy transitions

---

## 📂 Project Structure

```text
task-analyzer/
├── backend/
│   ├── backend/           # Project settings & URL routing
│   ├── tasks/
│   │   ├── models.py      # Data structure
│   │   ├── scoring.py     # The "Brain" (Algorithm & DFS)
│   │   ├── views.py       # API Endpoints
│   │   ├── tests.py       # Unit Tests
│   │   └── urls.py        # App routes
│   └── manage.py
│
├── frontend/
│   ├── index.html         # UI
│   ├── styles.css         # Custom UI styles & effects
│   ├── script.js          # API Integration + UI Logic
│
├── requirements.txt       # Dependencies
├── run_app.bat            # Windows auto-run script
└── README.md              # Documentation
```