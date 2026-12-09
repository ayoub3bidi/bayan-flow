def fibonacci(n):
    """
    Fibonacci (Tabulation)
    Time Complexity: O(n)
    Space Complexity: O(n) for the table (O(1) if you keep only the last two values)

    Fills the table dp bottom-up: dp[0] and dp[1] are the base cases, and
    every other cell is the sum of the two cells before it.

    Args:
        n (int): Index of the last Fibonacci number to compute (n >= 0)

    Returns:
        list: dp, where dp[i] is F(i) for i = 0..n
    """
    dp = [0] * (n + 1)
    if n >= 1:
        dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp


if __name__ == "__main__":
    table = fibonacci(10)
    print(f"Table: {table}")
    print(f"F(10) = {table[10]}")
