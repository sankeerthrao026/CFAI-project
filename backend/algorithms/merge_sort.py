def merge_sort(arr):
    """
    Merge Sort implementation.
    Makes a copy of the input array and sorts it.
    """
    arr_copy = list(arr)
    
    def _merge_sort_helper(sub_arr):
        if len(sub_arr) <= 1:
            return sub_arr
            
        mid = len(sub_arr) // 2
        left = _merge_sort_helper(sub_arr[:mid])
        right = _merge_sort_helper(sub_arr[mid:])
        
        return _merge(left, right)
        
    def _merge(left, right):
        result = []
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                result.append(left[i])
                i += 1
            else:
                result.append(right[j])
                j += 1
        result.extend(left[i:])
        result.extend(right[j:])
        return result

    return _merge_sort_helper(arr_copy)
