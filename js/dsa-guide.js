(function () {
  const topics = [
    {
      id: "arrays-two-pointers",
      title: "Arrays & Two Pointers",
      intro: "An array keeps values in index order. Two pointers let us work inward from both ends, so reversing an array needs only one pass and no second array.",
      time: "O(n)",
      space: "O(1)",
      code: "def reverse(values):\n    left, right = 0, len(values) - 1\n    while left < right:\n        values[left], values[right] = values[right], values[left]\n        left += 1\n        right -= 1\n    return values",
      steps: [
        { state: "[2, 3, 5, 7, 9]", pointers: "left = 0 (2), right = 4 (9)", explanation: "The pointers are at opposite ends. Swap the values at indices 0 and 4." },
        { state: "[9, 3, 5, 7, 2]", pointers: "left = 1 (3), right = 3 (7)", explanation: "Move both pointers inward, then swap the values at indices 1 and 3." },
        { state: "[9, 7, 5, 3, 2]", pointers: "left = 2, right = 2", explanation: "The pointers meet at the center. Every pair has been swapped, so the array is reversed." }
      ]
    },
    {
      id: "recursion",
      title: "Recursion",
      intro: "A recursive function solves a smaller version of the same problem. It must have a base case to stop, and each call must make progress toward that case.",
      time: "O(n)",
      space: "O(n) call stack",
      code: "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))  # 24",
      steps: [
        { state: "factorial(4)\n  → 4 × factorial(3)\n      → 3 × factorial(2)\n          → 2 × factorial(1)", pointers: "Calls move toward the base case n = 1", explanation: "Each call reduces n by one. The base case has not been reached yet, so the calls wait for a result." },
        { state: "factorial(1) = 1", pointers: "Base case reached", explanation: "The base case returns 1 without making another recursive call." },
        { state: "factorial(2) = 2 × 1 = 2\nfactorial(3) = 3 × 2 = 6\nfactorial(4) = 4 × 6 = 24", pointers: "The call stack returns in reverse order", explanation: "Each waiting call multiplies its n by the result below it. The final result is 24." }
      ]
    },
    {
      id: "binary-search",
      title: "Binary Search",
      intro: "On a sorted array, binary search checks the middle value and discards the half that cannot contain the target. The remaining range shrinks by half each step.",
      time: "O(log n)",
      space: "O(1)",
      code: "def binary_search(values, target):\n    low, high = 0, len(values) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if values[mid] == target:\n            return mid\n        if values[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
      steps: [
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 0, high = 5, mid = 2 → values[2] = 7", explanation: "7 is less than 10. Discard indices 0 through 2 and search the right half." },
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 3, high = 5, mid = 4 → values[4] = 14", explanation: "14 is greater than 10. Discard indices 4 and 5, keeping the left part of this range." },
        { state: "values = [2, 4, 7, 10, 14, 18]\ntarget = 10", pointers: "low = 3, high = 3, mid = 3 → values[3] = 10", explanation: "The middle value matches the target. Its index is 3." }
      ]
    },
    {
      id: "stack-queue",
      title: "Stack & Queue",
      intro: "A stack is last-in, first-out (LIFO): add and remove at the top. A queue is first-in, first-out (FIFO): add at the back and remove from the front.",
      time: "O(1) per end operation",
      space: "O(n) for n stored values",
      code: "from collections import deque\n\nstack = []\nstack.append(\"A\")       # push\nstack.append(\"B\")       # push\nstack_item = stack.pop() # pop B\n\nqueue = deque()\nqueue.append(\"A\")        # enqueue\nqueue.append(\"B\")        # enqueue\nqueue_item = queue.popleft()  # dequeue A",
      steps: [
        { state: "Stack: []\nQueue: []", pointers: "stack top: empty · queue front: empty", explanation: "Both structures start empty. We will add A, then B, to each." },
        { state: "Stack: [A, B]\nQueue: [A, B]", pointers: "stack top: B · queue front: A", explanation: "B is now on top of the stack, while A remains at the front of the queue." },
        { state: "Stack after pop: [A]\nQueue after dequeue: [B]", pointers: "stack removed B · queue removed A", explanation: "The stack removes the newest item (B); the queue removes the oldest item (A)." }
      ]
    },
    {
      id: "linked-list",
      title: "Linked List",
      intro: "A singly linked list stores values in nodes. Each node points to the next one, so traversal follows links from the head; finding a value may require visiting every node.",
      time: "O(n) to search",
      space: "O(1) extra space",
      code: "def find(head, target):\n    current = head\n    while current is not None:\n        if current.value == target:\n            return current\n        current = current.next\n    return None",
      steps: [
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(3) · index = 0", explanation: "Start at the head. The value 3 does not match the target, so follow the next link." },
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(5) · index = 1", explanation: "The value 5 does not match either. Move to the next node." },
        { state: "head → [3] → [5] → [8] → None\ntarget = 8", pointers: "current = node(8) · index = 2", explanation: "The current value matches 8, so return this node without traversing the rest." }
      ]
    },
    {
      id: "basic-sorting",
      title: "Basic Sorting",
      intro: "Bubble sort compares adjacent values and swaps them when they are out of order. After each full pass, the largest remaining value has moved to the end.",
      time: "O(n²)",
      space: "O(1)",
      code: "def bubble_sort(values):\n    for end in range(len(values) - 1, 0, -1):\n        for i in range(end):\n            if values[i] > values[i + 1]:\n                values[i], values[i + 1] = values[i + 1], values[i]\n    return values",
      steps: [
        { state: "[4, 2, 3]", pointers: "compare indices 0 and 1: 4 > 2", explanation: "The pair is out of order, so swap it. The list becomes [2, 4, 3]." },
        { state: "[2, 4, 3]", pointers: "compare indices 1 and 2: 4 > 3", explanation: "Swap this pair too. The list becomes [2, 3, 4], with the largest value at the end." },
        { state: "[2, 3, 4]", pointers: "next pass: no adjacent swaps needed", explanation: "The values are now in ascending order. A production implementation can stop early after a pass with no swaps." }
      ]
    }
  ];

  let activeTopicId = topics[0].id;
  let activeStep = 0;
  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };

  function render() {
    const nav = document.getElementById("dsa-topic-nav");
    const content = document.getElementById("dsa-guide-content");
    if (!nav || !content) return;
    const topic = topics.find(function (item) { return item.id === activeTopicId; }) || topics[0];
    activeTopicId = topic.id;
    activeStep = Math.min(activeStep, topic.steps.length - 1);
    const step = topic.steps[activeStep];
    nav.innerHTML = topics.map(function (item) {
      const active = item.id === topic.id;
      return '<button class="dsa-topic-link' + (active ? " active" : "") + '" type="button" data-dsa-topic="' + item.id + '"' +
        (active ? ' aria-current="page"' : "") + '><span>' + String(topics.indexOf(item) + 1).padStart(2, "0") + '</span>' + esc(item.title) + '</button>';
    }).join("");
    content.innerHTML = '<article class="panel dsa-book">' +
      '<p class="eyebrow">CHAPTER ' + String(topics.indexOf(topic) + 1).padStart(2, "0") + '</p>' +
      '<h2>' + esc(topic.title) + '</h2><p class="dsa-intro">' + esc(topic.intro) + '</p>' +
      '<div class="dsa-content-grid"><section class="dsa-example"><h3>Python example</h3><pre class="dsa-code"><code>' + esc(topic.code) + '</code></pre></section>' +
      '<aside class="dsa-complexity"><h3>Complexity</h3><div><span>Time</span><strong>' + esc(topic.time) + '</strong></div><div><span>Extra space</span><strong>' + esc(topic.space) + '</strong></div></aside></div>' +
      '<section class="dsa-walkthrough"><div class="dsa-walkthrough-heading"><div><p class="eyebrow">STEP-BY-STEP TRACE</p><h3>Follow the state</h3></div><span class="dsa-step-count">STEP ' + (activeStep + 1) + ' / ' + topic.steps.length + '</span></div>' +
      '<div class="dsa-step-card" aria-live="polite"><pre class="dsa-state">' + esc(step.state) + '</pre><p class="dsa-pointers">' + esc(step.pointers) + '</p><p class="dsa-explanation">' + esc(step.explanation) + '</p></div>' +
      '<div class="dsa-step-controls"><button class="button button-secondary" type="button" data-dsa-step="-1"' + (activeStep === 0 ? " disabled" : "") + '>← Previous Step</button>' +
      '<button class="button button-secondary" type="button" data-dsa-step="1"' + (activeStep === topic.steps.length - 1 ? " disabled" : "") + '>Next Step →</button></div></section></article>';
  }

  function load(topicId) {
    if (topicId && topics.some(function (topic) { return topic.id === topicId; })) {
      activeTopicId = topicId;
      activeStep = 0;
    }
    render();
  }

  document.addEventListener("click", function (event) {
    const topicButton = event.target.closest("[data-dsa-topic]");
    if (topicButton) {
      activeTopicId = topicButton.dataset.dsaTopic;
      activeStep = 0;
      render();
      return;
    }
    const stepButton = event.target.closest("[data-dsa-step]");
    if (stepButton && !stepButton.disabled) {
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      activeStep = Math.max(0, Math.min(topic.steps.length - 1, activeStep + Number(stepButton.dataset.dsaStep)));
      render();
    }
  });

  window.BugNexDsaGuide = { load: load };
})();
