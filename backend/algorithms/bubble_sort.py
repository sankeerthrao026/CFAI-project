def bubble_sort(arr):
    """
    Optimized Bubble Sort implementation.
    Makes a copy of the input array and sorts it.
    """
    arr_copy = list(arr)
    n = len(arr_copy)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if arr_copy[j] > arr_copy[j + 1]:
                arr_copy[j], arr_copy[j + 1] = arr_copy[j + 1], arr_copy[j]
                swapped = True
        # If no elements were swapped in the inner loop, the array is already sorted
        if not swapped:
            break
    return arr_copy
