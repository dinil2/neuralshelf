export interface AtlasNodeItem {
  id: string;
  title: string;
  badge: string;
  accent: string;
  row: number;
  col: number;
  intuition: string;
  aiConnection: string;
  codeExample: string;
  lessonKeyword?: string;
}

export interface AtlasEdgeItem {
  source: string;
  target: string;
  label: string;
  kind?: "prerequisite" | "unlocks" | "tradeoff";
}

export interface ConceptAtlasMap {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentHex: string;
  nodes: AtlasNodeItem[];
  edges: AtlasEdgeItem[];
}

export const CONCEPT_ATLAS_MAPS: ConceptAtlasMap[] = [
  {
    id: "big-o",
    title: "Big-O Notation & Complexity Map",
    shortTitle: "Big-O Notation",
    subtitle:
      "How runtime and memory scale when input size n grows from 10 items to 10,000,000 items.",
    accentHex: "#2DD4BF",
    nodes: [
      {
        id: "bo-intro",
        title: "What Big-O Actually Measures",
        badge: "FOUNDATION · SCALING",
        accent: "#2DD4BF",
        row: 0,
        col: 1,
        intuition:
          "Big-O ignores CPU speed and measures how the number of steps grows as input size (n) explodes. Constants drop out: 3n + 5 is still O(n).",
        aiConnection:
          "Software architects choose algorithms by asking: 'Will this still respond in <100ms when a business customer uploads 1M rows instead of 100?'",
        codeExample: `# Count how operations scale as n -> 1,000,000\n# Drop constants & lower terms:\n# 2*n + 50      -> O(n)\n# n^2 + 100*n   -> O(n^2)`,
        lessonKeyword: "python",
      },
      {
        id: "bo-o1",
        title: "O(1) — Constant Time",
        badge: "INSTANT · 1 STEP",
        accent: "#4ADE80",
        row: 1,
        col: 0,
        intuition:
          "Takes the exact same time whether you have 10 items or 100 million items. Like jumping straight to locker #42.",
        aiConnection:
          "Hash map caches (dict[user_id]), feature flags, and token ID -> embedding table row lookups run in O(1).",
        codeExample: `seen_users = {"u_101": True, "u_102": True}\n# O(1) average hash lookup — instant at any size!\nis_active = "u_102" in seen_users`,
        lessonKeyword: "dictionary",
      },
      {
        id: "bo-ologn",
        title: "O(log n) — Logarithmic",
        badge: "BLAZING · ~20 STEPS @ 1M",
        accent: "#38BDF8",
        row: 1,
        col: 1,
        intuition:
          "Cuts the remaining search space in half every step. For n = 1,000,000 items, log₂(1,000,000) is only ~20 comparisons!",
        aiConnection:
          "Database B-Tree indexes and HNSW approximate vector search in RAG databases rely on logarithmic graph hops.",
        codeExample: `import bisect\nsorted_scores = [12, 25, 41, 58, 79, 94]\n# Binary search halves the array each step: O(log n)\nidx = bisect.bisect_left(sorted_scores, 58)`,
        lessonKeyword: "search",
      },
      {
        id: "bo-on",
        title: "O(n) — Linear Time",
        badge: "FAIR · SCALES 1:1",
        accent: "#A78BFA",
        row: 1,
        col: 2,
        intuition:
          "Touches each element a constant number of times. 10x more data = 10x more work. Often optimal when every item must be read once.",
        aiConnection:
          "Streaming tokens, computing vector dot products, or scanning a JSON payload once is O(n).",
        codeExample: `# Single pass to find max latency: O(n) time, O(1) space\nmax_ms = 0\nfor ms in request_latencies:\n    if ms > max_ms:\n        max_ms = ms`,
        lessonKeyword: "loop",
      },
      {
        id: "bo-onlogn",
        title: "O(n log n) — Linearithmic",
        badge: "SORTING GOLD STANDARD",
        accent: "#F5B642",
        row: 2,
        col: 0,
        intuition:
          "Divide-and-conquer: splits data log(n) times and merges n elements per level. For 1M items, ~20M steps (finishes in milliseconds).",
        aiConnection:
          "Python's Timsort (list.sort()), ranking top search candidates, and building decision tree splits run in O(n log n).",
        codeExample: `# Python Timsort: O(n log n) worst/average, O(n) best\nranked_chunks = sorted(chunks, key=lambda c: c["score"], reverse=True)`,
      },
      {
        id: "bo-on2",
        title: "O(n²) — Quadratic Trap",
        badge: "WARNING · 1M -> 1 TRILLION",
        accent: "#FB923C",
        row: 2,
        col: 1,
        intuition:
          "Loop inside a loop comparing every item against every other item. At n = 100,000, n² = 10,000,000,000 operations — server freezes!",
        aiConnection:
          "Standard Transformer Self-Attention is O(L²) over sequence length L! That's why 128k-token prompts cost far more compute than 4k prompts.",
        codeExample: `# BAD O(n^2): nested membership check on a list\n# Fix -> convert list_b to set() first for O(n)!\nset_b = set(list_b)  # O(n)\ncommon = [x for x in list_a if x in set_b]  # O(n) total!`,
        lessonKeyword: "attention",
      },
      {
        id: "bo-o2n",
        title: "O(2ⁿ) — Exponential Wall",
        badge: "DANGER · DOUBLES EVERY +1",
        accent: "#F87171",
        row: 2,
        col: 2,
        intuition:
          "Every +1 added to n doubles the total work. At n = 50, 2⁵⁰ > 1,125,000,000,000,000 steps. Brute-force branching hits a brick wall.",
        aiConnection:
          "Unpruned agent tree-search or unmemoized recursive planning explodes exponentially; beam search & memoization tame it.",
        codeExample: `from functools import lru_cache\n\n@lru_cache(maxsize=None)  # Turns O(2^n) recursion into O(n)!\ndef fib(n: int) -> int:\n    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
      },
      {
        id: "bo-space",
        title: "Space Complexity & Memory",
        badge: "RAM & GPU VRAM",
        accent: "#38BDF8",
        row: 3,
        col: 0,
        intuition:
          "Measures extra memory allocated as n grows. Trading O(n) RAM (like a hash set) often buys a massive speedup from O(n²) down to O(n) time.",
        aiConnection:
          "In LLM serving, GPU VRAM is usually the bottleneck before compute — KV-Cache memory scales O(batch × layers × context_len).",
        codeExample: `# Generator uses O(1) RAM instead of loading O(n) list in memory\nline_lengths = (len(line) for line in open("dataset.jsonl"))`,
      },
      {
        id: "bo-amortized",
        title: "Amortized O(1) & Cache Locality",
        badge: "ARCHITECT SECRET",
        accent: "#2DD4BF",
        row: 3,
        col: 2,
        intuition:
          "Dynamic arrays (Python list.append) occasionally resize in O(n), but doubling capacity makes the average cost per append O(1)!",
        aiConnection:
          "Contiguous NumPy / PyTorch tensors run 100x faster than Python pointer lists because CPU/GPU SIMD loads adjacent memory lines at once.",
        codeExample: `import numpy as np\n# Contiguous C memory + SIMD vectorization >> Python loop\na = np.random.rand(1_000_000)\ntotal = float(np.sum(a))`,
        lessonKeyword: "numpy",
      },
    ],
    edges: [
      { source: "bo-intro", target: "bo-o1", label: "fastest", kind: "prerequisite" },
      { source: "bo-intro", target: "bo-ologn", label: "halving", kind: "prerequisite" },
      { source: "bo-intro", target: "bo-on", label: "single scan", kind: "prerequisite" },
      { source: "bo-o1", target: "bo-amortized", label: "dynamic array", kind: "unlocks" },
      { source: "bo-ologn", target: "bo-onlogn", label: "n × log n", kind: "prerequisite" },
      { source: "bo-on", target: "bo-onlogn", label: "divide & merge", kind: "prerequisite" },
      { source: "bo-on", target: "bo-on2", label: "nested loop", kind: "tradeoff" },
      { source: "bo-on2", target: "bo-o2n", label: "branching explosion", kind: "tradeoff" },
      { source: "bo-o1", target: "bo-space", label: "hash RAM tradeoff", kind: "tradeoff" },
      { source: "bo-on", target: "bo-amortized", label: "SIMD locality", kind: "unlocks" },
    ],
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms (DSA) Map",
    shortTitle: "DSA Roadmap",
    subtitle:
      "How core data structures unlock fast algorithms, caching, graph routing, and vector search.",
    accentHex: "#38BDF8",
    nodes: [
      {
        id: "dsa-arrays",
        title: "Arrays & Dynamic Lists",
        badge: "INDEX O(1) · APPEND O(1)",
        accent: "#38BDF8",
        row: 0,
        col: 1,
        intuition:
          "Items stored side-by-side in contiguous memory slots. Instant index access arr[i], slow middle insert O(n).",
        aiConnection:
          "Every embedding vector and tensor batch is a contiguous multidimensional array under the hood.",
        codeExample: `nums = [10, 20, 30, 40]\nval = nums[2]       # O(1) random access\nnums.append(50)     # O(1) amortized`,
        lessonKeyword: "list",
      },
      {
        id: "dsa-hash",
        title: "Hash Maps & Sets (dict / set)",
        badge: "LOOKUP O(1) AVG",
        accent: "#4ADE80",
        row: 1,
        col: 0,
        intuition:
          "A hash function turns any key into an array bucket index immediately — your #1 weapon to kill O(n²) nested loops.",
        aiConnection:
          "Tokenizer vocabularies, deduplicating training chunks, and in-memory request caches all use hash tables.",
        codeExample: `# Two-Sum pattern in O(n) time using a Hash Map\nseen: dict[int, int] = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        print(seen[target - x], i)\n    seen[x] = i`,
        lessonKeyword: "dictionary",
      },
      {
        id: "dsa-twoptr",
        title: "Two Pointers & Sliding Window",
        badge: "O(n) TIME · O(1) SPACE",
        accent: "#2DD4BF",
        row: 1,
        col: 1,
        intuition:
          "Maintain a moving [left..right] window over an array or string instead of re-scanning subarrays from scratch.",
        aiConnection:
          "Sliding context windows in RAG document chunking (chunk_size=512, overlap=64) use this exact mental model!",
        codeExample: `# Sliding window chunker with overlap\nstep = chunk_size - overlap\nchunks = [tokens[i : i + chunk_size] for i in range(0, len(tokens), step)]`,
      },
      {
        id: "dsa-bsearch",
        title: "Binary Search (Sorted Space)",
        badge: "O(log n) TIME",
        accent: "#38BDF8",
        row: 1,
        col: 2,
        intuition:
          "Compare against the middle element; discard half the array every iteration. Works on any monotonic condition!",
        aiConnection:
          "Used in timestamp log lookups, threshold tuning, and quantile latency buckets.",
        codeExample: `lo, hi = 0, len(arr) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if arr[mid] == target: break\n    elif arr[mid] < target: lo = mid + 1\n    else: hi = mid - 1`,
      },
      {
        id: "dsa-linked",
        title: "Linked Lists & LRU Cache",
        badge: "O(1) SPLICE AT ENDS",
        accent: "#A78BFA",
        row: 2,
        col: 0,
        intuition:
          "Nodes linked via pointers. Combining a Hash Map + Doubly Linked List gives O(1) get and O(1) eviction for an LRU Cache!",
        aiConnection:
          "Prompt prefix caching and API response caches evict least-recently-used entries in O(1) with LRU.",
        codeExample: `from collections import OrderedDict\ncache: OrderedDict[str, str] = OrderedDict()\ncache["prompt_1"] = "answer"\ncache.move_to_end("prompt_1")  # O(1) LRU refresh`,
      },
      {
        id: "dsa-stackq",
        title: "Stacks (LIFO) & Queues (FIFO)",
        badge: "O(1) PUSH / POP",
        accent: "#F5B642",
        row: 2,
        col: 1,
        intuition:
          "Stack = stack of plates (undo history, DFS recursion, JSON parser). Queue = ticket line (fair background job processing, BFS).",
        aiConnection:
          "Async AI PDF processing pipelines push chapter jobs into a FIFO Queue so rate limits never drop user uploads.",
        codeExample: `from collections import deque\njob_queue = deque(["ch1", "ch2"])\njob_queue.append("ch3")   # O(1) enqueue\nnext_job = job_queue.popleft()  # O(1) dequeue`,
      },
      {
        id: "dsa-trees",
        title: "Trees, BSTs & Tries",
        badge: "HIERARCHICAL · O(h)",
        accent: "#2DD4BF",
        row: 2,
        col: 2,
        intuition:
          "Parent -> child hierarchy. Balanced BSTs keep lookup O(log n); Tries index strings character-by-character for instant prefix search.",
        aiConnection:
          "BPE Tokenizers, AST code parsers, and JSON schema validators traverse tree structures.",
        codeExample: `class TreeNode:\n    def __init__(self, val: int):\n        self.val = val\n        self.left: TreeNode | None = None\n        self.right: TreeNode | None = None`,
      },
      {
        id: "dsa-heap",
        title: "Heaps / Priority Queues",
        badge: "TOP-K IN O(n log k)",
        accent: "#FB923C",
        row: 3,
        col: 0,
        intuition:
          "A binary tree packed inside an array that always keeps the smallest (or largest) element at index 0 in O(1), with O(log n) push/pop.",
        aiConnection:
          "RAG Vector Search keeps a Min-Heap of size k to retrieve the Top-5 most similar chunks without sorting millions of vectors!",
        codeExample: `import heapq\n# Find Top-3 highest similarity chunks in O(n log 3)\ntop_3 = heapq.nlargest(3, scored_chunks, key=lambda c: c["sim"])`,
      },
      {
        id: "dsa-graphs",
        title: "Graphs (BFS, DFS & Shortest Path)",
        badge: "O(V + E) TRAVERSAL",
        accent: "#EC4899",
        row: 3,
        col: 1,
        intuition:
          "Nodes (V) connected by edges (E). BFS finds shortest hops layer-by-layer; DFS explores deep paths and detects dependency cycles.",
        aiConnection:
          "Multi-agent workflows (DAGs), Knowledge Graphs, and HNSW vector indexes are all graph traversal algorithms!",
        codeExample: `# Topological / BFS traversal of a workflow graph\nvisited = {start}\nq = deque([start])\nwhile q:\n    node = q.popleft()\n    for nxt in graph[node]:\n        if nxt not in visited:\n            visited.add(nxt); q.append(nxt)`,
      },
      {
        id: "dsa-dp",
        title: "Dynamic Programming (DP)",
        badge: "CACHE SUBPROBLEMS",
        accent: "#4ADE80",
        row: 3,
        col: 2,
        intuition:
          "Never solve the same subproblem twice! Store answers in a table or cache so exponential O(2ⁿ) collapses to polynomial O(n) or O(n·m).",
        aiConnection:
          "Viterbi decoding, edit distance (fuzzy string evals), and token sequence alignment rely directly on DP.",
        codeExample: `# Bottom-up DP: min coins / steps\ndp = [0] + [float("inf")] * target\nfor s in range(1, target + 1):\n    for c in coins:\n        if s >= c: dp[s] = min(dp[s], dp[s - c] + 1)`,
      },
    ],
    edges: [
      { source: "dsa-arrays", target: "dsa-hash", label: "bucket array", kind: "prerequisite" },
      { source: "dsa-arrays", target: "dsa-twoptr", label: "window scan", kind: "prerequisite" },
      { source: "dsa-arrays", target: "dsa-bsearch", label: "sorted array", kind: "prerequisite" },
      { source: "dsa-hash", target: "dsa-linked", label: "O(1) LRU cache", kind: "unlocks" },
      { source: "dsa-arrays", target: "dsa-stackq", label: "LIFO / FIFO", kind: "prerequisite" },
      { source: "dsa-bsearch", target: "dsa-trees", label: "branching", kind: "prerequisite" },
      { source: "dsa-trees", target: "dsa-heap", label: "top-K priority", kind: "unlocks" },
      { source: "dsa-stackq", target: "dsa-graphs", label: "BFS / DFS", kind: "prerequisite" },
      { source: "dsa-trees", target: "dsa-graphs", label: "generalize", kind: "prerequisite" },
      { source: "dsa-graphs", target: "dsa-dp", label: "DAG subproblems", kind: "unlocks" },
    ],
  },
  {
    id: "architecture",
    title: "Python & Software Architecture Map",
    shortTitle: "Architecture",
    subtitle:
      "Clean engineering patterns from Python memory fundamentals to scalable production backends.",
    accentHex: "#A855F7",
    nodes: [
      {
        id: "arch-mem",
        title: "Python Variables & Object Memory",
        badge: "REFERENCES · MUTABILITY",
        accent: "#2DD4BF",
        row: 0,
        col: 0,
        intuition:
          "Variables in Python are sticky-note labels pointing to objects in memory — mutating a shared list mutates every variable pointing to it.",
        aiConnection:
          "Prevents subtle state-corruption bugs in shared conversation histories and mutable default arguments.",
        codeExample: `# Safe default argument pattern:\ndef add_msg(msg: str, history: list[str] | None = None) -> list[str]:\n    history = [] if history is None else list(history)\n    history.append(msg)\n    return history`,
        lessonKeyword: "variable",
      },
      {
        id: "arch-funcs",
        title: "Typed Functions & Validation",
        badge: "BOUNDARIES · ZOD / PYDANTIC",
        accent: "#38BDF8",
        row: 0,
        col: 2,
        intuition:
          "Validate untrusted data once at the system boundary (API input & LLM JSON output) so core functions stay pure and predictable.",
        aiConnection:
          "LLMs occasionally return malformed JSON; strict Pydantic/Zod schemas + repair retries make AI apps rock-solid.",
        codeExample: `from pydantic import BaseModel\n\nclass LessonOut(BaseModel):\n    title: str\n    minutes: int`,
        lessonKeyword: "function",
      },
      {
        id: "arch-async",
        title: "Async I/O & Concurrency",
        badge: "NON-BLOCKING I/O",
        accent: "#A855F7",
        row: 1,
        col: 0,
        intuition:
          "While waiting 1.5s for an LLM or DB network call, async/await lets one server thread handle hundreds of other users simultaneously.",
        aiConnection:
          "Parallelizing 5 embedding API calls with asyncio.gather cuts latency from 5.0s down to 1.0s!",
        codeExample: `import asyncio\n# Fan out 3 independent LLM / DB calls concurrently\nresults = await asyncio.gather(embed(c1), embed(c2), embed(c3))`,
      },
      {
        id: "arch-api",
        title: "REST APIs, Auth & RLS Security",
        badge: "API-FIRST · ZERO TRUST",
        accent: "#F5B642",
        row: 1,
        col: 2,
        intuition:
          "Frontend never holds private API keys. Backend verifies who you are (AuthN) and what rows you own (AuthZ / Postgres RLS).",
        aiConnection:
          "Protects paid Gemini/OpenAI API keys inside server Edge Functions so attackers can never drain your quota from DevTools.",
        codeExample: `-- Postgres Row-Level Security guarantees tenant isolation\ncreate policy "owner_only" on notes\n  for all using (auth.uid() = user_id);`,
      },
      {
        id: "arch-db",
        title: "Indexes, FTS & Vector Storage",
        badge: "POSTGRES · B-TREE & GIN",
        accent: "#4ADE80",
        row: 2,
        col: 0,
        intuition:
          "Without an index, a DB does an O(n) sequential table scan. B-Tree indexes speed exact lookups; GIN indexes power instant full-text search.",
        aiConnection:
          "Hybrid search combines Postgres GIN keyword search (tsvector) with HNSW semantic vector search in one database.",
        codeExample: `create index idx_lessons_fts\n  on lessons using gin (search_vector);`,
      },
      {
        id: "arch-queues",
        title: "Queues, Retries & Rate Limiting",
        badge: "RESILIENT PRODUCTION",
        accent: "#FB923C",
        row: 2,
        col: 2,
        intuition:
          "Long tasks (like converting a 400-page PDF) belong in tracked background jobs with exponential backoff, realtime progress, and idempotency.",
        aiConnection:
          "Turns flaky external LLM APIs and rate limits into a calm, recoverable user experience.",
        codeExample: `for attempt in range(3):\n    try:\n        return await call_llm(chunk)\n    except RateLimitError:\n        await asyncio.sleep(2 ** attempt)`,
      },
    ],
    edges: [
      { source: "arch-mem", target: "arch-funcs", label: "clean contracts", kind: "prerequisite" },
      { source: "arch-mem", target: "arch-async", label: "shared state safety", kind: "prerequisite" },
      { source: "arch-funcs", target: "arch-api", label: "DTO validation", kind: "prerequisite" },
      { source: "arch-api", target: "arch-db", label: "RLS + queries", kind: "prerequisite" },
      { source: "arch-async", target: "arch-queues", label: "worker pool", kind: "unlocks" },
      { source: "arch-api", target: "arch-queues", label: "rate limits", kind: "unlocks" },
    ],
  },
  {
    id: "ml-math",
    title: "Core ML & Math Intuition Map",
    shortTitle: "Core ML & Math",
    subtitle:
      "Every math & machine learning building block explained visually — how models actually learn from data.",
    accentHex: "#F5B642",
    nodes: [
      {
        id: "ml-vec",
        title: "Vectors, Dot Product & Cosine Similarity",
        badge: "GEOMETRY OF MEANING",
        accent: "#2DD4BF",
        row: 0,
        col: 0,
        intuition:
          "A vector is just a list of numbers representing coordinates in space. Dot product measures how much two vectors point in the same direction.",
        aiConnection:
          "Semantic search compares the angle (cosine similarity) between your question's vector and document vectors!",
        codeExample: `import numpy as np\ncos_sim = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))`,
        lessonKeyword: "vector",
      },
      {
        id: "ml-loss",
        title: "Loss Functions (Measuring Wrongness)",
        badge: "MSE · CROSS-ENTROPY",
        accent: "#F5B642",
        row: 0,
        col: 2,
        intuition:
          "A single scoreboard number measuring how wrong the model's prediction is. Lower loss = closer to truth.",
        aiConnection:
          "LLMs train on Cross-Entropy Loss: predicting probability distribution over the next token.",
        codeExample: `# Mean Squared Error (MSE)\nloss = ((y_true - y_pred) ** 2).mean()`,
        lessonKeyword: "loss",
      },
      {
        id: "ml-gd",
        title: "Gradient Descent & Learning Rate",
        badge: "WALKING DOWNHILL",
        accent: "#38BDF8",
        row: 1,
        col: 1,
        intuition:
          "Blindfolded on a foggy mountain, feel the slope under your feet and step downhill. Learning rate (α) is your step size.",
        aiConnection:
          "Too small α = training takes forever; too big α = overshoots the valley and loss explodes (NaN)!",
        codeExample: `# One step of Gradient Descent\nweights = weights - learning_rate * grad_loss`,
        lessonKeyword: "gradient",
      },
      {
        id: "ml-split",
        title: "Train / Validation / Test Splits",
        badge: "HONEST EXAMS",
        accent: "#4ADE80",
        row: 2,
        col: 0,
        intuition:
          "Never test a student on the exact practice homework sheet they memorized! Hold out unseen test data to measure real generalization.",
        aiConnection:
          "Data leakage between train and test creates fake 99% accuracy that collapses on real customer data.",
        codeExample: `from sklearn.model_selection import train_test_split\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2)`,
        lessonKeyword: "train",
      },
      {
        id: "ml-bv",
        title: "Bias–Variance & Regularization",
        badge: "UNDERFIT VS OVERFIT",
        accent: "#FB923C",
        row: 2,
        col: 2,
        intuition:
          "High Bias = too simple (underfits). High Variance = memorized noise (overfits). Regularization & Dropout penalize memorization.",
        aiConnection:
          "Helps you decide immediately whether you need a bigger model, cleaner data, or stronger regularization.",
        codeExample: `# L2 Weight Decay keeps weights small & smooth\ntotal_loss = data_loss + lambda_reg * (weights ** 2).sum()`,
        lessonKeyword: "bias",
      },
    ],
    edges: [
      { source: "ml-vec", target: "ml-gd", label: "parameter space", kind: "prerequisite" },
      { source: "ml-loss", target: "ml-gd", label: "slope ∂L/∂w", kind: "prerequisite" },
      { source: "ml-gd", target: "ml-split", label: "check generalization", kind: "unlocks" },
      { source: "ml-gd", target: "ml-bv", label: "capacity tuning", kind: "unlocks" },
      { source: "ml-split", target: "ml-bv", label: "train vs val gap", kind: "prerequisite" },
    ],
  },
  {
    id: "llm-rag",
    title: "LLMs, Transformers & Production AI Map",
    shortTitle: "LLMs & RAG",
    subtitle:
      "End-to-end architecture of modern AI Engineering: from BPE tokens and Self-Attention to RAG, Agents, and Evals.",
    accentHex: "#EC4899",
    nodes: [
      {
        id: "ai-tok",
        title: "Tokenization (BPE) & Embeddings",
        badge: "TEXT -> DENSE VECTORS",
        accent: "#2DD4BF",
        row: 0,
        col: 0,
        intuition:
          "LLMs don't read raw letters — Byte-Pair Encoding splits text into subword IDs (~0.75 words/token), then maps each ID to a dense vector.",
        aiConnection:
          "Explains token billing, context limits, and why spelling/character counting tricks naive prompts.",
        codeExample: `# 1 token ≈ 3-4 English characters\n# Token ID 15496 -> 1536-dim float vector`,
        lessonKeyword: "token",
      },
      {
        id: "ai-attn",
        title: "Self-Attention (Query, Key, Value)",
        badge: "O(L²) CONTEXT ROUTING",
        accent: "#EC4899",
        row: 0,
        col: 2,
        intuition:
          "Every token broadcasts a Query ('what am I looking for?') matched against other tokens' Keys ('what do I contain?') to blend their Values.",
        aiConnection:
          "Lets 'it' in a sentence attend directly to the noun 500 words earlier in parallel on GPUs!",
        codeExample: `# Scaled Dot-Product Attention\nscores = (Q @ K.T) / (d_k ** 0.5)\nweights = softmax(scores)\nout = weights @ V`,
        lessonKeyword: "attention",
      },
      {
        id: "ai-rag",
        title: "RAG & Hybrid Vector Retrieval",
        badge: "GROUNDED KNOWLEDGE",
        accent: "#38BDF8",
        row: 1,
        col: 0,
        intuition:
          "Instead of retraining an LLM on private company PDFs, retrieve the top-K relevant chunks at query time and place them in the prompt.",
        aiConnection:
          "Slashes hallucinations, enforces user permissions, and updates business knowledge in seconds.",
        codeExample: `chunks = vector_db.hybrid_search(user_query, top_k=5)\nprompt = f"Answer ONLY using context:\\n{chunks}\\nQ: {user_query}"`,
        lessonKeyword: "rag",
      },
      {
        id: "ai-agents",
        title: "Tool-Calling & Agent Loops",
        badge: "REASON -> ACT -> OBSERVE",
        accent: "#A855F7",
        row: 1,
        col: 2,
        intuition:
          "Give an LLM typed function schemas (SQL query, calculator, ticket API) so it can inspect real systems before answering.",
        aiConnection:
          "Keep agent loops bounded (max_steps, strict tool schemas, human approval for destructive writes).",
        codeExample: `while step < MAX_STEPS:\n    resp = llm.generate(messages, tools=TOOL_SCHEMAS)\n    if not resp.tool_calls: return resp.text\n    messages.append(run_tool(resp.tool_calls[0]))`,
        lessonKeyword: "agent",
      },
      {
        id: "ai-evals",
        title: "LLM Evals, Guardrails & Latency",
        badge: "PRODUCTION MOAT",
        accent: "#4ADE80",
        row: 2,
        col: 1,
        intuition:
          "You cannot improve a prompt or model swap by 'vibes'. Build a golden test dataset + automated rubric/assertion checks.",
        aiConnection:
          "Separates hobby demos from real business AI systems you can ship with confidence.",
        codeExample: `for case in golden_eval_set:\n    ans = run_pipeline(case.question)\n    assert check_faithfulness(ans, case.context) >= 0.9`,
        lessonKeyword: "eval",
      },
    ],
    edges: [
      { source: "ai-tok", target: "ai-attn", label: "sequence vectors", kind: "prerequisite" },
      { source: "ai-tok", target: "ai-rag", label: "chunk embeddings", kind: "prerequisite" },
      { source: "ai-attn", target: "ai-agents", label: "structured tool JSON", kind: "unlocks" },
      { source: "ai-rag", target: "ai-agents", label: "retrieval tool", kind: "unlocks" },
      { source: "ai-rag", target: "ai-evals", label: "faithfulness metric", kind: "prerequisite" },
      { source: "ai-agents", target: "ai-evals", label: "regression suite", kind: "prerequisite" },
    ],
  },
];
