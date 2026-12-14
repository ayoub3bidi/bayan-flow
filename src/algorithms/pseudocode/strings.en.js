/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/**
 * English pseudocode (source of truth for structure).
 * French and Arabic are derived in localize.js (see strings.fr.js / strings.ar.js).
 */
export const pseudocodeStringsEn = {
  bubbleSort: `FUNCTION BubbleSort(array):
  n ← length of array
  FOR pass FROM 0 TO n − 2:
    swapped ← false
    FOR i FROM 0 TO n − pass − 2:
      IF array[i] > array[i + 1]:
        SWAP array[i] AND array[i + 1]
        swapped ← true
    IF swapped = false:
      RETURN array
  RETURN array`,

  quickSort: `FUNCTION QuickSort(array, low, high):
  IF low < high:
    pivotIndex ← PARTITION(array, low, high)
    QuickSort(array, low, pivotIndex − 1)
    QuickSort(array, pivotIndex + 1, high)
  RETURN array

FUNCTION Partition(array, low, high):
  mid ← floor((low + high) ÷ 2)
  IF array[low] > array[mid]:
    SWAP array[low] AND array[mid]
  IF array[low] > array[high]:
    SWAP array[low] AND array[high]
  IF array[mid] > array[high]:
    SWAP array[mid] AND array[high]
  SWAP array[mid] AND array[high]
  pivot ← array[high]
  i ← low − 1
  FOR j FROM low TO high − 1:
    IF array[j] < pivot:
      i ← i + 1
      SWAP array[i] AND array[j]
  SWAP array[i + 1] AND array[high]
  RETURN i + 1`,

  mergeSort: `FUNCTION MergeSort(array):
  IF length of array ≤ 1:
    RETURN array
  mid ← floor(length of array ÷ 2)
  left ← MergeSort(first mid elements of array)
  right ← MergeSort(remaining elements of array)
  RETURN Merge(left, right)

FUNCTION Merge(left, right):
  result ← empty list
  WHILE left and right are not empty:
    IF first of left ≤ first of right:
      append first of left to result and advance left
    ELSE:
      append first of right to result and advance right
  append any leftover elements from left and right
  RETURN result`,

  selectionSort: `FUNCTION SelectionSort(array):
  n ← length of array
  FOR i FROM 0 TO n − 2:
    minIndex ← i
    FOR j FROM i + 1 TO n − 1:
      IF array[j] < array[minIndex]:
        minIndex ← j
    IF minIndex ≠ i:
      SWAP array[i] AND array[minIndex]
  RETURN array`,

  insertionSort: `FUNCTION InsertionSort(array):
  FOR i FROM 1 TO length of array − 1:
    key ← array[i]
    j ← i − 1
    WHILE j ≥ 0 AND array[j] > key:
      array[j + 1] ← array[j]
      j ← j − 1
    array[j + 1] ← key
  RETURN array`,

  heapSort: `FUNCTION HeapSort(array):
  n ← length of array
  FOR i FROM floor(n ÷ 2) − 1 DOWNTO 0:
    Heapify(array, n, i)
  FOR end FROM n − 1 DOWNTO 1:
    SWAP array[0] AND array[end]
    Heapify(array, end, 0)
  RETURN array

FUNCTION Heapify(array, heapSize, rootIndex):
  largest ← rootIndex
  left ← 2 × rootIndex + 1
  right ← 2 × rootIndex + 2
  IF left < heapSize AND array[left] > array[largest]:
    largest ← left
  IF right < heapSize AND array[right] > array[largest]:
    largest ← right
  IF largest ≠ rootIndex:
    SWAP array[rootIndex] AND array[largest]
    Heapify(array, heapSize, largest)`,

  shellSort: `FUNCTION ShellSort(array):
  n ← length of array
  gap ← 1
  WHILE gap < floor(n ÷ 3):
    gap ← 3 × gap + 1
  WHILE gap > 0:
    FOR i FROM gap TO n − 1:
      temp ← array[i]
      j ← i
      WHILE j ≥ gap AND array[j − gap] > temp:
        array[j] ← array[j − gap]
        j ← j − gap
      array[j] ← temp
    gap ← floor((gap − 1) ÷ 3)
  RETURN array`,

  radixSort: `FUNCTION RadixSort(array):
  maxValue ← maximum value in array
  digitPlace ← 1
  WHILE floor(maxValue ÷ digitPlace) > 0:
    CountingSortByDigit(array, digitPlace)
    digitPlace ← digitPlace × 10
  RETURN array

FUNCTION CountingSortByDigit(array, digitPlace):
  buckets ← 10 empty lists (digits 0–9)
  FOR each value in array:
    digit ← floor(value ÷ digitPlace) mod 10
    append value to buckets[digit]
  rewrite array in order from buckets 0 through 9`,

  countingSort: `FUNCTION CountingSort(array):
  n ← length of array
  maxValue ← maximum value in array
  counts ← array of length maxValue + 1 filled with zeros
  FOR each x in array:
    counts[x] ← counts[x] + 1
  FOR v FROM 1 TO maxValue:
    counts[v] ← counts[v] + counts[v − 1]
  output ← array of size n
  FOR i FROM n − 1 DOWNTO 0:
    output[counts[array[i]] − 1] ← array[i]
    counts[array[i]] ← counts[array[i]] − 1
  copy output into array
  RETURN array`,

  bucketSort: `FUNCTION BucketSort(array):
  n ← length of array
  minValue ← minimum of array
  maxValue ← maximum of array
  range ← maxValue − minValue
  IF n ≤ 1 OR range = 0:
    RETURN array
  bucketCount ← floor(√n)
  buckets ← bucketCount empty lists
  FOR each x in array:
    bucketIndex ← min(bucketCount − 1, floor((x − minValue) ÷ range × bucketCount))
    append x to buckets[bucketIndex]
  FOR each bucket:
    sort bucket with insertion sort
  concatenate buckets in order into array
  RETURN array`,

  cycleSort: `FUNCTION CycleSort(array):
  FOR cycleStart FROM 0 TO length of array − 2:
    item ← array[cycleStart]
    pos ← cycleStart
    FOR i FROM cycleStart + 1 TO length of array − 1:
      IF array[i] < item:
        pos ← pos + 1
    WHILE pos ≠ cycleStart AND array[pos] = item:
      pos ← pos + 1
    IF pos = cycleStart:
      CONTINUE
    SWAP item AND array[pos]
    WHILE pos ≠ cycleStart:
      pos ← cycleStart
      FOR i FROM cycleStart + 1 TO length of array − 1:
        IF array[i] < item:
          pos ← pos + 1
      WHILE pos ≠ cycleStart AND array[pos] = item:
        pos ← pos + 1
      SWAP item AND array[pos]
  RETURN array`,

  combSort: `FUNCTION CombSort(array):
  n ← length of array
  gap ← n
  shrink ← 1.3
  sorted ← false
  WHILE gap > 1 OR sorted = false:
    gap ← max(1, floor(gap ÷ shrink))
    sorted ← true
    FOR i FROM 0 TO n − gap − 1:
      IF array[i] > array[i + gap]:
        SWAP array[i] AND array[i + gap]
        sorted ← false
  RETURN array`,

  timSort: `FUNCTION TimSort(array):
  n ← length of array
  run ← min(32, n)
  start ← 0
  WHILE start < n:
    InsertionSort(array, start, min(start + run − 1, n − 1))
    start ← start + run
  size ← run
  WHILE size < n:
    left ← 0
    WHILE left < n:
      mid ← left + size − 1
      right ← min(left + 2 × size − 1, n − 1)
      IF mid < right:
        Merge(array, left, mid, right)
      left ← left + 2 × size
    size ← 2 × size
  RETURN array`,

  bogoSort: `FUNCTION BogoSort(array):
  shuffles ← 0
  WHILE array is not sorted AND shuffles < 1000:
    randomly shuffle all elements of array
    shuffles ← shuffles + 1
  RETURN array`,

  bfs: `FUNCTION BreadthFirstSearch(grid, start, goal):
  queue ← empty queue
  enqueue start
  mark start as visited
  WHILE queue is not empty:
    current ← dequeue front
    IF current = goal:
      RETURN path reconstructed from parent pointers
    FOR each neighbor of current that is inside grid and walkable and not visited:
      mark neighbor as visited
      record parent of neighbor as current
      enqueue neighbor
  RETURN no path`,

  dijkstra: `FUNCTION Dijkstra(grid, start, goal):
  distance[start] ← 0
  priority queue ← all nodes with tentative distance infinity except start
  WHILE priority queue is not empty:
    current ← node in queue with smallest distance
    remove current from queue
    IF current = goal:
      RETURN shortest path from parent pointers
    FOR each neighbor of current with edge weight w:
      alt ← distance[current] + w
      IF alt < distance[neighbor]:
        distance[neighbor] ← alt
        parent[neighbor] ← current
        update neighbor position in priority queue
  RETURN no path`,

  aStar: `FUNCTION AStar(grid, start, goal, heuristic):
  openSet ← priority queue ordered by f = g + h
  g[start] ← 0
  h[start] ← heuristic(start, goal)
  enqueue start into openSet
  WHILE openSet is not empty:
    current ← node in openSet with smallest f
    IF current = goal:
      RETURN path from parent pointers
    remove current from openSet
    FOR each neighbor of current:
      tentativeG ← g[current] + step cost from current to neighbor
      IF tentativeG < g[neighbor]:
        parent[neighbor] ← current
        g[neighbor] ← tentativeG
        h[neighbor] ← heuristic(neighbor, goal)
        add or update neighbor in openSet
  RETURN no path`,

  bidirectionalSearch: `FUNCTION BidirectionalSearch(grid, start, goal):
  frontierFromStart ← queue containing start
  frontierFromGoal ← queue containing goal
  visitedFromStart ← { start }
  visitedFromGoal ← { goal }
  parents from start and from goal tables initialized
  WHILE both frontiers are not empty:
    current ← dequeue from frontierFromStart and frontierFromGoal in turn
    FOR each neighbor of current that is inside grid and walkable and not visited:
      IF neighbor was visited by the other search:
        RETURN path by joining parent chains from meeting point
      mark neighbor as visited
      record parent of neighbor as current
      enqueue neighbor
  RETURN no path`,

  greedyBestFirstSearch: `FUNCTION GreedyBestFirstSearch(grid, start, goal, heuristic):
  openSet ← priority queue ordered by h only (estimated cost to goal)
  enqueue start
  WHILE openSet is not empty:
    current ← dequeue smallest h
    IF current = goal:
      RETURN path from parent pointers
    FOR each unvisited neighbor of current:
      parent[neighbor] ← current
      enqueue neighbor with priority heuristic(neighbor, goal)
  RETURN no path`,

  jumpPointSearch: `FUNCTION JumpPointSearch(grid, start, goal, heuristic):
  openSet ← priority queue of jump points by f = g + h
  add start as a jump point
  WHILE openSet is not empty:
    current ← best jump point
    IF current = goal:
      RETURN path via jump points and parents
    IF current = start OR current is in the goal's row or column:
      directions ← up, down, left and right
    ELSE:
      directions ← only the direction current was reached from
    FOR each direction in directions:
      jump ← JUMP in that direction until wall or forced neighbor or goal or the goal's row or column
      IF jump is valid:
        record parent and enqueue jump point with updated g and h
  RETURN no path`,

  bellmanFord: `FUNCTION BellmanFord(grid, start, goal):
  distance[all nodes] ← infinity
  distance[start] ← 0
  round ← 1
  updated ← true
  WHILE updated = true AND round ≤ number of nodes − 1:
    updated ← false
    FOR each edge (u, v) with weight w:
      IF distance[u] + w < distance[v]:
        distance[v] ← distance[u] + w
        parent[v] ← u
        updated ← true
    round ← round + 1
  RETURN path from parent pointers`,

  idaStar: `FUNCTION IDAStar(start, goal, heuristic):
  threshold ← heuristic(start, goal)
  LOOP:
    result ← DepthLimitedSearch(start, goal, 0, threshold, heuristic)
    IF result is a path:
      RETURN result
    IF result is infinity:
      RETURN no path
    threshold ← result
  END LOOP

FUNCTION DepthLimitedSearch(node, goal, g, threshold, heuristic):
  f ← g + heuristic(node, goal)
  IF f > threshold:
    RETURN f
  IF node = goal:
    RETURN path found
  minNext ← infinity
  FOR each child of node with step cost c, not on the current path, smallest f first:
    childResult ← DepthLimitedSearch(child, goal, g + c, threshold, heuristic)
    IF childResult is a path:
      RETURN childResult
    IF childResult is a number and childResult < minNext:
      minNext ← childResult
  RETURN minNext`,

  dStarLite: `FUNCTION DStarLite(graph, start, goal):
  initialize goal-centric g and rhs values for all vertices
  INSERT goal into priority queue with consistent key
  WHILE queue not empty and start not locally consistent:
    process vertex with smallest key and update neighbors' rhs from predecessors
  plan ← extract path toward goal following decreasing g along edges
  RETURN plan`,

  linearSearch: `FUNCTION LinearSearch(array, target):
  FOR i FROM 0 TO length of array − 1:
    IF array[i] = target:
      RETURN index i
  RETURN not found`,

  binarySearch: `FUNCTION BinarySearch(array, target):
  low ← 0
  high ← length of array − 1
  WHILE low ≤ high:
    mid ← floor((low + high) ÷ 2)
    IF array[mid] = target:
      RETURN mid
    IF array[mid] < target:
      low ← mid + 1
    ELSE:
      high ← mid − 1
  RETURN not found`,

  ternarySearch: `FUNCTION TernarySearch(array, target):
  low ← 0
  high ← length of array − 1
  WHILE low ≤ high:
    third ← floor((high − low) ÷ 3)
    mid1 ← low + third
    mid2 ← high − third
    IF array[mid1] = target:
      RETURN mid1
    IF array[mid2] = target:
      RETURN mid2
    IF target < array[mid1]:
      high ← mid1 − 1
    ELSE IF target > array[mid2]:
      low ← mid2 + 1
    ELSE:
      low ← mid1 + 1
      high ← mid2 − 1
  RETURN not found`,

  jumpSearch: `FUNCTION JumpSearch(sortedArray, target):
  n ← length of sortedArray
  step ← floor square root of n
  prev ← 0
  WHILE sortedArray[min(prev + step, n) − 1] < target:
    prev ← prev + step
    IF prev ≥ n:
      RETURN not found
  WHILE sortedArray[prev] < target:
    prev ← prev + 1
    IF prev ≥ n:
      RETURN not found
  IF sortedArray[prev] = target:
    RETURN prev
  RETURN not found`,

  interpolationSearch: `FUNCTION InterpolationSearch(sortedArray, target):
  low ← 0
  high ← length of sortedArray − 1
  WHILE low ≤ high AND target ≥ sortedArray[low] AND target ≤ sortedArray[high]:
    IF low = high OR sortedArray[low] = sortedArray[high]:
      IF sortedArray[low] = target:
        RETURN low
      ELSE:
        RETURN not found
    pos ← low + floor((target − sortedArray[low]) × (high − low) ÷ (sortedArray[high] − sortedArray[low]))
    IF sortedArray[pos] = target:
      RETURN pos
    IF sortedArray[pos] < target:
      low ← pos + 1
    ELSE:
      high ← pos − 1
  RETURN not found`,

  exponentialSearch: `FUNCTION ExponentialSearch(sortedArray, target):
  IF first element = target:
    RETURN 0
  IF first element > target:
    RETURN not found
  bound ← 1
  WHILE bound < length of sortedArray AND sortedArray[bound] < target:
    bound ← bound × 2
  IF bound < length of sortedArray AND sortedArray[bound] = target:
    RETURN bound
  low ← floor(bound ÷ 2)
  high ← min(bound, length of sortedArray − 1)
  RETURN BinarySearch on sortedArray[low..high] for target`,

  fibonacciSearch: `FUNCTION FibonacciSearch(sortedArray, target):
  n ← length of sortedArray
  fibM2 ← 0
  fibM1 ← 1
  fibM ← 1
  WHILE fibM < n + 1:
    fibM2 ← fibM1
    fibM1 ← fibM
    fibM ← fibM2 + fibM1
  offset ← 0
  WHILE fibM > 1 AND offset < n:
    i ← min(offset + fibM2, n − 1)
    IF sortedArray[i] < target:
      offset ← i + 1
      fibM ← fibM1
      fibM1 ← fibM2
      fibM2 ← fibM − fibM1
    ELSE IF sortedArray[i] > target:
      fibM ← fibM2
      fibM1 ← fibM1 − fibM2
      fibM2 ← fibM − fibM1
    ELSE:
      RETURN i
  IF offset < n AND sortedArray[offset] = target:
    RETURN offset
  RETURN not found`,

  depthFirstSearch: `FUNCTION DepthFirstSearch(graph, start, goal):
  stack ← empty stack
  push start onto stack
  mark start as visited
  WHILE stack is not empty:
    current ← pop stack
    IF current = goal:
      RETURN path from parent pointers
    FOR each neighbor of current in reverse adjacency order:
      IF neighbor not visited:
        mark neighbor visited
        parent[neighbor] ← current
        push neighbor onto stack
  RETURN not found`,

  breadthFirstSearchGraph: `FUNCTION BreadthFirstSearchGraph(graph, start, goal):
  queue ← empty queue
  enqueue start
  mark start as visited
  WHILE queue is not empty:
    current ← dequeue front
    IF current = goal:
      RETURN path from parent pointers
    FOR each neighbor of current:
      IF neighbor not visited:
        mark neighbor visited
        parent[neighbor] ← current
        enqueue neighbor
  RETURN not found`,

  inorderTraversal: `FUNCTION InorderTraversal(node):
  IF node is null:
    RETURN
  InorderTraversal(left child of node)
  visit node
  InorderTraversal(right child of node)

To traverse the whole binary tree, call InorderTraversal(root)`,

  levelOrderTraversal: `FUNCTION LevelOrderTraversal(root):
  IF root is null:
    RETURN empty list
  queue ← empty queue
  enqueue root
  WHILE queue is not empty:
    current ← dequeue front
    visit current
    IF current has left child:
      enqueue left child
    IF current has right child:
      enqueue right child

To traverse the whole binary tree, call LevelOrderTraversal(root)`,

  zigzagLevelOrderTraversal: `FUNCTION ZigzagLevelOrderTraversal(root):
  IF root is null:
    RETURN empty list
  queue ← deque with root
  leftToRight ← true
  WHILE queue is not empty:
    count ← length of queue
    level ← empty list
    REPEAT count times:
      append dequeue-left(queue) to level          // spatial left → right order
    IF NOT leftToRight:
      reverse level                               // scan right → left this depth
    FOR each node in level:
      visit node
    FOR each node in spatialOrder(level):       // rebuild next frontier left → right
      IF node has left child:
        enqueue-right(queue, left child)
      IF node has right child:
        enqueue-right(queue, right child)
    leftToRight ← NOT leftToRight                 // alternate next depth

Uses two scans per depth: zigzag visitation order, then spatial enqueue so the next level stays correct.

To traverse the whole binary tree, call ZigzagLevelOrderTraversal(root)`,

  preorderTraversal: `FUNCTION PreorderTraversal(node):
  IF node is null:
    RETURN
  visit node
  PreorderTraversal(left child of node)
  PreorderTraversal(right child of node)

To traverse the whole binary tree, call PreorderTraversal(root)`,

  postorderTraversal: `FUNCTION PostorderTraversal(node):
  IF node is null:
    RETURN
  PostorderTraversal(left child of node)
  PostorderTraversal(right child of node)
  visit node

To traverse the whole binary tree, call PostorderTraversal(root)`,

  morrisTraversal: `FUNCTION MorrisInorder(root):
  current ← root
  WHILE current is not null:
    IF left child of current is null:
      visit current
      current ← right child of current
    ELSE:
      pred ← left child of current
      WHILE pred has right child AND right child of pred ≠ current:
        pred ← right child of pred
      IF right child of pred is null:
        temporarily set right child of pred ← current  // thread
        current ← left child of current
      ELSE:
        restore right child of pred ← null  // unthread
        visit current
        current ← right child of current

Uses only O(1) extra space; restores original tree links after the walk.`,

  topologicalSort: `FUNCTION TopologicalSort(graph):
  temporary ← empty set
  permanent ← empty set
  finishStack ← empty stack

  FUNCTION Visit(vertex):
    IF vertex is in temporary:
      REPORT cycle and stop
    IF vertex is in permanent:
      RETURN
    add vertex to temporary
    FOR each neighbor in adjacency[vertex]:
      Visit(neighbor)
    remove vertex from temporary
    add vertex to permanent
    push vertex onto finishStack

  FOR each vertex in graph:
    IF vertex is not in permanent:
      Visit(vertex)

  RETURN reverse(finishStack)

Vertices and neighbors are taken in sorted order.`,

  kahnAlgorithm: `FUNCTION KahnsAlgorithm(graph):
  inDegree ← map with 0 for every vertex
  FOR each vertex in graph:
    FOR each neighbor in adjacency[vertex]:
      inDegree[neighbor] ← inDegree[neighbor] + 1

  queue ← all vertices with inDegree 0
  order ← empty list

  WHILE queue is not empty:
    vertex ← dequeue front vertex
    append vertex to order
    FOR each neighbor in adjacency[vertex]:
      inDegree[neighbor] ← inDegree[neighbor] - 1
      IF inDegree[neighbor] = 0:
        insert neighbor into queue, keeping it sorted

  IF length(order) ≠ number of vertices:
    REPORT cycle

  RETURN order

Vertices and neighbors are taken in sorted order.`,

  kruskalAlgorithm: `FUNCTION KruskalAlgorithm(vertices, edges):
  make each vertex its own component
  sort edges by ascending weight, ties by vertex names
  selectedEdges ← empty list

  FOR each edge (u, v, w) in sorted edges:
    IF Find(u) ≠ Find(v):
      add edge to selectedEdges
      Union(u, v)
    ELSE:
      skip edge because it would create a cycle

  RETURN selectedEdges`,

  primAlgorithm: `FUNCTION PrimAlgorithm(vertices, edges):
  start ← first vertex in sorted order
  visited ← {start}
  frontier ← priority queue of edges leaving start
  selectedEdges ← empty list

  WHILE frontier is not empty AND not all vertices are visited:
    edge ← extract minimum-weight edge from frontier, ties by vertex names
    IF edge.to is already visited:
      CONTINUE
    add edge to selectedEdges
    mark edge.to as visited
    push every outgoing edge from edge.to to an unvisited vertex into frontier

  RETURN selectedEdges`,

  tarjanAlgorithm: `FUNCTION TarjanAlgorithm(graph):
  index ← 0
  stack ← empty stack
  onStack ← empty set
  indices ← empty map
  lowLink ← empty map
  components ← empty list

  FUNCTION StrongConnect(vertex):
    indices[vertex] ← index
    lowLink[vertex] ← index
    index ← index + 1
    push vertex onto stack
    add vertex to onStack

    FOR each neighbor in adjacency[vertex]:
      IF neighbor is not in indices:
        StrongConnect(neighbor)
        lowLink[vertex] ← MIN(lowLink[vertex], lowLink[neighbor])
      ELSE IF neighbor is in onStack:
        lowLink[vertex] ← MIN(lowLink[vertex], indices[neighbor])

    IF lowLink[vertex] = indices[vertex]:
      component ← empty list
      REPEAT:
        node ← pop stack
        remove node from onStack
        append node to component
      UNTIL node = vertex
      append component to components

  FOR each vertex in graph:
    IF vertex is not in indices:
      StrongConnect(vertex)

  RETURN components

Vertices and neighbors are taken in sorted order.`,

  kosarajuAlgorithm: `FUNCTION KosarajuAlgorithm(graph):
  visited ← empty set
  finishStack ← empty list

  FUNCTION DfsOriginal(vertex):
    mark vertex visited
    FOR each neighbor in adjacency[vertex]:
      IF neighbor is not visited:
        DfsOriginal(neighbor)
    append vertex to finishStack

  FOR each vertex in graph:
    IF vertex is not visited:
      DfsOriginal(vertex)

  transpose ← graph with every edge reversed
  visited ← empty set
  components ← empty list

  FUNCTION DfsTranspose(vertex, component):
    mark vertex visited
    append vertex to component
    FOR each neighbor in transpose[vertex]:
      IF neighbor is not visited:
        DfsTranspose(neighbor, component)

  FOR each vertex in reverse(finishStack):
    IF vertex is not visited:
      component ← empty list
      DfsTranspose(vertex, component)
      append component to components

  RETURN components

Vertices and neighbors are taken in sorted order.`,

  floydWarshallAlgorithm: `FUNCTION FloydWarshall(vertices, edges):
  dist ← matrix filled with ∞
  next ← matrix filled with null

  FOR each vertex i:
    dist[i][i] ← 0
    next[i][i] ← i

  FOR each directed edge (u, v, w):
    IF w < dist[u][v]:
      dist[u][v] ← w
      next[u][v] ← v

  FOR each intermediate vertex k:
    FOR each source vertex i:
      FOR each destination vertex j:
        IF dist[i][k] + dist[k][j] < dist[i][j]:
          dist[i][j] ← dist[i][k] + dist[k][j]
          next[i][j] ← next[i][k]

  IF any dist[i][i] < 0:
    REPORT negative cycle

  RETURN dist, next`,

  fibonacci: `FUNCTION Fibonacci(n):
  dp ← array of size n + 1
  dp[0] ← 0
  IF n ≥ 1:
    dp[1] ← 1

  FOR i FROM 2 TO n:
    dp[i] ← dp[i - 1] + dp[i - 2]

  RETURN dp`,

  coinChange: `FUNCTION CoinChange(coins, amount):
  dp ← array of size amount + 1 filled with ∞
  dp[0] ← 0

  FOR a FROM 1 TO amount:
    FOR each coin c in coins:
      IF c ≤ a AND dp[a - c] + 1 < dp[a]:
        dp[a] ← dp[a - c] + 1

  IF dp[amount] = ∞:
    RETURN -1
  RETURN dp[amount]`,

  lcs: `FUNCTION LongestCommonSubsequence(a, b):
  m ← length of string a
  n ← length of string b
  dp ← (m + 1) × (n + 1) table filled with 0

  FOR i FROM 1 TO m:
    FOR j FROM 1 TO n:
      IF a[i] = b[j]:
        dp[i][j] ← dp[i - 1][j - 1] + 1
      ELSE:
        dp[i][j] ← max(dp[i - 1][j], dp[i][j - 1])

  result ← empty string
  i ← m
  j ← n
  WHILE i > 0 AND j > 0:
    IF a[i] = b[j]:
      prepend a[i] to result
      i ← i - 1
      j ← j - 1
    ELSE IF dp[i - 1][j] ≥ dp[i][j - 1]:
      i ← i - 1
    ELSE:
      j ← j - 1

  RETURN result`,

  editDistance: `FUNCTION EditDistance(a, b):
  m ← length of string a
  n ← length of string b
  dp ← (m + 1) × (n + 1) table filled with 0
  FOR i FROM 0 TO m:
    dp[i][0] ← i
  FOR j FROM 0 TO n:
    dp[0][j] ← j

  FOR i FROM 1 TO m:
    FOR j FROM 1 TO n:
      IF a[i] = b[j]:
        dp[i][j] ← dp[i - 1][j - 1]
      ELSE:
        dp[i][j] ← 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])

  RETURN dp[m][n]`,

  knapsack: `FUNCTION Knapsack(weights, values, W):
  n ← number of items
  dp ← (n + 1) × (W + 1) table filled with 0

  FOR i FROM 1 TO n:
    FOR w FROM 1 TO W:
      IF weights[i] > w:
        dp[i][w] ← dp[i - 1][w]
      ELSE:
        dp[i][w] ← max(dp[i - 1][w], values[i] + dp[i - 1][w - weights[i]])

  RETURN dp[n][W]`,

  lis: `FUNCTION LongestIncreasingSubsequence(a):
  n ← length of array
  dp ← array of size n filled with 1

  FOR i FROM 1 TO n - 1:
    FOR j FROM 0 TO i - 1:
      IF a[j] < a[i] AND dp[j] + 1 > dp[i]:
        dp[i] ← dp[j] + 1

  RETURN maximum of dp`,

  kmp: `FUNCTION KMPSearch(text, pattern):
  n ← length of text
  m ← length of pattern
  lps ← array of size m filled with 0
  len ← 0
  i ← 1
  WHILE i < m:
    IF pattern[i] = pattern[len]:
      len ← len + 1
      lps[i] ← len
      i ← i + 1
    ELSE IF len > 0:
      len ← lps[len - 1]
    ELSE:
      i ← i + 1

  matches ← empty list
  j ← 0
  FOR i FROM 0 TO n - 1:
    WHILE j > 0 AND text[i] ≠ pattern[j]:
      j ← lps[j - 1]
    IF text[i] = pattern[j]:
      j ← j + 1
    IF j = m:
      append i - m + 1 to matches
      j ← lps[j - 1]

  RETURN matches`,

  rabinKarp: `FUNCTION RabinKarpSearch(text, pattern):
  n ← length of text
  m ← length of pattern
  B ← 10
  Q ← 13
  high ← B^(m - 1) mod Q
  p ← hash of pattern
  h ← hash of text[0..m - 1]
  matches ← empty list
  FOR s FROM 0 TO n - m:
    IF h = p AND text[s..s + m - 1] = pattern:
      append s to matches
    IF s < n - m:
      h ← ((h - text[s] × high) × B + text[s + m]) mod Q

  RETURN matches`,

  ahoCorasick: `FUNCTION AhoCorasickSearch(text, patterns):
  goto ← list holding one empty map
  out ← list holding one empty list
  FOR p FROM 0 TO number of patterns - 1:
    node ← 0
    FOR each c in patterns[p]:
      IF c is not a key of goto[node]:
        append a new empty map to goto and an empty list to out
        goto[node][c] ← last index of goto
      node ← goto[node][c]
    append p to out[node]

  fail ← array of size length of goto filled with 0
  queue ← empty queue
  enqueue every child of the root
  WHILE queue is not empty:
    node ← dequeue front
    FOR each c, child in goto[node]:
      f ← fail[node]
      WHILE f ≠ 0 AND c is not a key of goto[f]:
        f ← fail[f]
      fail[child] ← goto[f][c], or 0 if missing
      out[child] ← out[child] + out[fail[child]]
      enqueue child

  matches ← empty list
  state ← 0
  FOR i FROM 0 TO length of text - 1:
    WHILE state ≠ 0 AND text[i] is not a key of goto[state]:
      state ← fail[state]
    state ← goto[state][text[i]], or 0 if missing
    FOR each p in out[state]:
      append [i - length of patterns[p] + 1, p] to matches

  RETURN matches sorted`,

  boyerMoore: `FUNCTION BoyerMooreSearch(text, pattern):
  n ← length of text
  m ← length of pattern
  last ← empty map
  FOR each c in text:
    last[c] ← -1
  FOR j FROM 0 TO m - 1:
    last[pattern[j]] ← j
  matches ← empty list
  s ← 0
  WHILE s ≤ n - m:
    j ← m - 1
    WHILE j ≥ 0 AND pattern[j] = text[s + j]:
      j ← j - 1
    IF j < 0:
      append s to matches
      IF s + m < n:
        s ← s + m - last[text[s + m]]
      ELSE:
        s ← s + 1
    ELSE:
      s ← s + max(1, j - last[text[s + j]])

  RETURN matches`,

  zAlgorithm: `FUNCTION ZAlgorithmSearch(text, pattern):
  m ← length of pattern
  s ← pattern + "$" + text
  N ← length of s
  z ← array of size N filled with 0
  left ← 0
  right ← 0
  FOR i FROM 1 TO N - 1:
    IF i ≤ right:
      z[i] ← min(right - i + 1, z[i - left])
    WHILE i + z[i] < N AND s[z[i]] = s[i + z[i]]:
      z[i] ← z[i] + 1
    IF i + z[i] - 1 > right:
      left ← i
      right ← i + z[i] - 1
  matches ← empty list
  FOR i FROM m + 1 TO N - 1:
    IF z[i] = m:
      append i - m - 1 to matches

  RETURN matches`,
};
