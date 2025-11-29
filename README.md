# 🧠 Smart Task Analyzer

A full-stack intelligent task management system that uses a weighted scoring algorithm to prioritize workloads. Built with **Django** (Backend) and **Vanilla JS + Tailwind CSS** (Frontend).

> **Problem Solved:** Traditional to-do lists are flat. This application adds dimension by calculating *Urgency*, *Importance*, *Effort*, and *Dependency Chains* to tell you exactly what to work on next.

---

## ✨ Key Features

### 🚀 Core Functionality
* **Dynamic Prioritization:** Tasks are scored and sorted instantly based on a custom algorithm.
* **Strategy Switching:** Users can toggle between different modes:
    * `⚖️ Smart Balance`: The default AI blend of all factors.
    * `⚡ Fastest Wins`: Prioritizes low-effort tasks to build momentum.
    * `💎 High Impact`: Focuses purely on Importance ratings.
    * `📅 Deadline Driven`: Focuses strictly on due dates.
* **Data Input:** Supports both a user-friendly form and bulk JSON input for power users.

### 🌟 Bonus Challenges Implemented
1.  **Eisenhower Matrix Visualization:** A 2D grid view that automatically categorizes tasks into *Do First*, *Schedule*, *Delegate*, and *Delete* quadrants.
2.  **Intelligent Date Logic:** The backend calculates urgency based on **Business Days** (Mon-Fri), preventing weekend panic for future deadlines.
3.  **Circular Dependency Detection:** Implemented a **Depth First Search (DFS)** algorithm to detect infinite loops (e.g., Task A blocks Task B, Task B blocks Task A). These are flagged as "BLOCKED" with a score of -1.
4.  **Unit Testing:** Comprehensive tests for the scoring logic and edge cases.

---

## 🛠️ Tech Stack

* **Backend:** Python 3.12, Django 5, Django REST Framework.
* **Frontend:** HTML5, JavaScript (ES6), Tailwind CSS (via CDN), FontAwesome.
* **Database:** SQLite (Default Django setup for portability).

---

## ⚙️ Setup & Installation

### 1. Clone the Repository
```bash
git clone <your-repo-link>
cd task-analyzer