def knapsack(weights, values, capacity):
    """
    0/1 Knapsack, bottom-up table
    Time Complexity: O(nW), for n items and capacity W (pseudo-polynomial)
    Space Complexity: O(nW)

    Fills dp bottom-up: dp[i][w] is the best total value using the first i
    items with total weight at most w. Row 0 and column 0 are 0. Each cell
    skips item i (the cell above) or, when it fits, takes it (its value + the
    cell above and its weight to the left), whichever is larger. Each item is
    taken at most once.

    Args:
        weights (list): Weight of each item (positive integers)
        values (list): Value of each item
        capacity (int): Maximum total weight

    Returns:
        int: The best total value within the capacity
    """
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        weight, value = weights[i - 1], values[i - 1]
        for w in range(1, capacity + 1):
            if weight > w:
                dp[i][w] = dp[i - 1][w]
            else:
                dp[i][w] = max(dp[i - 1][w], value + dp[i - 1][w - weight])

    return dp[n][capacity]
