def kmp_search(text, pattern):
    """
    Knuth-Morris-Pratt (KMP) string search
    Time Complexity: O(n + m), for a text of length n and a pattern of length m
    Space Complexity: O(m) for the LPS table

    First builds lps, where lps[i] is the length of the longest proper prefix
    of pattern[:i + 1] that is also a suffix of it. Then scans the text once:
    on a mismatch after j matched characters, j falls back to lps[j - 1]
    instead of restarting, so the text index never moves backwards.

    Args:
        text (str): Text to search in
        pattern (str): Pattern to look for

    Returns:
        list: Start index of every occurrence of pattern in text, overlaps included
    """
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    lps = [0] * m
    length = 0
    i = 1
    while i < m:
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]
        else:
            i += 1

    matches = []
    j = 0
    for i in range(n):
        while j > 0 and text[i] != pattern[j]:
            j = lps[j - 1]
        if text[i] == pattern[j]:
            j += 1
        if j == m:
            matches.append(i - m + 1)
            j = lps[j - 1]
    return matches


if __name__ == "__main__":
    print(kmp_search("ABABCABAB", "ABAB"))  # [0, 5]
    print(kmp_search("AAAA", "AA"))  # [0, 1, 2]
