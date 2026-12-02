(function () {
  const topics = [
    {
      id: "arrays-two-pointers", title: "Arrays & Two Pointers", category: "Arrays", difficulty: "Beginner",
      intro: "An array keeps values in index order. Two pointers let us work inward from both ends, so reversing an array needs only one pass and no second array.",
      time: "O(n)", space: "O(1)",
      code: "def reverse(values):\n    left, right = 0, len(values) - 1\n    while left < right:\n        values[left], values[right] = values[right], values[left]\n        left += 1\n        right -= 1\n    return values",
      steps: [
        { state: "[2, 3, 5, 7, 9]", pointers: "left = 0 (2), right = 4 (9)", explanation: "The pointers are at opposite ends. Swap the values at indices 0 and 4." },
        { state: "[9, 3, 5, 7, 2]", pointers: "left = 1 (3), right = 3 (7)", explanation: "Move both pointers inward, then swap the values at indices 1 and 3." },
        { state: "[9, 7, 5, 3, 2]", pointers: "left = 2, right = 2", explanation: "The pointers meet at the center. Every pair has been swapped, so the array is reversed." }
      ]
    },
    {
      id: "recursion", title: "Recursion", category: "Foundations", difficulty: "Beginner",
      intro: "A recursive function solves a smaller version of the same problem. It must have a base case to stop, and each call must make progress toward that case.",
      time: "O(n)", space: "O(n) call stack",
      code: "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))  # 24",
      steps: [
        { state: "factorial(4)\n  → 4 × factorial(3)\n      → 3 × factorial(2)\n          → 2 × factorial(1)", pointers: "Calls move toward the base case n = 1", explanation: "Each call reduces n by one. The base case has not been reached yet, so the calls wait for a result." },
        { state: "factorial(1) = 1", pointers: "Base case reached", explanation: "The base case returns 1 without making another recursive call." },
        { state: "factorial(2) = 2 × 1 = 2\nfactorial(3) = 3 × 2 = 6\nfactorial(4) = 4 × 6 = 24", pointers: "The call stack returns in reverse order", explanation: "Each waiting call multiplies its n by the result below it. The final result is 24." }
      ]
    },
    {
      id: "binary-search", title: "Binary Search", category: "Arrays", difficulty: "Beginner",
      intro: "On a sorted array, binary search checks the middle value and discards the half that cannot contain the target. The remaining range shrinks by half each step.",
      time: "O(log n)", space: "O(1)",
      code: "def binary_search(values, target):\n    low, high = 0, len(values) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if values[mid] == target:\n            return mid\n        if values[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
      steps: [
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 0, high = 5, mid = 2 → values[2] = 7", explanation: "7 is less than 10. Discard indices 0 through 2 and search the right half." },
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 3, high = 5, mid = 4 → values[4] = 14", explanation: "14 is greater than 10. Discard indices 4 and 5, keeping the left part of this range." },
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 3, high = 3, mid = 3 → values[3] = 10", explanation: "The middle value matches the target. Its index is 3." }
      ]
    },
    {
      id: "stack-queue", title: "Stack & Queue", category: "Structures", difficulty: "Beginner",
      intro: "A stack is last-in, first-out (LIFO): add and remove at the top. A queue is first-in, first-out (FIFO): add at the back and remove from the front.",
      time: "O(1) per end operation", space: "O(n) for n stored values",
      code: "from collections import deque\n\nstack = []\nstack.append(\"A\")       # push\nstack.append(\"B\")       # push\nstack_item = stack.pop() # pop B\n\nqueue = deque()\nqueue.append(\"A\")        # enqueue\nqueue.append(\"B\")        # enqueue\nqueue_item = queue.popleft()  # dequeue A",
      steps: [
        { state: "Stack: []\nQueue: []", pointers: "stack top: empty · queue front: empty", explanation: "Both structures start empty. We will add A, then B, to each." },
        { state: "Stack: [A, B]\nQueue: [A, B]", pointers: "stack top: B · queue front: A", explanation: "B is now on top of the stack, while A remains at the front of the queue." },
        { state: "Stack after pop: [A]\nQueue after dequeue: [B]", pointers: "stack removed B · queue removed A", explanation: "The stack removes the newest item (B); the queue removes the oldest item (A)." }
      ]
    },
    {
      id: "linked-list", title: "Linked List", category: "Structures", difficulty: "Beginner",
      intro: "A singly linked list stores values in nodes. Each node points to the next one, so traversal follows links from the head; finding a value may require visiting every node.",
      time: "O(n) to search", space: "O(1) extra space",
      code: "def find(head, target):\n    current = head\n    while current is not None:\n        if current.value == target:\n            return current\n        current = current.next\n    return None",
      steps: [
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(3) · index = 0", explanation: "Start at the head. The value 3 does not match the target, so follow the next link." },
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(5) · index = 1", explanation: "The value 5 does not match either. Move to the next node." },
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(8) · index = 2", explanation: "The current value matches 8, so return this node without traversing the rest." }
      ]
    },
    {
      id: "basic-sorting", title: "Basic Sorting", category: "Sorting", difficulty: "Beginner",
      intro: "Bubble sort compares adjacent values and swaps them when they are out of order. After each full pass, the largest remaining value has moved to the end.",
      time: "O(n²)", space: "O(1)",
      code: "def bubble_sort(values):\n    for end in range(len(values) - 1, 0, -1):\n        for i in range(end):\n            if values[i] > values[i + 1]:\n                values[i], values[i + 1] = values[i + 1], values[i]\n    return values",
      steps: [
        { state: "[4, 2, 3]", pointers: "compare indices 0 and 1: 4 > 2", explanation: "The pair is out of order, so swap it. The list becomes [2, 4, 3]." },
        { state: "[2, 4, 3]", pointers: "compare indices 1 and 2: 4 > 3", explanation: "Swap this pair too. The list becomes [2, 3, 4], with the largest value at the end." },
        { state: "[2, 3, 4]", pointers: "next pass: no adjacent swaps needed", explanation: "The values are now in ascending order. A production implementation can stop early after a pass with no swaps." }
      ]
    },
    {
      id: "selection-insertion-sort", title: "Selection & Insertion Sort", category: "Sorting", difficulty: "Beginner",
      intro: "Selection sort scans the unsorted suffix for its minimum; insertion sort shifts larger values to make room for a key. Both grow a sorted prefix from the left.",
      time: "O(n²)", space: "O(1)", visual: "sort",
      codeByMode: {
        selection: "#include <algorithm>\n#include <cstddef>\n#include <vector>\n\nvoid selectionSort(std::vector<int>& values) {\n    for (std::size_t i = 0; i < values.size(); ++i) {\n        std::size_t minIndex = i;\n        for (std::size_t j = i + 1; j < values.size(); ++j) {\n            if (values[j] < values[minIndex]) minIndex = j;\n        }\n        std::swap(values[i], values[minIndex]);\n    }\n}",
        insertion: "#include <cstddef>\n#include <vector>\n\nvoid insertionSort(std::vector<int>& values) {\n    for (std::size_t i = 1; i < values.size(); ++i) {\n        const int key = values[i];\n        std::size_t j = i;\n        while (j > 0 && values[j - 1] > key) {\n            values[j] = values[j - 1];\n            --j;\n        }\n        values[j] = key;\n    }\n}"
      }
    },
    {
      id: "merge-sort", title: "Merge Sort", category: "Sorting", difficulty: "Intermediate",
      intro: "Merge sort divides the range until each piece has one value, then merges neighboring sorted pieces. Each level processes n values and there are log n levels.",
      time: "O(n log n)", space: "O(n)", visual: "merge",
      code: "#include <algorithm>\n#include <vector>\n\nvoid merge(std::vector<int>& values, int left, int mid, int right) {\n    std::vector<int> temp;\n    int i = left;\n    int j = mid + 1;\n    while (i <= mid && j <= right) {\n        if (values[i] <= values[j]) temp.push_back(values[i++]);\n        else temp.push_back(values[j++]);\n    }\n    while (i <= mid) temp.push_back(values[i++]);\n    while (j <= right) temp.push_back(values[j++]);\n    std::copy(temp.begin(), temp.end(), values.begin() + left);\n}\n\nvoid mergeSort(std::vector<int>& values, int left, int right) {\n    if (left >= right) return;\n    const int mid = left + (right - left) / 2;\n    mergeSort(values, left, mid);\n    mergeSort(values, mid + 1, right);\n    merge(values, left, mid, right);\n}"
    },
    {
      id: "sliding-window", title: "Sliding Window", category: "Arrays", difficulty: "Intermediate",
      intro: "A fixed-size window tracks a contiguous range. After the first sum, subtract the value leaving the window and add the value entering it instead of summing k values again.",
      time: "O(n)", space: "O(1)", visual: "window",
      code: "#include <algorithm>\n#include <cstddef>\n#include <vector>\n\nlong long maxSumSubarray(const std::vector<int>& values, std::size_t k) {\n    if (k == 0 || k > values.size()) return 0;\n    long long currentSum = 0;\n    for (std::size_t i = 0; i < k; ++i) currentSum += values[i];\n    long long maxSum = currentSum;\n    for (std::size_t right = k; right < values.size(); ++right) {\n        currentSum -= values[right - k];\n        currentSum += values[right];\n        maxSum = std::max(maxSum, currentSum);\n    }\n    return maxSum;\n}"
    },
    {
      id: "hashing-frequency-map", title: "Hashing & Frequency Map", category: "Data structures", difficulty: "Intermediate",
      intro: "An unordered_map hashes each key to a bucket and stores its value there. Frequency counting uses average O(1) lookup and update per element; worst-case collisions can be slower.",
      time: "O(n) average", space: "O(n)", visual: "hash",
      code: "#include <unordered_map>\n#include <vector>\n\nstd::unordered_map<int, int> frequencyCount(const std::vector<int>& values) {\n    std::unordered_map<int, int> frequency;\n    for (int value : values) {\n        ++frequency[value];\n    }\n    return frequency;\n}"
    },
    {
      id: "binary-search-tree", title: "Binary Search Tree", category: "Trees", difficulty: "Intermediate",
      intro: "A binary search tree sends smaller values left and larger values right. Search and insert take O(log n) on a reasonably balanced tree, but O(n) in the worst case.",
      time: "O(log n) average · O(n) worst", space: "O(h) call stack", visual: "bst",
      codeByMode: {
        insert: "#include <iostream>\n\nstruct Node {\n    int value;\n    Node* left = nullptr;\n    Node* right = nullptr;\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node{value};\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nNode* search(Node* root, int target) {\n    if (root == nullptr || root->value == target) return root;\n    if (target < root->value) return search(root->left, target);\n    return search(root->right, target);\n}",
        search: "#include <iostream>\n\nstruct Node {\n    int value;\n    Node* left = nullptr;\n    Node* right = nullptr;\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node{value};\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nNode* search(Node* root, int target) {\n    if (root == nullptr || root->value == target) return root;\n    if (target < root->value) return search(root->left, target);\n    return search(root->right, target);\n}"
      }
    },
    {
      id: "graph-traversal", title: "Graph Traversal: BFS & DFS", category: "Graphs", difficulty: "Intermediate",
      intro: "Breadth-first search explores a graph with a queue; depth-first search follows a path using a stack. A visited set prevents revisiting nodes and handles cycles.",
      time: "O(V + E)", space: "O(V)", visual: "graph",
      codeByMode: {
        bfs: "#include <queue>\n#include <vector>\n\nstd::vector<int> bfs(const std::vector<std::vector<int>>& graph, int start) {\n    std::vector<bool> visited(graph.size(), false);\n    std::queue<int> pending;\n    std::vector<int> order;\n    visited[start] = true;\n    pending.push(start);\n    while (!pending.empty()) {\n        int node = pending.front();\n        pending.pop();\n        order.push_back(node);\n        for (int next : graph[node]) {\n            if (!visited[next]) {\n                visited[next] = true;\n                pending.push(next);\n            }\n        }\n    }\n    return order;\n}",
        dfs: "#include <vector>\n\nstd::vector<int> dfs(const std::vector<std::vector<int>>& graph, int start) {\n    std::vector<bool> visited(graph.size(), false);\n    std::vector<int> pending{start};\n    std::vector<int> order;\n    while (!pending.empty()) {\n        int node = pending.back();\n        pending.pop_back();\n        if (visited[node]) continue;\n        visited[node] = true;\n        order.push_back(node);\n        for (auto it = graph[node].rbegin(); it != graph[node].rend(); ++it) {\n            if (!visited[*it]) pending.push_back(*it);\n        }\n    }\n    return order;\n}"
    }
    }
  ];

  const categories = ["All topics", "Arrays", "Foundations", "Sorting", "Structures", "Data structures", "Trees", "Graphs"];
  const sortValues = [6, 3, 8, 2, 5];
  const mergeValues = [8, 3, 6, 2, 7, 1];
  const windowValues = [2, 1, 5, 1, 3, 2];
  const frequencyValues = [4, 2, 4, 1, 2, 4];
  const graphEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]];
  let activeTopicId = topics[0].id;
  let activeStep = 0;
  let activeMode = "";
  let activeFilter = "All topics";
  let searchQuery = "";
  let playTimer = null;
  let speed = 900;

  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };
  const copy = function (values) { return values.slice(); };
  const codeFor = function (topic, mode) { return topic.codeByMode ? topic.codeByMode[mode] : topic.code; };
  const modeFor = function (topic) {
    if (topic.visual === "sort") return activeMode || "selection";
    if (topic.visual === "bst") return activeMode || "insert";
    if (topic.visual === "graph") return activeMode || "bfs";
    return "";
  };

  function traceSort(mode) {
    const values = copy(sortValues);
    const frames = [{ values: copy(values), line: mode === "selection" ? 6 : 5, sorted: mode === "selection" ? 0 : 1, explanation: "Start with an unsorted array. The sorted prefix will grow from the left." }];
    if (mode === "selection") {
      for (let i = 0; i < values.length; i += 1) {
        let minIndex = i;
        frames.push({ values: copy(values), line: 7, sorted: i, scan: i, minIndex: minIndex, explanation: "Assume the first unsorted value is the minimum." });
        for (let j = i + 1; j < values.length; j += 1) {
          frames.push({ values: copy(values), line: 9, sorted: i, scan: j, minIndex: minIndex, explanation: "Compare this value with the minimum found so far." });
          if (values[j] < values[minIndex]) {
            minIndex = j;
            frames.push({ values: copy(values), line: 9, sorted: i, scan: j, minIndex: minIndex, explanation: "A smaller value was found; move the minimum marker." });
          }
        }
        const held = values[i];
        values[i] = values[minIndex];
        values[minIndex] = held;
        frames.push({ values: copy(values), line: 10, sorted: i + 1, scan: i, minIndex: i, explanation: "Place the minimum at the left edge of the unsorted suffix." });
      }
    } else {
      for (let i = 1; i < values.length; i += 1) {
        const key = values[i];
        let j = i;
        frames.push({ values: copy(values), line: 6, sorted: i, keyIndex: i, scan: i, key: key, explanation: "Hold this value as the key; the prefix before it is already sorted." });
        while (j > 0 && values[j - 1] > key) {
          frames.push({ values: copy(values), line: 9, sorted: i, keyIndex: null, scan: j - 1, key: key, keyHeld: true, explanation: "The value to the left is larger than the key, so shift it one place right." });
          values[j] = values[j - 1];
          j -= 1;
          frames.push({ values: copy(values), line: 10, sorted: i, keyIndex: null, scan: j, key: key, keyHeld: true, explanation: "Move the scan position left to find where the key belongs." });
        }
        values[j] = key;
        frames.push({ values: copy(values), line: 12, sorted: i + 1, keyIndex: j, scan: j, key: key, explanation: "Insert the key into its sorted position; the sorted prefix grows by one." });
      }
    }
    frames.push({ values: copy(values), line: mode === "selection" ? 10 : 12, sorted: values.length, explanation: "The full array is now sorted in ascending order." });
    return frames;
  }

  function traceMerge() {
    const values = copy(mergeValues);
    const frames = [{ values: copy(values), line: 18, low: 0, high: values.length - 1, phase: "start", explanation: "Begin with the full range. Each split creates two smaller ranges." }];
    function sort(left, right) {
      if (left >= right) return;
      const mid = left + Math.floor((right - left) / 2);
      frames.push({ values: copy(values), line: 19, low: left, mid: mid, high: right, phase: "split", explanation: "Split this range into a left half and a right half." });
      sort(left, mid);
      sort(mid + 1, right);
      let i = left;
      let j = mid + 1;
      const merged = [];
      while (i <= mid && j <= right) {
        frames.push({ values: copy(values), line: 9, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "compare", explanation: "Compare the front values of both sorted halves." });
        if (values[i] <= values[j]) merged.push(values[i++]);
        else merged.push(values[j++]);
        frames.push({ values: copy(values), line: 9, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the smaller value to the temporary merged range." });
      }
      while (i <= mid) {
        merged.push(values[i++]);
        frames.push({ values: copy(values), line: 12, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the remaining value from the left half." });
      }
      while (j <= right) {
        merged.push(values[j++]);
        frames.push({ values: copy(values), line: 13, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the remaining value from the right half." });
      }
      for (let offset = 0; offset < merged.length; offset += 1) values[left + offset] = merged[offset];
      frames.push({ values: copy(values), line: 14, low: left, mid: mid, high: right, merged: copy(merged), phase: "copy", explanation: "Copy the merged sorted range back into the array." });
    }
    sort(0, values.length - 1);
    frames.push({ values: copy(values), line: 22, low: 0, high: values.length - 1, phase: "done", explanation: "All recursive ranges have merged; the array is sorted." });
    return frames;
  }

  function traceWindow() {
    const k = 3;
    let currentSum = 0;
    const frames = [{ values: copy(windowValues), line: 8, start: 0, currentSum: 0, maxSum: 0, explanation: "Add the first k values to create the initial window." }];
    for (let i = 0; i < k; i += 1) {
      currentSum += windowValues[i];
      frames.push({ values: copy(windowValues), line: 8, start: 0, currentSum: currentSum, maxSum: 0, incoming: i, explanation: "Add this value to the initial window sum." });
    }
    let maxSum = currentSum;
    frames.push({ values: copy(windowValues), line: 9, start: 0, currentSum: currentSum, maxSum: maxSum, explanation: "The first complete window is the best sum seen so far." });
    for (let right = k; right < windowValues.length; right += 1) {
      const start = right - k + 1;
      currentSum -= windowValues[right - k];
      frames.push({ values: copy(windowValues), line: 11, start: start - 1, outgoing: right - k, currentSum: currentSum, maxSum: maxSum, explanation: "Subtract the value that is leaving the left side of the window." });
      currentSum += windowValues[right];
      maxSum = Math.max(maxSum, currentSum);
      frames.push({ values: copy(windowValues), line: 13, start: start, incoming: right, outgoing: right - k, currentSum: currentSum, maxSum: maxSum, explanation: "Add the incoming value, slide right once, then compare the updated sum with maxSum." });
    }
    frames.push({ values: copy(windowValues), line: 15, start: windowValues.length - k, currentSum: currentSum, maxSum: maxSum, explanation: "The maximum sum of any size-3 window is " + maxSum + "." });
    return frames;
  }

  function traceHash() {
    const buckets = {};
    const frames = [{ values: copy(frequencyValues), buckets: {}, currentIndex: -1, line: 5, explanation: "The map starts empty. Process each value and update its frequency." }];
    frequencyValues.forEach(function (value, index) {
      const hashBucket = value % 5;
      const found = Object.prototype.hasOwnProperty.call(buckets, value);
      buckets[value] = (buckets[value] || 0) + 1;
      frames.push({
        values: copy(frequencyValues), buckets: Object.assign({}, buckets), currentIndex: index, key: value,
        hashBucket: hashBucket, lookup: found ? "hit" : "miss", line: 7,
        explanation: found
          ? "Hash the key to its bucket, find the existing entry, and increment its count."
          : "Hash the key to its bucket. No matching key exists yet, so create it with count 1."
      });
    });
    frames.push({ values: copy(frequencyValues), buckets: Object.assign({}, buckets), currentIndex: -1, line: 9, explanation: "The map now contains the frequency of every distinct value." });
    return frames;
  }

  function traceBst(mode) {
    const initial = [8, 3, 10, 1, 6];
    const target = mode === "insert" ? 7 : 6;
    const nodes = [];
    function findNode(value) { return nodes.find(function (node) { return node.value === value; }); }
    function addNode(value) {
      const node = { value: value, left: null, right: null };
      nodes.push(node);
      let current = findNode(8);
      if (value === 8) return;
      while (true) {
        if (value < current.value) {
          if (!current.left) { current.left = value; return; }
          current = findNode(current.left);
        } else {
          if (!current.right) { current.right = value; return; }
          current = findNode(current.right);
        }
      }
    }
    initial.forEach(addNode);
    const frames = [];
    let currentValue = 8;
    let parentValue = null;
    let path = [];
    frames.push({ nodes: nodes.slice(), current: currentValue, parent: parentValue, path: copy(path), target: target, line: mode === "insert" ? 10 : 17, explanation: "Start at the root and compare the target with the current node." });
    while (currentValue !== null) {
      const current = findNode(currentValue);
      path.push(currentValue);
      if (target === currentValue) {
        frames.push({ nodes: nodes.slice(), current: currentValue, parent: parentValue, path: copy(path), target: target, line: mode === "insert" ? 13 : 17, found: true, explanation: mode === "insert" ? "This value already exists, so insertion leaves the tree unchanged." : "The current node matches the target; the search is complete." });
        return frames;
      }
      const direction = target < currentValue ? "left" : "right";
      frames.push({ nodes: nodes.slice(), current: currentValue, parent: parentValue, path: copy(path), target: target, direction: direction, line: mode === "insert" ? (direction === "left" ? 11 : 12) : (direction === "left" ? 19 : 20), explanation: target + (direction === "left" ? " is smaller than " : " is larger than ") + currentValue + "; follow the " + direction + " child." });
      parentValue = currentValue;
      currentValue = current[direction];
    }
    if (mode === "insert") {
      addNode(target);
      frames.push({ nodes: nodes.slice(), current: target, parent: parentValue, path: copy(path), target: target, inserted: true, line: 10, explanation: "The child pointer was empty, so create the new node here." });
    } else {
      frames.push({ nodes: nodes.slice(), current: null, parent: parentValue, path: copy(path), target: target, line: 18, found: false, explanation: "The search reached an empty child, so the target is not in this tree." });
    }
    return frames;
  }

  function traceGraph(mode) {
    const adjacency = [[1, 2], [0, 3, 4], [0, 4], [1, 5], [1, 2, 5], [3, 4]];
    const discovered = new Set([0]);
    const visited = new Set();
    const order = [];
    const frontier = [0];
    const frames = [{ frontier: copy(frontier), order: [], visited: [], line: mode === "bfs" ? 9 : 5, explanation: "Start at node 0. The frontier stores nodes that still need processing." }];
    while (frontier.length) {
      const node = mode === "bfs" ? frontier.shift() : frontier.pop();
      if (visited.has(node)) {
        frames.push({ node: node, frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: 10, explanation: "This node was already visited through another path, so discard this duplicate stack entry." });
        continue;
      }
      visited.add(node);
      order.push(node);
      frames.push({ node: node, frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 13 : 13, explanation: "Visit node " + node + " and add it to the traversal order." });
      const neighbors = mode === "bfs" ? adjacency[node] : adjacency[node].slice().reverse();
      neighbors.forEach(function (next) {
        frames.push({ node: node, edge: [node, next], frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 14 : 14, explanation: "Inspect edge " + node + " → " + next + " and check whether the neighbor is unvisited." });
        const shouldEnqueue = mode === "bfs" ? !discovered.has(next) : !visited.has(next);
        if (shouldEnqueue) {
          if (mode === "bfs") discovered.add(next);
          frontier.push(next);
          frames.push({ node: node, edge: [node, next], frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 17 : 16, explanation: "Add node " + next + " to the " + (mode === "bfs" ? "queue" : "stack") + " so it will be visited later." });
        }
      });
    }
    frames.push({ frontier: [], order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 21 : 20, explanation: "The frontier is empty. Every reachable node has been visited." });
    return frames;
  }

  function framesFor(topic) {
    if (topic.visual === "sort") return traceSort(modeFor(topic));
    if (topic.visual === "merge") return traceMerge();
    if (topic.visual === "window") return traceWindow();
    if (topic.visual === "hash") return traceHash();
    if (topic.visual === "bst") return traceBst(modeFor(topic));
    if (topic.visual === "graph") return traceGraph(modeFor(topic));
    return topic.steps.map(function (step, index) {
      return { line: index + 1, explanation: step.explanation, state: step.state, pointers: step.pointers };
    });
  }

  function codeMarkup(code, activeLine) {
    return code.split("\n").map(function (line, index) {
      const number = index + 1;
      return '<span class="dsa-code-line' + (number === activeLine ? " is-active" : "") + '" data-line="' + number + '"' +
        (number === activeLine ? ' aria-current="true"' : "") + '><span class="dsa-line-number">' + number + '</span>' + esc(line || " ") + '</span>';
    }).join("");
  }

  function barsMarkup(frame) {
    const max = Math.max.apply(null, frame.values.concat([1]));
    const occurrences = {};
    return '<div class="dsa-bars" role="img" aria-label="Array values shown as animated bars">' +
      frame.values.map(function (value, index) {
        const occurrence = occurrences[value] || 0;
        occurrences[value] = occurrence + 1;
        const classes = ["dsa-bar"];
        if (index < (frame.sorted || 0)) classes.push("is-sorted");
        if (index === frame.minIndex) classes.push("is-minimum");
        if (index === frame.scan) classes.push("is-scanning");
        if (index === frame.keyIndex) classes.push("is-key");
        if (frame.low !== undefined && index >= frame.low && index <= frame.high) classes.push("is-range");
        if (frame.leftPointer === index) classes.push("is-left-pointer");
        if (frame.rightPointer === index) classes.push("is-right-pointer");
        return '<div class="' + classes.join(" ") + '" data-value="' + value + '" data-bar-key="' + value + ":" + occurrence + '" style="--bar-height:' + Math.max(14, value / max * 100) + '%"><span>' + value + '</span><small>' + index + '</small></div>';
      }).join("") + "</div>";
  }

  function graphFrame(frame, mode) {
    const points = [{ x: 45, y: 45 }, { x: 145, y: 45 }, { x: 245, y: 45 }, { x: 145, y: 145 }, { x: 245, y: 145 }, { x: 345, y: 95 }];
    const edges = graphEdges.map(function (edge) {
      const active = frame.edge && frame.edge[0] === edge[0] && frame.edge[1] === edge[1] ||
        frame.edge && frame.edge[0] === edge[1] && frame.edge[1] === edge[0];
      return '<line class="dsa-graph-edge' + (active ? " is-active" : "") + '" x1="' + points[edge[0]].x + '" y1="' + points[edge[0]].y + '" x2="' + points[edge[1]].x + '" y2="' + points[edge[1]].y + '"/>';
    }).join("");
    const nodes = points.map(function (point, index) {
      const visited = frame.visited && frame.visited.indexOf(index) >= 0;
      return '<g class="dsa-graph-node' + (visited ? " is-visited" : "") + (frame.node === index ? " is-current" : "") + '" transform="translate(' + point.x + " " + point.y + ')"><circle r="19"/><text text-anchor="middle" dy=".35em">' + index + "</text></g>";
    }).join("");
    return '<div class="dsa-graph-layout"><svg class="dsa-graph-svg" viewBox="0 0 390 190" role="img" aria-label="Six-node graph traversal diagram">' + edges + nodes + '</svg><div class="dsa-frontier"><div><small>' + (mode === "bfs" ? "QUEUE · FRONT → BACK" : "STACK · BOTTOM → TOP") + '</small><strong>' + esc((frame.frontier || []).join(" → ") || "empty") + '</strong></div><div><small>TRAVERSAL ORDER</small><strong>' + esc((frame.order || []).join(" → ") || "—") + "</strong></div></div></div>";
  }

  function bstDiagram(frame) {
    const byValue = {};
    frame.nodes.forEach(function (node) { byValue[node.value] = node; });
    const ordered = [];
    function visit(value, depth) {
      if (value === null || value === undefined) return;
      const node = byValue[value];
      if (!node) return;
      visit(node.left, depth + 1);
      ordered.push({ value: value, depth: depth });
      visit(node.right, depth + 1);
    }
    visit(8, 0);
    const coords = {};
    ordered.forEach(function (node, index) {
      coords[node.value] = { x: 40 + index * (400 / Math.max(1, ordered.length - 1)), y: 35 + node.depth * 65 };
    });
    const lines = frame.nodes.map(function (node) {
      return ["left", "right"].map(function (direction) {
        const child = node[direction];
        if (child === null || child === undefined || !coords[child]) return "";
        const active = frame.path && frame.path.indexOf(node.value) >= 0 && frame.path.indexOf(child) >= 0;
        return '<line class="dsa-tree-edge' + (active ? " is-active" : "") + '" x1="' + coords[node.value].x + '" y1="' + coords[node.value].y + '" x2="' + coords[child].x + '" y2="' + coords[child].y + '"/>';
      }).join("");
    }).join("");
    const nodes = ordered.map(function (node) {
      const classes = ["dsa-tree-node"];
      if (frame.path && frame.path.indexOf(node.value) >= 0) classes.push("is-visited");
      if (frame.current === node.value) classes.push("is-current");
      if (frame.inserted && frame.current === node.value) classes.push("is-inserted");
      return '<g class="' + classes.join(" ") + '" transform="translate(' + coords[node.value].x + " " + coords[node.value].y + ')"><circle r="18"/><text text-anchor="middle" dy=".35em">' + node.value + "</text></g>";
    }).join("");
    return '<div class="dsa-tree-wrap"><svg class="dsa-tree-svg" viewBox="0 0 480 190" role="img" aria-label="Binary search tree showing the current comparison">' + lines + nodes + '</svg><p class="dsa-tree-status">' +
      (frame.inserted ? "Inserted " + frame.target + " into the empty child." : frame.found ? "Found target " + frame.target + "." :
        frame.direction ? "Compare " + frame.target + " with " + frame.current + " · go " + frame.direction + "." : "Target: " + frame.target) + "</p></div>";
  }

  function visualMarkup(topic, frame) {
    const mode = modeFor(topic);
    let controls = "";
    if (topic.visual === "sort") controls = '<div class="dsa-mode-switch" aria-label="Choose sorting algorithm"><button type="button" data-dsa-mode="selection"' + (mode === "selection" ? ' aria-pressed="true"' : "") + '>Selection sort</button><button type="button" data-dsa-mode="insertion"' + (mode === "insertion" ? ' aria-pressed="true"' : "") + '>Insertion sort</button></div>';
    if (topic.visual === "bst") controls = '<div class="dsa-mode-switch" aria-label="Choose tree operation"><button type="button" data-dsa-mode="insert"' + (mode === "insert" ? ' aria-pressed="true"' : "") + '>Insert 7</button><button type="button" data-dsa-mode="search"' + (mode === "search" ? ' aria-pressed="true"' : "") + '>Search 6</button></div>';
    if (topic.visual === "graph") controls = '<div class="dsa-mode-switch" aria-label="Choose graph traversal"><button type="button" data-dsa-mode="bfs"' + (mode === "bfs" ? ' aria-pressed="true"' : "") + '>BFS · Queue</button><button type="button" data-dsa-mode="dfs"' + (mode === "dfs" ? ' aria-pressed="true"' : "") + '>DFS · Stack</button></div>';

    let diagram = "";
    if (topic.visual === "sort") {
      diagram = barsMarkup(frame) + '<p class="dsa-visual-note">Sorted prefix <strong>' + (frame.sorted || 0) + " / " + frame.values.length + "</strong>" +
        (frame.key !== undefined ? ' · Key <strong>' + frame.key + "</strong>" + (frame.keyHeld ? " · held aside" : "") : frame.minIndex !== undefined ? ' · Minimum <strong>' + frame.values[frame.minIndex] + "</strong>" : "") + "</p>";
    } else if (topic.visual === "merge") {
      const halves = frame.phase === "split"
        ? '<div class="dsa-merge-halves"><div><small>LEFT HALF</small><strong>' + esc(frame.values.slice(frame.low, frame.mid + 1).join(" · ")) + '</strong></div><div><small>RIGHT HALF</small><strong>' + esc(frame.values.slice(frame.mid + 1, frame.high + 1).join(" · ")) + "</strong></div></div>"
        : frame.merged && frame.merged.length
          ? '<div class="dsa-merge-halves"><div><small>TEMP · MERGED IN ORDER</small><strong>' + esc(frame.merged.join(" · ")) + "</strong></div></div>"
          : "";
      diagram = '<div class="dsa-merge-range">ACTIVE RANGE <strong>[' + frame.low + "…" + frame.high + "]</strong>" +
        (frame.mid !== undefined ? ' · halves <strong>[' + frame.low + "…" + frame.mid + "]</strong> + <strong>[" + (frame.mid + 1) + "…" + frame.high + "]</strong>" : "") + "</div>" +
        barsMarkup(frame) + halves + '<p class="dsa-visual-note">' + esc(frame.phase === "compare" ? "Left pointer " + frame.leftPointer + " · right pointer " + frame.rightPointer : frame.phase === "split" ? "Divide this range into smaller halves." : "Merged values: [" + (frame.merged || []).join(", ") + "]") + "</p>";
    } else if (topic.visual === "window") {
      diagram = '<div class="dsa-window-array">' + frame.values.map(function (value, index) {
        const inside = index >= frame.start && index < frame.start + 3;
        return '<div class="dsa-window-cell' + (inside ? " is-in-window" : "") + (index === frame.outgoing ? " is-outgoing" : "") + (index === frame.incoming ? " is-incoming" : "") + '"><strong>' + value + '</strong><small>[' + index + "]</small></div>";
      }).join("") + '</div><div class="dsa-window-readouts"><div><small>CURRENT SUM</small><strong>' + frame.currentSum + '</strong></div><div><small>MAX SUM</small><strong>' + frame.maxSum + '</strong></div>' +
        (frame.outgoing !== undefined ? '<div><small>OUTGOING −</small><strong>' + frame.values[frame.outgoing] + '</strong></div>' : "") +
        (frame.incoming !== undefined ? '<div><small>INCOMING +</small><strong>' + frame.values[frame.incoming] + "</strong></div>" : "") + "</div>";
    } else if (topic.visual === "hash") {
      const bucketCount = 5;
      diagram = '<div class="dsa-hash-layout"><div class="dsa-hash-array"><small>INPUT · CURRENT</small><div>' + frame.values.map(function (value, index) {
        return '<span class="' + (index === frame.currentIndex ? "is-current" : "") + '">' + value + "</span>";
      }).join("") + '</div><p>' + (frame.key !== undefined ? "hash(" + frame.key + ") → bucket " + frame.hashBucket + " · " + frame.lookup.toUpperCase() : "Average lookup · O(1)") + '</p></div><div class="dsa-hash-buckets">' +
        Array.from({ length: bucketCount }, function (_, index) {
          const entries = Object.keys(frame.buckets || {}).filter(function (key) { return Number(key) % bucketCount === index; });
          return '<div class="dsa-hash-bucket"><small>BUCKET ' + index + '</small><strong>' + (entries.length ? entries.map(function (key) { return "[" + key + " → " + frame.buckets[key] + "]"; }).join(" · ") : "—") + "</strong></div>";
        }).join("") + "</div></div>";
    } else if (topic.visual === "bst") diagram = bstDiagram(frame);
    else if (topic.visual === "graph") diagram = graphFrame(frame, mode);
    return '<section class="dsa-visual-panel"><div class="dsa-visual-heading"><div><p class="eyebrow">LIVE ALGORITHM TRACE</p><h3>' + esc(topic.visual === "sort" ? "Sorted prefix" : topic.visual === "merge" ? "Divide, then merge" : topic.visual === "window" ? "Fixed-size window · k = 3" : topic.visual === "hash" ? "Hash buckets · illustrative view" : topic.visual === "bst" ? "Compare and branch" : "Visited nodes and frontier") + '</h3></div>' + controls + '</div>' + diagram + "</section>";
  }

  function chapterNavMarkup(topic) {
    const filtered = topics.filter(function (item) {
      const matchesCategory = activeFilter === "All topics" || item.category === activeFilter;
      const matchesSearch = !searchQuery || item.title.toLowerCase().indexOf(searchQuery) >= 0 || item.category.toLowerCase().indexOf(searchQuery) >= 0;
      return matchesCategory && matchesSearch;
    });
    return '<div class="dsa-browse-tools"><label class="dsa-topic-search"><span aria-hidden="true">⌕</span><input type="search" data-dsa-search aria-label="Search DSA topics" placeholder="Find a chapter..." value="' + esc(searchQuery) + '"></label>' +
      '<label class="dsa-category-filter"><span class="sr-only">Filter DSA topics by category</span><select data-dsa-category>' +
      categories.map(function (category) { return '<option value="' + esc(category) + '"' + (activeFilter === category ? " selected" : "") + ">" + esc(category) + "</option>"; }).join("") +
      '</select></label></div><div class="dsa-topic-list">' + filtered.map(function (item) {
        const index = topics.indexOf(item);
        const active = item.id === topic.id;
        return '<button class="dsa-topic-link' + (active ? " active" : "") + '" type="button" data-dsa-topic="' + item.id + '"' +
          (active ? ' aria-current="page"' : "") + '><span>' + String(index + 1).padStart(2, "0") + '</span><span class="dsa-topic-label">' + esc(item.title) + '</span><small>' + esc(item.difficulty) + "</small></button>";
      }).join("") + (filtered.length ? "" : '<p class="dsa-no-topics">No chapters match this filter.</p>') + "</div>";
  }

  function render() {
    const nav = document.getElementById("dsa-topic-nav");
    const content = document.getElementById("dsa-guide-content");
    if (!nav || !content) return;
    const topic = topics.find(function (item) { return item.id === activeTopicId; }) || topics[0];
    activeTopicId = topic.id;
    const frames = framesFor(topic);
    activeStep = Math.max(0, Math.min(activeStep, frames.length - 1));
    const frame = frames[activeStep];
    const code = codeFor(topic, modeFor(topic));
    const previousBars = new Map(Array.from(content.querySelectorAll(".dsa-bar")).map(function (bar) {
      const rect = bar.getBoundingClientRect();
      return [bar.dataset.barKey, { left: rect.left, height: rect.height }];
    }));
    nav.innerHTML = chapterNavMarkup(topic);
    const codeLanguage = topic.visual ? "C++ example" : "Python example";
    const visual = topic.visual ? visualMarkup(topic, frame) : "";
    const controls = topic.visual
      ? '<div class="dsa-playback-controls"><button class="button button-primary" type="button" data-dsa-play>' + (playTimer ? "Pause" : "Play") + '</button>' +
        '<button class="button button-secondary" type="button" data-dsa-step="-1"' + (activeStep === 0 ? " disabled" : "") + '>Prev Step</button>' +
        '<button class="button button-secondary" type="button" data-dsa-step="1"' + (activeStep === frames.length - 1 ? " disabled" : "") + '>Next Step</button>' +
        '<button class="button button-secondary" type="button" data-dsa-reset>Reset</button>' +
        '<label class="dsa-speed-control">Speed<select data-dsa-speed aria-label="Animation speed"><option value="1400"' + (speed === 1400 ? " selected" : "") + '>0.65×</option><option value="900"' + (speed === 900 ? " selected" : "") + '>1×</option><option value="450"' + (speed === 450 ? " selected" : "") + '>2×</option></select></label>' +
        '<span class="dsa-step-count">STEP ' + (activeStep + 1) + " / " + frames.length + "</span></div>"
      : '<div class="dsa-step-controls"><button class="button button-secondary" type="button" data-dsa-step="-1"' + (activeStep === 0 ? " disabled" : "") + '>← Previous Step</button>' +
        '<button class="button button-secondary" type="button" data-dsa-step="1"' + (activeStep === frames.length - 1 ? " disabled" : "") + '>Next Step →</button></div>';
    const stepText = topic.visual ? frame.explanation : topic.steps[activeStep].explanation;
    const state = topic.visual ? visual : '<pre class="dsa-state">' + esc(frame.state) + '</pre><p class="dsa-pointers">' + esc(frame.pointers) + "</p>";
    content.innerHTML = '<article class="panel dsa-book"><p class="eyebrow">CHAPTER ' + String(topics.indexOf(topic) + 1).padStart(2, "0") + " · " + esc(topic.category.toUpperCase()) + '</p>' +
      '<h2>' + esc(topic.title) + '</h2><p class="dsa-intro">' + esc(topic.intro) + '</p><div class="dsa-content-grid"><section class="dsa-example"><div class="dsa-code-heading"><h3>' + codeLanguage + '</h3>' +
      (topic.visual ? '<button class="small-button dsa-debugger-button" type="button" data-dsa-debugger>Try in Debugger →</button>' : "") + '</div><pre class="dsa-code"><code>' + codeMarkup(code, frame.line) + '</code></pre></section>' +
      '<aside class="dsa-complexity"><h3>Complexity</h3><div><span>Time</span><strong>' + esc(topic.time) + '</strong></div><div><span>Extra space</span><strong>' + esc(topic.space) + '</strong></div><div><span>Difficulty</span><strong>' + esc(topic.difficulty) + '</strong></div></aside></div>' +
      '<section class="dsa-walkthrough"><div class="dsa-walkthrough-heading"><div><p class="eyebrow">STEP-BY-STEP TRACE</p><h3>' + (topic.visual ? "Follow the algorithm" : "Follow the state") + '</h3></div>' +
      (topic.visual ? "" : '<span class="dsa-step-count">STEP ' + (activeStep + 1) + " / " + frames.length + "</span>") + '</div><div class="dsa-step-card" aria-live="polite">' +
      state + '<p class="dsa-explanation">' + esc(stepText) + "</p></div>" + controls + "</section></article>";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      content.querySelectorAll(".dsa-bar").forEach(function (bar) {
        if (typeof bar.animate !== "function") return;
        const rect = bar.getBoundingClientRect();
        const previous = previousBars.get(bar.dataset.barKey);
        const keyframes = previous
          ? [{ transform: "translateX(" + (previous.left - rect.left) + "px)", height: previous.height + "px" }, { transform: "translateX(0)", height: rect.height + "px" }]
          : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }];
        bar.animate(keyframes, { duration: previous ? 380 : 260, easing: "ease-out" });
      });
    }
  }

  function stopPlayback() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
  }

  function startPlayback() {
    const topic = topics.find(function (item) { return item.id === activeTopicId; });
    if (!topic || activeStep >= framesFor(topic).length - 1) return;
    stopPlayback();
    playTimer = window.setInterval(function () {
      const currentTopic = topics.find(function (item) { return item.id === activeTopicId; });
      if (!currentTopic) { stopPlayback(); return; }
      const frames = framesFor(currentTopic);
      if (activeStep >= frames.length - 1) {
        stopPlayback();
        render();
        return;
      }
      activeStep += 1;
      render();
      if (activeStep >= frames.length - 1) {
        stopPlayback();
        render();
      }
    }, speed);
    render();
  }

  function load(topicId) {
    if (topicId && topics.some(function (topic) { return topic.id === topicId; })) {
      stopPlayback();
      activeTopicId = topicId;
      activeStep = 0;
    }
    render();
  }

  document.addEventListener("input", function (event) {
    if (!event.target.matches("[data-dsa-search]")) return;
    stopPlayback();
    searchQuery = event.target.value.trim().toLowerCase();
    render();
    const input = document.querySelector("[data-dsa-search]");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });

  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-dsa-category]")) {
      stopPlayback();
      activeFilter = event.target.value;
      render();
    } else if (event.target.matches("[data-dsa-speed]")) {
      speed = Number(event.target.value);
      if (playTimer) startPlayback();
    }
  });

  document.addEventListener("click", function (event) {
    const topicButton = event.target.closest("[data-dsa-topic]");
    if (topicButton) {
      stopPlayback();
      activeTopicId = topicButton.dataset.dsaTopic;
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      activeMode = topic.visual === "sort" ? "selection" : topic.visual === "bst" ? "insert" : topic.visual === "graph" ? "bfs" : "";
      activeStep = 0;
      render();
      return;
    }
    const modeButton = event.target.closest("[data-dsa-mode]");
    if (modeButton) {
      stopPlayback();
      activeMode = modeButton.dataset.dsaMode;
      activeStep = 0;
      render();
      return;
    }
    if (event.target.closest("[data-dsa-play]")) {
      if (playTimer) { stopPlayback(); render(); }
      else startPlayback();
      return;
    }
    if (event.target.closest("[data-dsa-reset]")) {
      stopPlayback();
      activeStep = 0;
      render();
      return;
    }
    const stepButton = event.target.closest("[data-dsa-step]");
    if (stepButton && !stepButton.disabled) {
      stopPlayback();
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      const frames = framesFor(topic);
      activeStep = Math.max(0, Math.min(frames.length - 1, activeStep + Number(stepButton.dataset.dsaStep)));
      render();
      return;
    }
    if (event.target.closest("[data-dsa-debugger]")) {
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      const editor = document.getElementById("debug-code");
      const language = document.getElementById("debug-language");
      if (!editor || !language) {
        if (window.BugNexToast) window.BugNexToast("The debugger editor is unavailable.", "warning");
        return;
      }
      editor.value = codeFor(topic, modeFor(topic));
      language.value = "cpp";
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      language.dispatchEvent(new Event("change", { bubbles: true }));
      window.location.hash = "debugger";
    }
  });

  window.addEventListener("hashchange", function () {
    if (window.location.hash.slice(1).split("?")[0] !== "dsa-guide") stopPlayback();
  });

  window.BugNexDsaGuide = { load: load };
})();
