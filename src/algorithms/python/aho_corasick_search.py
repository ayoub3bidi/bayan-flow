from collections import deque


def aho_corasick_search(text, patterns):
    """
    Aho-Corasick multi-pattern string search
    Time Complexity: O(n + m + z) for a text of length n, patterns of total
        length m and z matches
    Space Complexity: O(m · σ) for the trie (σ = alphabet size)

    Puts every pattern into one trie, then gives each node a failure link: the
    node of the longest proper suffix of its string that is also in the trie,
    computed breadth first. The text is read once; on a missing edge the search
    follows failure links instead of starting over, and each node reports the
    patterns ending there, including those along its failure chain.

    Args:
        text (str): Text to search in
        patterns (list[str]): Patterns to look for (empty ones never match)

    Returns:
        list: [start, pattern_index] for every occurrence, overlaps included,
        sorted by start, then pattern index
    """
    goto = [{}]  # goto[node][char] -> child node
    out = [[]]  # out[node] -> indices of the patterns ending at node
    for p, pattern in enumerate(patterns):
        if not pattern:
            continue
        node = 0
        for c in pattern:
            if c not in goto[node]:
                goto.append({})
                out.append([])
                goto[node][c] = len(goto) - 1
            node = goto[node][c]
        out[node].append(p)

    fail = [0] * len(goto)
    queue = deque(goto[0].values())
    while queue:
        node = queue.popleft()
        for c, child in goto[node].items():
            f = fail[node]
            while f and c not in goto[f]:
                f = fail[f]
            fail[child] = goto[f].get(c, 0)
            # Patterns that end at the failure target end here too.
            out[child] = out[child] + out[fail[child]]
            queue.append(child)

    matches = []
    state = 0
    for i, c in enumerate(text):
        while state and c not in goto[state]:
            state = fail[state]
        state = goto[state].get(c, 0)
        for p in out[state]:
            matches.append([i - len(patterns[p]) + 1, p])

    return sorted(matches)


if __name__ == "__main__":
    print(aho_corasick_search("USHERS", ["HE", "SHE", "HIS", "HERS"]))
    # [[1, 1], [2, 0], [2, 3]]
