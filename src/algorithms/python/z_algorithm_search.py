def z_algorithm_search(text, pattern):
    """
    Z algorithm string search
    Time Complexity: O(n + m) for a text of length n and a pattern of length m
    Space Complexity: O(n + m) for the Z array

    Joins pattern + "$" + text into one string s. z[i] is the length of the
    longest substring starting at i that matches a prefix of s. The Z-box
    [left, right] is the rightmost substring known to match a prefix: inside
    it, values are copied from earlier positions instead of compared again.
    Every position whose z value equals the pattern length is a match.

    Args:
        text (str): Text to search in
        pattern (str): Pattern to look for ("$" must not appear in either)

    Returns:
        list: Start index of every occurrence of pattern in text, overlaps included
    """
    m = len(pattern)
    if m == 0 or m > len(text):
        return []

    s = pattern + "$" + text
    z = [0] * len(s)
    left, right = 0, 0
    for i in range(1, len(s)):
        if i <= right:
            # Inside the Z-box: start from the value copied from i - left.
            z[i] = min(right - i + 1, z[i - left])
        while i + z[i] < len(s) and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] - 1 > right:
            left, right = i, i + z[i] - 1

    return [i - m - 1 for i in range(m + 1, len(s)) if z[i] == m]


if __name__ == "__main__":
    print(z_algorithm_search("ABABCABAB", "ABAB"))  # [0, 5]
    print(z_algorithm_search("AAAA", "AA"))  # [0, 1, 2]
