def boyer_moore_search(text, pattern):
    """
    Boyer-Moore string search with the bad-character rule
    Time Complexity: O(n / m) best case, O(n * m) worst case,
    for a text of length n and a pattern of length m
    Space Complexity: O(k) for the table, k = alphabet size

    The window is compared from right to left. On a mismatch, the text
    character is looked up in a table of last positions in the pattern,
    and the pattern slides so its last copy of that character lines up
    with it (or past it, when the pattern does not contain it).

    Args:
        text (str): Text to search in
        pattern (str): Pattern to look for

    Returns:
        list: Start index of every occurrence of pattern in text, overlaps included
    """
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    last = {}
    for j, char in enumerate(pattern):
        last[char] = j

    matches = []
    s = 0
    while s <= n - m:
        j = m - 1
        while j >= 0 and pattern[j] == text[s + j]:
            j -= 1
        if j < 0:
            matches.append(s)
            # Line the next text character up with its last copy in the pattern.
            s += m - last.get(text[s + m], -1) if s + m < n else 1
        else:
            s += max(1, j - last.get(text[s + j], -1))
    return matches


if __name__ == "__main__":
    print(boyer_moore_search("ABABCABAB", "ABAB"))  # [0, 5]
    print(boyer_moore_search("ACCABACAB", "CAB"))  # [2, 6]
