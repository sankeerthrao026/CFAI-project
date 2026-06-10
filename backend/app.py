import random
import time
from flask import Flask, request, jsonify
from flask_cors import CORS

from algorithms.bubble_sort import bubble_sort
from algorithms.merge_sort import merge_sort

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend fetch calls

@app.route('/api/compare', methods=['POST'])
def compare_algorithms():
    """
    Accepts a dataset of numbers, sorts them using Bubble Sort and Merge Sort,
    measures their execution times, and returns comparisons and complexity details.
    """
    try:
        data = request.get_json()
    except Exception:
        return jsonify({'error': 'Invalid JSON in request body.'}), 400

    if not data or 'dataset' not in data:
        return jsonify({'error': 'Please provide a "dataset" key containing a list of numbers.'}), 400
    
    dataset = data['dataset']
    if not isinstance(dataset, list):
        return jsonify({'error': 'Dataset must be a list of numbers.'}), 400
    
    if len(dataset) == 0:
        return jsonify({'error': 'Dataset cannot be empty.'}), 400

    # Ensure all elements can be converted to floats/ints
    cleaned_dataset = []
    for val in dataset:
        try:
            # Handle string conversions if necessary
            num = float(val)
            if num.is_integer():
                cleaned_dataset.append(int(num))
            else:
                cleaned_dataset.append(num)
        except (ValueError, TypeError):
            return jsonify({'error': f'Invalid number element found: {val}'}), 400

    # Execute and measure Bubble Sort
    start_bubble = time.perf_counter()
    sorted_bubble = bubble_sort(cleaned_dataset)
    end_bubble = time.perf_counter()
    bubble_time = (end_bubble - start_bubble) * 1000  # Convert to milliseconds

    # Execute and measure Merge Sort
    start_merge = time.perf_counter()
    sorted_merge = merge_sort(cleaned_dataset)
    end_merge = time.perf_counter()
    merge_time = (end_merge - start_merge) * 1000  # Convert to milliseconds

    # Determine winner and format messages
    # Use delta comparison
    is_merge_faster = merge_time < bubble_time
    
    if is_merge_faster:
        winner = "Merge Sort"
        explanation = "Merge Sort is the most optimized algorithm for this dataset because it has O(n log n) complexity."
        recommendation = "Merge Sort performed better and is the recommended optimized sorting method for large datasets."
    else:
        winner = "Bubble Sort"
        explanation = "Bubble Sort was faster for this dataset size. For very small or nearly sorted datasets, simpler algorithms can sometimes run faster than Merge Sort because they avoid the overhead of recursive call stacks and helper array creation."
        recommendation = "Bubble Sort performed better, showing that for small datasets, simple algorithms can avoid recursive call overhead."

    return jsonify({
        "dataset_size": len(cleaned_dataset),
        "sorted_arrays": {
            "bubble_sort": sorted_bubble,
            "merge_sort": sorted_merge
        },
        "sorted_array": sorted_bubble,
        "bubble_sort": {
            "time_taken_ms": round(bubble_time, 6),
            "best": "O(n)",
            "average": "O(n²)",
            "worst": "O(n²)"
        },
        "merge_sort": {
            "time_taken_ms": round(merge_time, 6),
            "best": "O(n log n)",
            "average": "O(n log n)",
            "worst": "O(n log n)"
        },
        "winner": winner,
        "explanation": explanation,
        "recommendation": recommendation
    })

@app.route('/api/scale-test', methods=['POST'])
def scale_test():
    """
    Runs both Bubble Sort and Merge Sort on multiple generated datasets of varying sizes.
    Used for graphing complexity growth.
    """
    try:
        data = request.get_json() or {}
    except Exception:
        data = {}

    sizes = data.get('sizes', [100, 250, 500, 750, 1000])
    
    # Cap sizes to prevent DoS (Bubble Sort is O(n^2))
    sizes = [min(int(size), 2000) for size in sizes if str(size).isdigit()]
    if not sizes:
        sizes = [100, 250, 500, 750, 1000]

    bubble_times = []
    merge_times = []
    
    for size in sizes:
        # Generate random array of integers for test
        arr = [random.randint(-10000, 10000) for _ in range(size)]
        
        # Test Bubble Sort
        start_bubble = time.perf_counter()
        _ = bubble_sort(arr)
        end_bubble = time.perf_counter()
        bubble_times.append(round((end_bubble - start_bubble) * 1000, 4))
        
        # Test Merge Sort
        start_merge = time.perf_counter()
        _ = merge_sort(arr)
        end_merge = time.perf_counter()
        merge_times.append(round((end_merge - start_merge) * 1000, 4))
        
    return jsonify({
        "sizes": sizes,
        "bubble_sort_times": bubble_times,
        "merge_sort_times": merge_times
    })

if __name__ == '__main__':
    # Running on local port 5000
    app.run(debug=True, host='127.0.0.1', port=5000)
