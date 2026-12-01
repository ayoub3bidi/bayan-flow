# Algorithm Visualizer

> Interactive step-by-step visualization of 56 algorithms across seven categories.

## How It Works

1. Select a category and algorithm from the sidebar
2. The app generates random input and runs the algorithm, recording each step
3. Steps are animated with color-coded state changes
4. Complexity panel shows interactive time/space complexity charts

## Features

- Step-by-step animation with configurable speed (Slow/Medium/Fast/Very Fast/Ultra Fast)
- Real-time time and space complexity analysis
- Python code execution in the browser via Pyodide (WebAssembly)
- HD video export with optional sound
- Multi-language support (English, French, Arabic with RTL)
- Google sign-in for saved preferences and favorites

## Algorithm Categories

- **Sorting**: Bubble, Quick, Merge, Selection, Insertion, Heap, Shell, Radix, Counting, Bucket, Cycle, Comb, Tim, Bogo
- **Pathfinding**: BFS, Dijkstra, A*, Bidirectional, Greedy Best-First, Jump Point Search, Bellman-Ford, IDA*, D\* Lite
- **Searching**: Linear, Binary, Ternary, Jump, Interpolation, Exponential, Fibonacci, DFS (graph), BFS (graph)
- **Tree Traversal**: Inorder, Preorder, Postorder, Level-order, Zigzag Level-order, Morris
- **Graph**: Topological Sort (DFS), Kahn, Kruskal, Prim, Tarjan, Kosaraju, Floyd-Warshall
- **Dynamic Programming**: Fibonacci, Coin Change, Longest Common Subsequence, Edit Distance, 0/1 Knapsack, Longest Increasing Subsequence
- **String Algorithms**: Knuth-Morris-Pratt (KMP), Rabin-Karp, Boyer-Moore (bad character rule), Z Algorithm, Aho-Corasick

## Agent Integration

Agents can query algorithm information via MCP server card at https://bayanflow.com/.well-known/mcp.json
