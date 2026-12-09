def longest_common_subsequence(a, b):
    """
    Longest Common Subsequence
    Time Complexity: O(mn), for strings of lengths m and n
    Space Complexity: O(mn)

    Fills dp bottom-up: dp[i][j] is the LCS length of a[:i] and b[:j]. On a
    matching letter it is the diagonal + 1, otherwise the larger of the cell
    above and the cell to the left. Walking back from dp[m][n] spells the
    subsequence (on a tie it moves up).

    Args:
        a (str): First string
        b (str): Second string

    Returns:
        str: A longest common subsequence of a and b ("" when they share no letter)
    """
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])

    letters = []
    i, j = m, n
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            letters.append(a[i - 1])
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(letters))


if __name__ == "__main__":
    print(f'"ABCBDAB", "BDCABA" -> {longest_common_subsequence("ABCBDAB", "BDCABA")!r}')
    print(f'"ABC", "DEF" -> {longest_common_subsequence("ABC", "DEF")!r}')
