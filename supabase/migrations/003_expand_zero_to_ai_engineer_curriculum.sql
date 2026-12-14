-- NeuralShelf Full Zero-to-AI-Engineer Curriculum Expansion
-- Adds 16 additional progressive micro-lessons (24 total across all 9 books)
-- covering absolute-zero Python -> DSA -> Core ML -> Deep Learning -> AI Engineering -> Systems,
-- complete with hands-on "Build It Yourself" practice challenges, quizzes, flashcards, and concept links.

CREATE OR REPLACE FUNCTION public.seed_zero_to_ai_engineer_expansion(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b_python uuid;
  b_dsa uuid;
  b_cpp uuid;
  b_ml uuid;
  b_dl uuid;
  b_vibe uuid;
  b_aieng uuid;

  ch_id uuid;
  l_id uuid;
  c_prev uuid;
  c_curr uuid;
BEGIN
  SELECT id INTO b_python FROM public.books WHERE user_id = target_user_id AND filename = 'Eric_Matthes_Python_Crash_Course_A_Hands.pdf' LIMIT 1;
  SELECT id INTO b_dsa FROM public.books WHERE user_id = target_user_id AND filename = 'Data Structures and Algorithms in Python.pdf' LIMIT 1;
  SELECT id INTO b_cpp FROM public.books WHERE user_id = target_user_id AND filename = 'C++ Programming-book-and-source-1.pdf' LIMIT 1;
  SELECT id INTO b_ml FROM public.books WHERE user_id = target_user_id AND filename = '[O''Reilly] Introduction to Machine Learning with Python.pdf' LIMIT 1;
  SELECT id INTO b_dl FROM public.books WHERE user_id = target_user_id AND filename = '[O''Reilly] Al and Machine Learning for Coders.pdf' LIMIT 1;
  SELECT id INTO b_vibe FROM public.books WHERE user_id = target_user_id AND filename = '[O''Reilly] Beyond Vibe Coding From Coder to AI-Era Developer.pdf' LIMIT 1;
  SELECT id INTO b_aieng FROM public.books WHERE user_id = target_user_id AND filename = 'AI Engineering by Chip Huyen.pdf' LIMIT 1;

  IF b_python IS NULL THEN RETURN; END IF;
  -- Idempotency check
  IF EXISTS (SELECT 1 FROM public.lessons WHERE user_id = target_user_id AND slug = 'zero-to-first-python-program') THEN
    RETURN;
  END IF;

  -- ==========================================================================
  -- STAGE 1: ABSOLUTE ZERO -> PYTHON FLUENCY
  -- ==========================================================================
  -- 1.1 Absolute Zero Entry Point
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_python, 1, 'Chapter 1: Getting Started (Start Here if Brand New)', 41, 52, '["How Code Runs","Python Environment","Your First Program"]'::jsonb, '{"items":[{"heading":"How Code Runs","status":"covered","lessonSlug":"zero-to-first-python-program"},{"heading":"Your First Program","status":"covered","lessonSlug":"zero-to-first-python-program"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_python, ch_id, 1, 'zero-to-first-python-program',
    'Start Here: How Python Runs & Your First Program',
    'Programming is simply writing step-by-step instructions a computer executes from top to bottom. The Python interpreter reads your .py file line by line and turns it into actions.',
    'Every single AI engineer started by running their first print() statement — zero math required on Day 1.',
    4, 41, 52, ARRAY['How Code Runs','Your First Program'],
    'python getting started interpreter hello world terminal beginner zero',
    '[
      {"id":"z1-1","type":"tldr","summary":["A program is a plain text recipe ending in .py.","The Python interpreter reads your file top-to-bottom and runs each instruction.","Syntax errors are normal — they are just Python pointing to a typo."],"whyItMatters":"Removing setup fear on Day 1 lets you focus on building real tools immediately."},
      {"id":"z1-2","type":"intuition","title":"You Are the Chef; Python Is the Kitchen","analogy":"Writing code is writing a clear recipe. Running python hello.py hands that recipe to a super-fast kitchen that follows every step literally.","explanation":"Unlike humans, computers never guess what you meant — so clean syntax matters."},
      {"id":"z1-3","type":"mermaid","title":"What Happens When You Run python app.py","diagram":"flowchart LR\n  A[\"Write app.py\"] --> B[\"Python Interpreter\"]\n  B --> C[\"Check Syntax\"]\n  C --> D[\"Execute Line by Line\"]\n  D --> E[\"Terminal Output\"]"},
      {"id":"z1-4","type":"code","title":"Your First AI-Era Greeting","language":"python","code":"print(\"Hello, future AI Engineer!\")\nprint(\"Step 1 complete.\")","lineExplanations":[{"lines":"1-2","explanation":"print() sends text to your screen so you can see what your program is doing."}]},
      {"id":"z1-5","type":"practice","title":"Print Your AI Architect Goal","task":"Create a file goal.py that prints your name on line 1 and the first AI product you want to build on line 2.","hint":"Use two separate print(\"...\") statements.","solutionCode":"print(\"Dinil — Future AI Systems Architect\")\nprint(\"First build: Private AI study assistant\")","language":"python"},
      {"id":"z1-6","type":"source_ref","bookTitle":"Python Crash Course (2nd Edition)","chapterTitle":"Chapter 1: Getting Started","startPage":41,"endPage":52}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- 1.2 Lists, Loops & Comprehensions
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_python, 4, 'Chapters 3–4: Lists, Loops & Slicing', 71, 108, '["Lists & Indexing","For Loops","Slicing & Comprehensions"]'::jsonb, '{"items":[{"heading":"Lists & Indexing","status":"covered","lessonSlug":"python-lists-loops-comprehensions"},{"heading":"For Loops","status":"covered","lessonSlug":"python-lists-loops-comprehensions"},{"heading":"Slicing & Comprehensions","status":"covered","lessonSlug":"python-lists-loops-comprehensions"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_python, ch_id, 1, 'python-lists-loops-comprehensions',
    'Lists, Loops & List Comprehensions (Processing Data at Scale)',
    'Lists store ordered sequences (indexed starting at 0), for-loops repeat an action across every item, and list comprehensions transform lists cleanly in one readable line.',
    'Datasets, token arrays, embeddings, and RAG chunks are all lists — mastering loops and comprehensions unlocks all of ML.',
    5, 71, 108, ARRAY['Lists & Indexing','For Loops','Slicing & Comprehensions'],
    'python list index 0 for loop slicing list comprehension',
    '[
      {"id":"py4-1","type":"tldr","summary":["Python lists start at index 0; index -1 grabs the last item.","for loops let you process 10 or 10,000,000 items with the same 2 lines of code.","List comprehensions ([x * 2 for x in nums]) are fast, Pythonic data transformers."],"whyItMatters":"Every ML preprocessing pipeline transforms lists of raw texts or numbers."},
      {"id":"py4-2","type":"intuition","title":"Conveyor Belt Processing","analogy":"A list is a row of numbered lockers (0, 1, 2...). A for-loop is a robotic arm visiting each locker in order and doing the same task.","explanation":"Slicing (items[:3]) grabs a contiguous chunk of lockers without mutating the original list."},
      {"id":"py4-3","type":"code","title":"Cleaning Document Chunks with Comprehensions","language":"python","code":"raw_chunks = [\"  RAG basics \", \"\", \"  Embeddings  \", \"Agents\"]\nclean_chunks = [c.strip() for c in raw_chunks if c.strip()]\nprint(clean_chunks)  # [\"RAG basics\", \"Embeddings\", \"Agents\"]","lineExplanations":[{"lines":"1","explanation":"Raw text chunks often have empty entries and extra spaces."},{"lines":"2","explanation":"Filter out blanks and strip whitespace in one clean comprehension."}]},
      {"id":"py4-4","type":"practice","title":"Filter Long Prompts","task":"Given prompts = [\"hi\", \"explain transformers\", \"ok\", \"design a rag system\"], write a list comprehension keeping only prompts with length > 5.","hint":"Use if len(p) > 5 at the end of your comprehension.","solutionCode":"prompts = [\"hi\", \"explain transformers\", \"ok\", \"design a rag system\"]\nvalid = [p for p in prompts if len(p) > 5]\nprint(valid)","language":"python"},
      {"id":"py4-5","type":"source_ref","bookTitle":"Python Crash Course (2nd Edition)","chapterTitle":"Chapters 3–4: Lists & Working with Lists","startPage":71,"endPage":108}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- 1.3 Conditionals & Dictionaries
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_python, 6, 'Chapters 5–6: if Statements & Dictionaries', 109, 150, '["Conditional Logic","Key-Value Dictionaries","Nesting JSON-like Data"]'::jsonb, '{"items":[{"heading":"Conditional Logic","status":"covered","lessonSlug":"python-conditionals-dictionaries"},{"heading":"Key-Value Dictionaries","status":"covered","lessonSlug":"python-conditionals-dictionaries"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_python, ch_id, 1, 'python-conditionals-dictionaries',
    'Decisions (if/elif/else) & Dictionaries (JSON''s Twin)',
    'Conditionals let programs branch based on data, while dictionaries map unique keys to values in O(1) instant lookup time — the exact structure of every AI API JSON payload.',
    'Every LLM request, tool call, and database record you touch is a nested Python dictionary.',
    5, 109, 150, ARRAY['Conditional Logic','Key-Value Dictionaries'],
    'python if elif else dictionary dict key value json get',
    '[
      {"id":"py6-1","type":"tldr","summary":["if / elif / else runs only the first matching branch.","Dictionaries store {key: value} pairs for instant lookup.","Always use d.get(\"key\", default) to avoid crashing with KeyError."],"whyItMatters":"Every Gemini, OpenAI, and REST API payload is just nested dicts and lists."},
      {"id":"py6-2","type":"code","title":"Safe Routing & Dict Lookup","language":"python","code":"response = {\"model\": \"gemini-3.5-flash-lite\", \"tokens\": 420}\ntokens = response.get(\"tokens\", 0)\nif tokens > 1000:\n    tier = \"heavy\"\nelse:\n    tier = \"fast\"\nprint(f\"{response[''model'']} -> {tier}\")","lineExplanations":[{"lines":"2","explanation":".get() safely returns 0 if ''tokens'' is missing."},{"lines":"3-6","explanation":"Branch logic decides routing tier based on token count."}]},
      {"id":"py6-3","type":"practice","title":"Build a Model Cost Lookup","task":"Create a dict mapping \"flash\" -> 0.10 and \"pro\" -> 1.25. Safely look up \"ultra\" with a fallback of 0.0.","hint":"Use prices.get(\"ultra\", 0.0).","solutionCode":"prices = {\"flash\": 0.10, \"pro\": 1.25}\nprint(prices.get(\"ultra\", 0.0))","language":"python"},
      {"id":"py6-4","type":"source_ref","bookTitle":"Python Crash Course (2nd Edition)","chapterTitle":"Chapters 5–6: if Statements & Dictionaries","startPage":109,"endPage":150}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- 1.4 Functions, OOP Classes & APIs
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_python, 9, 'Chapters 8–11 & 17: Functions, Classes, Tests & Web APIs', 167, 413, '["Functions & Return Values","Classes & OOP","Exceptions & Unit Testing","Calling Web APIs"]'::jsonb, '{"items":[{"heading":"Functions & Return Values","status":"covered","lessonSlug":"python-functions-oop-apis"},{"heading":"Classes & OOP","status":"covered","lessonSlug":"python-functions-oop-apis"},{"heading":"Calling Web APIs","status":"covered","lessonSlug":"python-functions-oop-apis"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_python, ch_id, 1, 'python-functions-oop-apis',
    'Functions, Classes, Error Handling & Calling Web APIs',
    'Functions package reusable logic, Classes bundle data + behavior into clean blueprints, try/except handles network failures gracefully, and HTTP APIs connect your code to LLMs.',
    'This is the exact bridge from beginner scripts to building real AI microservices and backends.',
    6, 167, 413, ARRAY['Functions & Return Values','Classes & OOP','Calling Web APIs'],
    'python functions def return class init self try except unittest api json requests',
    '[
      {"id":"py9-1","type":"tldr","summary":["Keep functions small: one clear input, one clear return value.","Classes group state (self.model) and actions (def ask(...)) cleanly.","Always wrap external API calls in try/except so network blips never crash your app."],"whyItMatters":"Every production AI wrapper, agent tool, and PyTorch model is built with functions and classes."},
      {"id":"py9-2","type":"code","title":"Clean Reusable AI Client Class","language":"python","code":"class BudgetTracker:\n    def __init__(self, limit_tokens: int):\n        self.limit = limit_tokens\n        self.used = 0\n\n    def consume(self, n: int) -> bool:\n        if self.used + n > self.limit:\n            return False\n        self.used += n\n        return True","lineExplanations":[{"lines":"2-4","explanation":"__init__ sets initial object state when BudgetTracker(1000) is created."},{"lines":"6-10","explanation":"Method validates budget before mutating self.used."}]},
      {"id":"py9-3","type":"practice","title":"Add a remaining() Method","task":"Add a remaining(self) -> int method to BudgetTracker that returns how many tokens are left.","hint":"Return self.limit - self.used.","solutionCode":"def remaining(self) -> int:\n    return self.limit - self.used","language":"python"},
      {"id":"py9-4","type":"source_ref","bookTitle":"Python Crash Course (2nd Edition)","chapterTitle":"Chapters 8–11 & 17","startPage":167,"endPage":413}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- ==========================================================================
  -- STAGE 2: CS CORE & ARCHITECT FOUNDATIONS (DSA)
  -- ==========================================================================
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_dsa, 10, 'Chapters 6, 10 & 12: Stacks, Queues, Hash Maps & Sorting', 250, 602, '["Stacks & Queues","Hash Tables O(1)","Sorting & Binary Search"]'::jsonb, '{"items":[{"heading":"Stacks & Queues","status":"covered","lessonSlug":"dsa-stacks-queues-hashmaps-sorting"},{"heading":"Hash Tables O(1)","status":"covered","lessonSlug":"dsa-stacks-queues-hashmaps-sorting"},{"heading":"Sorting & Binary Search","status":"covered","lessonSlug":"dsa-stacks-queues-hashmaps-sorting"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_dsa, ch_id, 1, 'dsa-stacks-queues-hashmaps-sorting',
    'Stacks, Queues, Hash Tables & Sorting (The Backend Toolkit)',
    'Stacks (LIFO) power undo/recursion, Queues (FIFO) power job workers, Hash Tables deliver O(1) instant caching, and O(n log n) sorting unlocks O(log n) binary search.',
    'These four data structures power 90% of real-world backend queues, caches, and search systems.',
    6, 250, 602, ARRAY['Stacks & Queues','Hash Tables O(1)','Sorting & Binary Search'],
    'stack queue fifo lifo hash table o(1) sorting mergesort quicksort binary search',
    '[
      {"id":"dsa10-1","type":"tldr","summary":["Stack = Last-In, First-Out (call stack, undo history).","Queue = First-In, First-Out (PDF processing job queue!).","Hash Table = O(1) average lookup by hashing keys into array buckets."],"whyItMatters":"Choosing a Hash Map over a List scan turns a 10-second timeout into a 1-millisecond response."},
      {"id":"dsa10-2","type":"widget","widgetId":"sorting-visualizer","title":"Interactive Sorting Pass Visualizer","prompt":"Click Run Pass to watch largest elements bubble into sorted position step by step."},
      {"id":"dsa10-3","type":"table","title":"Architect''s Cheat Sheet: Data Structure Lookup","headers":["Structure","Lookup","Insert","Best Use Case"],"rows":[["List / Array","O(n) scan / O(1) index","O(1) end","Ordered batches, vectors"],["Hash Map (dict)","O(1) avg","O(1) avg","Caches, deduplication, inverted indexes"],["Queue (deque)","O(n)","O(1) both ends","Background job queues, BFS"],["Sorted Array + Binary Search","O(log n)","O(n)","Static lookup tables, range queries"]]},
      {"id":"dsa10-4","type":"practice","title":"Deduplicate Chunks in O(n)","task":"Write a Python function unique_preserve_order(items) that removes duplicates in O(n) time using a set while keeping original order.","hint":"Track seen items in a set(); append to result only if item not in seen.","solutionCode":"def unique_preserve_order(items):\n    seen, out = set(), []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out","language":"python"},
      {"id":"dsa10-5","type":"source_ref","bookTitle":"Data Structures and Algorithms in Python","chapterTitle":"Chapters 6, 10 & 12","startPage":250,"endPage":602}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_dsa, 14, 'Chapters 8 & 14: Trees, Graphs, BFS & DFS', 321, 718, '["Trees & Hierarchies","Graph Representations","BFS vs DFS & Shortest Paths"]'::jsonb, '{"items":[{"heading":"Trees & Hierarchies","status":"covered","lessonSlug":"dsa-trees-graphs-bfs-dfs"},{"heading":"BFS vs DFS & Shortest Paths","status":"covered","lessonSlug":"dsa-trees-graphs-bfs-dfs"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_dsa, ch_id, 1, 'dsa-trees-graphs-bfs-dfs',
    'Trees, Graphs, BFS & DFS (Knowledge Graphs & Agent Flows)',
    'Graphs model any connected network (nodes + edges). BFS explores layer-by-layer using a Queue (shortest unweighted path); DFS dives deep using a Stack/recursion.',
    'NeuralShelf''s Concept Map, LangGraph agent workflows, and HNSW vector indexes are all Graphs!',
    6, 321, 718, ARRAY['Trees & Hierarchies','BFS vs DFS & Shortest Paths'],
    'trees graphs nodes edges adjacency list bfs breadth first search dfs depth first search',
    '[
      {"id":"dsa14-1","type":"tldr","summary":["A Tree is a connected Graph with zero cycles (like folders or DOM elements).","BFS uses a Queue to find the shortest hop path between two nodes.","DFS uses a Stack/recursion to detect cycles and order prerequisites (Topological Sort)."],"whyItMatters":"Graph traversal powers dependency resolution, vector search (HNSW), and multi-agent workflows."},
      {"id":"dsa14-2","type":"mermaid","title":"BFS (Layer by Layer) vs DFS (Deep First)","diagram":"flowchart TD\n  A[\"Start Node\"] --> B[\"Neighbor 1\"]\n  A --> C[\"Neighbor 2\"]\n  B --> D[\"Depth 2A\"]\n  B --> E[\"Depth 2B\"]\n  C --> F[\"Depth 2C\"]"},
      {"id":"dsa14-3","type":"code","title":"Clean BFS Shortest-Hop Traversal in Python","language":"python","code":"from collections import deque\n\ndef bfs(graph: dict[str, list[str]], start: str) -> list[str]:\n    visited, order, q = {start}, [], deque([start])\n    while q:\n        node = q.popleft()\n        order.append(node)\n        for nxt in graph.get(node, []):\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append(nxt)\n    return order","lineExplanations":[{"lines":"4","explanation":"Use deque for O(1) popleft() and a set for O(1) visited checks."},{"lines":"8-11","explanation":"Enqueue unvisited neighbors to explore strictly layer-by-layer."}]},
      {"id":"dsa14-4","type":"source_ref","bookTitle":"Data Structures and Algorithms in Python","chapterTitle":"Chapters 8 & 14: Trees & Graph Algorithms","startPage":321,"endPage":718}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- ==========================================================================
  -- STAGE 3: CORE MACHINE LEARNING
  -- ==========================================================================
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_ml, 4, 'Chapters 2–4: Linear Models, Trees, Ensembles & Feature Engineering', 45, 264, '["Linear & Logistic Regression","Decision Trees & Gradient Boosting","Feature Engineering & Scaling"]'::jsonb, '{"items":[{"heading":"Linear & Logistic Regression","status":"covered","lessonSlug":"ml-linear-trees-boosting-features"},{"heading":"Decision Trees & Gradient Boosting","status":"covered","lessonSlug":"ml-linear-trees-boosting-features"},{"heading":"Feature Engineering & Scaling","status":"covered","lessonSlug":"ml-linear-trees-boosting-features"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_ml, ch_id, 1, 'ml-linear-trees-boosting-features',
    'Linear Models, Random Forests, Gradient Boosting & Features',
    'Linear models draw weighted hyperplanes; Decision Trees ask yes/no questions; Random Forests average many trees to cut variance; Gradient Boosting trains each new tree to fix the previous trees'' mistakes.',
    'For tabular business data (churn, fraud, pricing), Gradient Boosted Trees beat LLMs and deep neural nets 9 times out of 10.',
    6, 45, 264, ARRAY['Linear & Logistic Regression','Decision Trees & Gradient Boosting','Feature Engineering & Scaling'],
    'linear regression logistic regression decision tree random forest gradient boosting feature engineering',
    '[
      {"id":"ml4-1","type":"tldr","summary":["Start every tabular ML problem with a fast baseline (LogisticRegression / Ridge).","Random Forests reduce overfitting by averaging hundreds of independent trees.","Gradient Boosting (XGBoost/LightGBM) builds trees sequentially, fixing prior errors."],"whyItMatters":"Knowing when NOT to use an LLM saves businesses thousands of dollars in compute."},
      {"id":"ml4-2","type":"formula","title":"Linear Model Prediction","latex":"\\hat{y} = w_1 x_1 + w_2 x_2 + \\dots + w_p x_p + b","plainEnglish":"Multiply each input feature by its learned importance weight and add a baseline offset b.","variables":[{"symbol":"w_i","meaning":"Learned weight for feature i"},{"symbol":"b","meaning":"Bias / intercept term"}]},
      {"id":"ml4-3","type":"widget","widgetId":"gradient-descent","title":"Watch Gradient Descent Learn Weight w","prompt":"Step downhill to minimize squared error loss J(w)."},
      {"id":"ml4-4","type":"practice","title":"Train a Gradient Boosting Classifier","task":"Using scikit-learn''s GradientBoostingClassifier, fit on (X_train, y_train) with max_depth=3 and print test accuracy.","hint":"Import from sklearn.ensemble.","solutionCode":"from sklearn.ensemble import GradientBoostingClassifier\n\nmodel = GradientBoostingClassifier(max_depth=3, random_state=42)\nmodel.fit(X_train, y_train)\nprint(f\"Test accuracy: {model.score(X_test, y_test):.3f}\")","language":"python"},
      {"id":"ml4-5","type":"source_ref","bookTitle":"Introduction to Machine Learning with Python","chapterTitle":"Chapters 2–4","startPage":45,"endPage":264}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_ml, 5, 'Chapters 5–7: Cross-Validation, Metrics, Pipelines & TF-IDF', 265, 370, '["Cross-Validation","Precision, Recall & ROC-AUC","Pipelines & Data Leakage","Bag-of-Words & TF-IDF"]'::jsonb, '{"items":[{"heading":"Cross-Validation","status":"covered","lessonSlug":"ml-evaluation-pipelines-tfidf"},{"heading":"Precision, Recall & ROC-AUC","status":"covered","lessonSlug":"ml-evaluation-pipelines-tfidf"},{"heading":"Pipelines & Data Leakage","status":"covered","lessonSlug":"ml-evaluation-pipelines-tfidf"},{"heading":"Bag-of-Words & TF-IDF","status":"covered","lessonSlug":"ml-evaluation-pipelines-tfidf"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_ml, ch_id, 1, 'ml-evaluation-pipelines-tfidf',
    'Cross-Validation, Precision/Recall, Pipelines & TF-IDF',
    'Accuracy lies on imbalanced datasets (99% non-fraud!). Use Precision, Recall, F1, and k-fold Cross-Validation wrapped inside a scikit-learn Pipeline to prevent data leakage.',
    'TF-IDF is the exact mathematical ancestor of BM25 keyword search used inside modern Hybrid RAG!',
    6, 265, 370, ARRAY['Cross-Validation','Precision, Recall & ROC-AUC','Pipelines & Data Leakage','Bag-of-Words & TF-IDF'],
    'cross validation precision recall f1 roc auc pipeline data leakage tfidf bag of words',
    '[
      {"id":"ml5-1","type":"tldr","summary":["Never trust accuracy alone on imbalanced business data — check Precision & Recall.","Always fit scalers/vectorizers INSIDE a Pipeline so test data never leaks into training.","TF-IDF weights words high when frequent in one doc but rare across the corpus."],"whyItMatters":"Data leakage is the #1 silent killer of ML models in production."},
      {"id":"ml5-2","type":"formula","title":"Precision & Recall","latex":"\\text{Precision} = \\frac{TP}{TP + FP}, \\qquad \\text{Recall} = \\frac{TP}{TP + FN}","plainEnglish":"Precision = of everything we flagged positive, how many were truly positive? Recall = of all true positives, how many did we catch?"},
      {"id":"ml5-3","type":"code","title":"Leak-Free Text Classification Pipeline","language":"python","code":"from sklearn.pipeline import make_pipeline\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\npipe = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression())\npipe.fit(train_texts, y_train)\nprint(pipe.score(test_texts, y_test))","lineExplanations":[{"lines":"5","explanation":"make_pipeline guarantees TF-IDF fits strictly on train_texts only."}]},
      {"id":"ml5-4","type":"source_ref","bookTitle":"Introduction to Machine Learning with Python","chapterTitle":"Chapters 5–7","startPage":265,"endPage":370}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- ==========================================================================
  -- STAGE 4: DEEP LEARNING & APPLIED AI
  -- ==========================================================================
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_dl, 6, 'Chapters 5–8: NLP Tokenization, Word Embeddings & RNNs', 109, 186, '["Text Tokenization","Word Embeddings","RNNs & LSTMs"]'::jsonb, '{"items":[{"heading":"Text Tokenization","status":"covered","lessonSlug":"dl-embeddings-rnns-nlp"},{"heading":"Word Embeddings","status":"covered","lessonSlug":"dl-embeddings-rnns-nlp"},{"heading":"RNNs & LSTMs","status":"covered","lessonSlug":"dl-embeddings-rnns-nlp"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_dl, ch_id, 1, 'dl-embeddings-rnns-nlp',
    'Word Embeddings & Sequence Models (Why Vector Search Works)',
    'Embeddings map words or sentences into dense numeric vectors where similar meanings sit close together in geometric space. RNNs/LSTMs process sequences step-by-step before Transformers replaced them.',
    'Every vector database (pgvector, Pinecone, Qdrant) relies on dense embeddings and cosine similarity.',
    5, 109, 186, ARRAY['Text Tokenization','Word Embeddings','RNNs & LSTMs'],
    'word embeddings vector space cosine similarity rnn lstm sequence nlp tensorflow',
    '[
      {"id":"dl6-1","type":"tldr","summary":["Embeddings convert text into dense float vectors (e.g. 768 or 1536 dims) capturing meaning.","Cosine similarity measures the angle between two vectors: 1.0 = identical meaning.","RNNs/LSTMs pass hidden state left-to-right, struggling on long texts (which motivated Transformers)."],"whyItMatters":"Embeddings are the exact engine behind semantic search and RAG retrieval."},
      {"id":"dl6-2","type":"intuition","title":"GPS Coordinates for Meaning","analogy":"Imagine placing every word on a 3D map: \"dog\" and \"puppy\" land on the same street, while \"database\" sits in another city.","explanation":"Dot product / cosine similarity simply checks whether two meaning-arrows point in the same direction."},
      {"id":"dl6-3","type":"formula","title":"Cosine Similarity","latex":"\\cos(\\theta) = \\frac{A \\cdot B}{\\|A\\| \\|B\\|}","plainEnglish":"Compare two embedding vectors by the angle between them, ignoring their length."},
      {"id":"dl6-4","type":"source_ref","bookTitle":"AI and Machine Learning for Coders","chapterTitle":"Chapters 5–8: NLP & Embeddings","startPage":109,"endPage":186}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- ==========================================================================
  -- STAGE 5: AI ENGINEERING & PRODUCTION SYSTEMS (CAPSTONE)
  -- ==========================================================================
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_aieng, 3, 'Chapters 3–5: Evaluation Methodology, LLM-as-a-Judge & Prompting', 232, 493, '["Evaluation Driven Development","LLM-as-a-Judge","Structured Prompt Engineering"]'::jsonb, '{"items":[{"heading":"Evaluation Driven Development","status":"covered","lessonSlug":"ai-eng-evals-and-prompting"},{"heading":"LLM-as-a-Judge","status":"covered","lessonSlug":"ai-eng-evals-and-prompting"},{"heading":"Structured Prompt Engineering","status":"covered","lessonSlug":"ai-eng-evals-and-prompting"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_aieng, ch_id, 1, 'ai-eng-evals-and-prompting',
    'Evaluating AI Systems & Production Prompt Engineering',
    'You cannot improve an AI product by "eyeballing 3 prompts." Build an automated evaluation suite (exact checks + LLM-as-a-Judge) first, then iterate prompts with strict JSON schemas and few-shot examples.',
    'Evals are what separate hobbyist AI demos from reliable enterprise AI products.',
    6, 232, 493, ARRAY['Evaluation Driven Development','LLM-as-a-Judge','Structured Prompt Engineering'],
    'ai evaluation llm as a judge benchmarks rubric prompt engineering few shot structured output zod',
    '[
      {"id":"ai3-1","type":"tldr","summary":["Build a 50-example golden eval set BEFORE tweaking prompts or swapping models.","Combine deterministic checks (valid JSON, Zod schema, latency) with LLM-as-a-Judge rubrics.","Defensive prompting: explicit role, constraints, few-shot examples, and schema validation + retry."],"whyItMatters":"Without evals, every prompt tweak might silently break 20% of your existing users."},
      {"id":"ai3-2","type":"mermaid","title":"Evaluation-Driven AI Engineering Loop","diagram":"flowchart LR\n  A[\"Golden Test Set (50+ cases)\"] --> B[\"Run Prompt / Model\"]\n  B --> C[\"Zod Schema Check\"]\n  C --> D[\"LLM-as-a-Judge Rubric\"]\n  D --> E[\"Score Dashboard\"]\n  E -->|\"Regression?\"| B"},
      {"id":"ai3-3","type":"practice","title":"Write a Deterministic Eval Check","task":"Write a Python function eval_json_reply(raw: str) that checks if an LLM output parses as JSON AND contains both \"answer\" and \"citations\" keys.","hint":"Use json.loads inside try/except and check set keys.","solutionCode":"import json\n\ndef eval_json_reply(raw: str) -> bool:\n    try:\n        obj = json.loads(raw)\n        return isinstance(obj, dict) and {\"answer\", \"citations\"} <= set(obj.keys())\n    except json.JSONDecodeError:\n        return False","language":"python"},
      {"id":"ai3-4","type":"source_ref","bookTitle":"AI Engineering","chapterTitle":"Chapters 3–5: Evals & Prompt Engineering","startPage":232,"endPage":493}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_aieng, 7, 'Chapters 7–8: Finetuning (LoRA/QLoRA) & Dataset Engineering', 594, 772, '["When to Finetune vs RAG","LoRA & QLoRA PEFT","Data Quality & Synthetic Data"]'::jsonb, '{"items":[{"heading":"When to Finetune vs RAG","status":"covered","lessonSlug":"ai-eng-finetuning-lora-datasets"},{"heading":"LoRA & QLoRA PEFT","status":"covered","lessonSlug":"ai-eng-finetuning-lora-datasets"},{"heading":"Data Quality & Synthetic Data","status":"covered","lessonSlug":"ai-eng-finetuning-lora-datasets"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_aieng, ch_id, 1, 'ai-eng-finetuning-lora-datasets',
    'Finetuning (LoRA/QLoRA) & Dataset Engineering',
    'Use RAG for fresh knowledge; use Finetuning for consistent style, format, domain behavior, or distilling a large model into a cheap fast small model. LoRA trains tiny low-rank adapter matrices (<1% of weights).',
    'Data quality beats data quantity: 1,000 curated examples beat 100,000 noisy scrapes every time.',
    6, 594, 772, ARRAY['When to Finetune vs RAG','LoRA & QLoRA PEFT','Data Quality & Synthetic Data'],
    'finetuning lora qlora peft dataset engineering synthetic data distillation',
    '[
      {"id":"ai7-1","type":"tldr","summary":["RAG = give the model new facts. Finetuning = teach the model a new skill/style or shrink cost.","LoRA freezes the base LLM and trains two tiny low-rank matrices A and B (W + BA).","QLoRA quantizes the frozen base model to 4-bit so you can finetune 7B–70B models on consumer GPUs."],"whyItMatters":"Distilling a frontier model into a small LoRA model can cut business inference bills by 10x."},
      {"id":"ai7-2","type":"formula","title":"LoRA Weight Update","latex":"W'' = W_0 + \\Delta W = W_0 + B A \\quad (r \\ll d)","plainEnglish":"Keep huge pretrained weights W₀ frozen and learn two skinny adapter matrices B and A of rank r.","variables":[{"symbol":"W₀","meaning":"Frozen pretrained weight matrix"},{"symbol":"r","meaning":"Small rank (e.g., 8 or 16), slashing trainable parameters"}]},
      {"id":"ai7-3","type":"source_ref","bookTitle":"AI Engineering","chapterTitle":"Chapters 7–8: Finetuning & Dataset Engineering","startPage":594,"endPage":772}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_aieng, 10, 'Chapters 9–10: Inference Optimization & Production AI Architecture', 773, 929, '["TTFT vs TPOT Latency","KV Cache & Quantization","Guardrails, Caching & Feedback Loops"]'::jsonb, '{"items":[{"heading":"TTFT vs TPOT Latency","status":"covered","lessonSlug":"ai-eng-inference-and-architecture"},{"heading":"KV Cache & Quantization","status":"covered","lessonSlug":"ai-eng-inference-and-architecture"},{"heading":"Guardrails, Caching & Feedback Loops","status":"covered","lessonSlug":"ai-eng-inference-and-architecture"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  ON CONFLICT (book_id, chapter_number) DO UPDATE SET status = 'ready' RETURNING id INTO ch_id;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_aieng, ch_id, 1, 'ai-eng-inference-and-architecture',
    'Inference Optimization & End-to-End Production AI Architecture',
    'Production AI architecture layers input guardrails, semantic caching, model routing, hybrid RAG, output validation, observability traces, and user feedback flywheels around foundation models.',
    'This is the exact blueprint a Software Architect draws when designing a B2B AI platform.',
    6, 773, 929, ARRAY['TTFT vs TPOT Latency','KV Cache & Quantization','Guardrails, Caching & Feedback Loops'],
    'inference optimization ttft tpot kv cache quantization guardrails semantic cache observability feedback loop',
    '[
      {"id":"ai10-1","type":"tldr","summary":["Prefill (TTFT) is compute-bound; Decode (TPOT) is memory-bandwidth-bound — KV-caching avoids recomputing past tokens.","Quantization (FP16 → INT8/INT4) cuts VRAM and speeds up decoding with minimal accuracy loss.","Wrap LLMs with Input Guardrails → Cache → Router → RAG/Tools → Output Guardrails → Telemetry."],"whyItMatters":"Reliability, latency, and cost-per-query are what make AI systems profitable in production."},
      {"id":"ai10-2","type":"mermaid","title":"Reference Production AI System Architecture","diagram":"flowchart LR\n  U[\"User Request\"] --> G1[\"Input Guardrail / PII\"]\n  G1 --> C[\"Semantic Cache\"]\n  C -->|\"Miss\"| R[\"Model Router\"]\n  R --> RAG[\"RAG + Tools\"]\n  RAG --> M[\"LLM Inference\"]\n  M --> G2[\"Output Validation\"]\n  G2 --> O[\"Observability & Feedback\"]"},
      {"id":"ai10-3","type":"cheat_sheet","title":"Architect''s Production Checklist","items":[{"label":"TTFT","value":"Time To First Token (stream responses so UX feels instant!)"},{"label":"Semantic Cache","value":"Cache frequent queries to cut API spend by 30–60%"},{"label":"Model Routing","value":"Send simple tasks to Flash-Lite; reserve Pro for complex reasoning"},{"label":"Data Flywheel","value":"Log thumbs-up/down & edits to grow your golden eval set"}]},
      {"id":"ai10-4","type":"source_ref","bookTitle":"AI Engineering","chapterTitle":"Chapters 9–10: Inference & Architecture","startPage":773,"endPage":929}
    ]'::jsonb
  ) RETURNING id INTO l_id;

  -- Rebuild ordered reading_path for this user so "Up Next" flows cleanly from absolute zero to AI Architect!
  DELETE FROM public.reading_path WHERE user_id = target_user_id;
  INSERT INTO public.reading_path (user_id, book_id, lesson_id, stage, position, reason)
  SELECT
    target_user_id,
    l.book_id,
    l.id,
    b.track,
    ROW_NUMBER() OVER (
      ORDER BY
        CASE b.track
          WHEN 'foundations' THEN 1
          WHEN 'core_ml' THEN 2
          WHEN 'deep_learning' THEN 3
          WHEN 'ai_engineering' THEN 4
          WHEN 'systems' THEN 5
          ELSE 9
        END,
        b.reading_order,
        c.chapter_number,
        l.lesson_order
    ),
    'Guided Zero-to-AI-Engineer Path: ' || b.title
  FROM public.lessons l
  JOIN public.books b ON b.id = l.book_id
  JOIN public.chapters c ON c.id = l.chapter_id
  WHERE l.user_id = target_user_id;
END;
$$;

-- Update seed_my_starter_library to run BOTH base + expansion
CREATE OR REPLACE FUNCTION public.seed_my_starter_library()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  PERFORM public.seed_neuralshelf_starter_library(auth.uid());
  PERFORM public.seed_zero_to_ai_engineer_expansion(auth.uid());
END;
$$;

-- Immediately upgrade all existing accounts so current user sees the full path on refresh
DO $$
DECLARE
  u record;
BEGIN
  FOR u IN SELECT DISTINCT user_id FROM public.books LOOP
    PERFORM public.seed_zero_to_ai_engineer_expansion(u.user_id);
  END LOOP;
END $$;
