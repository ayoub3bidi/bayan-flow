def edit_distance(a, b):
    """
    Edit Distance (Levenshtein), Wagner-Fischer table
    Time Complexity: O(mn), for strings of lengths m and n
    Space Complexity: O(mn)

    Fills dp bottom-up: dp[i][j] is the fewest insertions, deletions and
    substitutions that turn a[:i] into b[:j]. Row 0 is 0..n and column 0 is
    0..m. On a matching letter a cell copies its diagonal; otherwise it is
    1 + the smallest of substitute (diagonal), delete (above) and insert (left).

    Args:
        a (str): Source string
        b (str): Target string

    Returns:
        int: The edit distance from a to b
    """
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]


if __name__ == "__main__":
    print(f'"kitten", "sitting" -> {edit_distance("kitten", "sitting")}')
    print(f'"", "abc" -> {edit_distance("", "abc")}')
