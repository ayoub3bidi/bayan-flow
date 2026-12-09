def coin_change(coins, amount):
    """
    Coin Change (Minimum Coins)
    Time Complexity: O(n · amount), for n coins
    Space Complexity: O(amount)

    Fills dp bottom-up: dp[0] = 0, and dp[a] is one more than the smallest
    dp[a - c] over every coin c that fits. Amounts that no coins can make
    stay at infinity.

    Args:
        coins (list): Coin values (positive integers), each usable any number of times
        amount (int): The amount to make (amount >= 0)

    Returns:
        int: The fewest coins that sum to amount, or -1 if it cannot be made
    """
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != float("inf") else -1


if __name__ == "__main__":
    print(f"coins [1, 3, 4], amount 6 -> {coin_change([1, 3, 4], 6)}")
    print(f"coins [2], amount 3 -> {coin_change([2], 3)}")
