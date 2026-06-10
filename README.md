# Sorting Algorithm Time Complexity Analyzer

A full-stack web application that allows users to compare the actual execution times and theoretical complexities of **Bubble Sort** and **Merge Sort** on the same dataset. 

This project consists of a **Python Flask backend** for exact algorithm time measurements and a **Vanilla HTML/CSS/JavaScript frontend** featuring interactive side-by-side sorting visualizations, graph charts (using Chart.js), and complexity reports.

---

## Folder Structure

```text
Sorting-Complexity-Analyzer/
├── backend/
│   ├── app.py                  # Main Flask app with API endpoints
│   ├── requirements.txt        # Backend dependencies (Flask, Flask-CORS)
│   └── algorithms/
│       ├── __init__.py         # Package initializer
│       ├── bubble_sort.py      # Bubble Sort implementation in Python
│       └── merge_sort.py       # Merge Sort implementation in Python
├── frontend/
│   ├── index.html              # Frontend page layout
│   ├── style.css               # Clean custom styling and layout
│   ├── script.js               # Frontend visualizer loops & API client
│   └── assets/                 # Folder for styling assets
└── README.md                   # This project guide
```

---

## Features

- **Interactive Dataset input**: Type custom numbers (separated by commas) or automatically generate random arrays of varying sizes.
- **Side-by-side Real-time Visualizer**: See how Bubble Sort and Merge Sort manipulate the same array at the same time using colored bars. Controls include Start, Pause, Reset, and Speed Slider.
- **Backend Comparisons**: Send array data to the Python backend to run both algorithms separately, using `time.perf_counter()` to obtain microsecond-accurate runtimes.
- **Charts Comparison**: Interactive Chart.js bar graph comparing single-run speed, and a performance scaling line graph testing array sizes from 100 to 1000.
- **Educational Guide**: Accordion breaks down Big O notations and sorting behaviors.
- **Downloadable Report**: Export your comparison test results as a `.txt` file for documentation or assignment submissions.

---

## Setup & Running Instructions

### 1. Run the Backend (Python Flask)

1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows (Command Prompt/PowerShell)
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

3. Install the dependencies listed in `requirements.txt`:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask server:
   ```bash
   python app.py
   ```
   The server will start running locally at: **`http://127.0.0.1:5000`**

---

### 2. Open the Frontend

Since the frontend is built using Vanilla HTML, CSS, and JavaScript, you can open it directly in a web browser without any local build setup:

1. Locate the file `frontend/index.html`.
2. Double-click `index.html` to open it in Google Chrome, Microsoft Edge, Firefox, or Safari.
3. Alternatively, if you are using VS Code, right-click `index.html` and choose **Open with Live Server**.

*Note: Ensure the backend is running first so that the backend comparison and scaling graph functions work.*

---

## Time Complexity Details

| Algorithm | Best Case | Average Case | Worst Case | Space Complexity | Stable? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bubble Sort** | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Yes |
| **Merge Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Yes |

### Key Takeaways
- **Bubble Sort** works well for very small datasets or arrays that are nearly sorted because it runs in-place and has low memory overhead.
- **Merge Sort** divides datasets recursively. While it needs $O(n)$ extra memory to merge sub-arrays, it outperforms Bubble Sort dramatically on larger datasets ($n > 50$).
- **Recursive Overhead**: On tiny arrays (e.g. 5 numbers), the time taken by Bubble Sort in Python can sometimes be less than Merge Sort due to the call-stack setup and list creations in Merge Sort.
