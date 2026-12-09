def longest_increasing_subsequence(nums):
    """
    Longest Increasing Subsequence, O(n^2) table
    Time Complexity: O(n^2)
    Space Complexity: O(n)

    Fills dp left to right: dp[i] is the length of the longest strictly
    increasing subsequence that ends at nums[i]. Every element alone has
    length 1; for each earlier j with nums[j] < nums[i], dp[i] becomes
    dp[j] + 1 when that is longer. The answer is the largest dp value.

    Args:
        nums (list): The numbers to scan

    Returns:
        int: The length of the longest strictly increasing subsequence
    """
    n = len(nums)
    dp = [1] * n

    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i] and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1

    return max(dp) if dp else 0
