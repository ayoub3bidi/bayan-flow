def rabin_karp_search(text, pattern):
    """
    Rabin-Karp string search with a rolling hash
    Time Complexity: O(n + m) on average, O(n * m) in the worst case,
    for a text of length n and a pattern of length m
    Space Complexity: O(1) extra

    Each letter is a digit (A = 1, B = 2, C = 3, ...) in base 10, taken
    mod 13, so a window's hash is the window read as a number, mod 13. The
    hash of the next window is rolled from the previous one: drop the left
    character, add the right one. Characters are only compared when the two
    hashes are equal, since different text can share a hash.

    Args:
        text (str): Text to search in
        pattern (str): Pattern to look for

    Returns:
        list: Start index of every occurrence of pattern in text, overlaps included
    """
    base, mod = 10, 13
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    def value(char):
        return ord(char) - 64

    high = pow(base, m - 1, mod)
    pattern_hash = 0
    window_hash = 0
    for k in range(m):
        pattern_hash = (pattern_hash * base + value(pattern[k])) % mod
        window_hash = (window_hash * base + value(text[k])) % mod

    matches = []
    for s in range(n - m + 1):
        if window_hash == pattern_hash and text[s:s + m] == pattern:
            matches.append(s)
        if s < n - m:
            window_hash = (
                (window_hash - value(text[s]) * high) * base + value(text[s + m])
            ) % mod
    return matches


if __name__ == "__main__":
    print(rabin_karp_search("ABABCABAB", "ABAB"))  # [0, 5]
    print(rabin_karp_search("CCCBAAB", "AAB"))  # [4]: "CCC" has the same hash
