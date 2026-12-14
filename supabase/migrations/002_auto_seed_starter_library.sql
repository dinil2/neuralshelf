-- NeuralShelf Starter Library Auto-Provisioning on User Sign-Up
-- Seeds all 9 analyzed books, flagship Zod-validated micro-lessons across every stage,
-- quizzes, flashcards, glossary concepts, cross-book concept links, and reading_path.

CREATE OR REPLACE FUNCTION public.seed_neuralshelf_starter_library(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b_python uuid;
  b_dsa uuid;
  b_c uuid;
  b_cpp uuid;
  b_cpp_dum uuid;
  b_ml uuid;
  b_dl uuid;
  b_vibe uuid;
  b_aieng uuid;

  ch_py1 uuid;
  ch_dsa3 uuid;
  ch_c3 uuid;
  ch_ml2 uuid;
  ch_dl3 uuid;
  ch_vibe3 uuid;
  ch_ai2 uuid;
  ch_ai6 uuid;

  l_py1 uuid;
  l_dsa3 uuid;
  l_c3 uuid;
  l_ml2 uuid;
  l_dl3 uuid;
  l_vibe3 uuid;
  l_ai2 uuid;
  l_ai6 uuid;

  c_python uuid;
  c_bigo uuid;
  c_pointers uuid;
  c_biasvar uuid;
  c_cnn uuid;
  c_attn uuid;
  c_rag uuid;
  c_70pct uuid;
BEGIN
  -- Avoid duplicate seeding for the same user
  IF EXISTS (SELECT 1 FROM public.books WHERE user_id = target_user_id) THEN
    RETURN;
  END IF;

  -- Initialize user_preferences
  INSERT INTO public.user_preferences (user_id) VALUES (target_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  -- 1. Insert all 9 books in recommended reading order
  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'Python Crash Course (2nd Edition)', 'Eric Matthes', 'Eric_Matthes_Python_Crash_Course_A_Hands.pdf', 548, 20, 1.0, 'foundations', '#2DD4BF', 'Hands-on, project-based introduction to Python covering core syntax, OOP, testing, Matplotlib/Plotly data visualization, APIs, and Django.', 1, false, 'ready')
  RETURNING id INTO b_python;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'Data Structures and Algorithms in Python', 'Michael T. Goodrich, Roberto Tamassia, Michael H. Goldwasser', 'Data Structures and Algorithms in Python.pdf', 770, 15, 3.0, 'foundations', '#38BDF8', 'Rigorous CS core in Python: Big-O complexity, recursion, arrays, stacks, queues, trees, heaps, hash maps, balanced BSTs, sorting, and graph algorithms.', 2, false, 'ready')
  RETURNING id INTO b_dsa;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'C Programming (Units I–V)', 'Dept. of IT, Vardhaman College of Engineering', 'C.pdf', 290, 5, 2.0, 'systems', '#60A5FA', 'Structured university notes covering C fundamentals, control flow, arrays, strings, functions, pointers, dynamic memory, structs/unions, and file I/O.', 3, true, 'ready')
  RETURNING id INTO b_c;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'Beginning C++ Programming', 'Richard Grimes', 'C++ Programming-book-and-source-1.pdf', 516, 10, 3.0, 'systems', '#818CF8', 'Modern C++ spine covering types, memory & pointers, functions, classes/RAII, OOP, STL containers, strings, and production diagnostics.', 4, true, 'ready')
  RETURNING id INTO b_cpp;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'C++ For Dummies (Merged Companion)', 'Stephen R. Davis', 'C++ For DUMMIES.pdf', 435, 30, 2.0, 'systems', '#93C5FD', 'Analogy-rich companion merged with Beginning C++ Programming to simplify pointers, virtual functions, and templates without duplicate study.', 5, true, 'ready')
  RETURNING id INTO b_cpp_dum;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'Introduction to Machine Learning with Python', 'Andreas C. Müller & Sarah Guido', '[O''Reilly] Introduction to Machine Learning with Python.pdf', 392, 8, 3.0, 'core_ml', '#F5B642', 'Practical classical ML with scikit-learn: supervised & unsupervised learning, feature engineering, cross-validation, pipelines, and text data.', 6, false, 'ready')
  RETURNING id INTO b_ml;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'AI and Machine Learning for Coders', 'Laurence Moroney', '[O''Reilly] Al and Machine Learning for Coders.pdf', 390, 20, 3.5, 'deep_learning', '#A78BFA', 'Code-first Deep Learning with TensorFlow: CNNs for Computer Vision, embeddings & RNNs for NLP, time series, TF Lite mobile, TF.js web, and TF Serving.', 7, false, 'ready')
  RETURNING id INTO b_dl;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'Beyond Vibe Coding: From Coder to AI-Era Developer', 'Addy Osmani', '[O''Reilly] Beyond Vibe Coding From Coder to AI-Era Developer.pdf', 255, 11, 2.5, 'ai_engineering', '#F472B6', 'Disciplined AI-assisted engineering: prompt craft, solving the 70% problem, reviewing & owning AI code, security, and autonomous coding agents.', 8, false, 'ready')
  RETURNING id INTO b_vibe;

  INSERT INTO public.books (user_id, title, author, filename, page_count, chapter_count, difficulty, track, accent_color, summary, reading_order, is_optional_side_track, status)
  VALUES
    (target_user_id, 'AI Engineering: Building Applications with Foundation Models', 'Chip Huyen', 'AI Engineering by Chip Huyen.pdf', 991, 10, 4.5, 'ai_engineering', '#FB7185', 'Capstone blueprint for production AI systems: foundation models, evaluation methodology, prompting, RAG & agents, finetuning, dataset engineering, inference optimization, and architecture.', 9, false, 'ready')
  RETURNING id INTO b_aieng;

  -- 2. Create flagship chapters across the path
  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_python, 2, 'Chapter 2: Variables and Simple Data Types', 53, 70, '["Variables","Strings","Numbers","Comments","The Zen of Python"]'::jsonb, '{"items":[{"heading":"Variables","status":"covered","lessonSlug":"python-variables-strings-numbers"},{"heading":"Strings","status":"covered","lessonSlug":"python-variables-strings-numbers"},{"heading":"Numbers","status":"covered","lessonSlug":"python-variables-strings-numbers"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_py1;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_dsa, 3, 'Chapter 3: Algorithm Analysis', 131, 169, '["Experimental Studies","The Seven Functions","Asymptotic Analysis (Big-O)"]'::jsonb, '{"items":[{"heading":"Experimental Studies","status":"covered","lessonSlug":"big-o-asymptotic-analysis"},{"heading":"The Seven Functions","status":"covered","lessonSlug":"big-o-asymptotic-analysis"},{"heading":"Asymptotic Analysis (Big-O)","status":"covered","lessonSlug":"big-o-asymptotic-analysis"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_dsa3;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_c, 3, 'Unit III: Functions, Pointers & Dynamic Memory', 132, 237, '["Pointers","Pointer Dereferencing","Dynamic Memory Allocation"]'::jsonb, '{"items":[{"heading":"Pointers","status":"covered","lessonSlug":"c-pointers-memory-model"},{"heading":"Dynamic Memory Allocation","status":"covered","lessonSlug":"c-pointers-memory-model"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_c3;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_ml, 2, 'Chapter 2: Supervised Learning', 39, 144, '["Classification vs Regression","Generalization, Overfitting, and Underfitting","k-Nearest Neighbors & Linear Models"]'::jsonb, '{"items":[{"heading":"Classification vs Regression","status":"covered","lessonSlug":"supervised-learning-bias-variance"},{"heading":"Generalization, Overfitting, and Underfitting","status":"covered","lessonSlug":"supervised-learning-bias-variance"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_ml2;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_dl, 3, 'Chapter 3: Detecting Features in Images (CNNs)', 57, 90, '["Convolutions","Pooling","Implementing CNNs in TensorFlow"]'::jsonb, '{"items":[{"heading":"Convolutions","status":"covered","lessonSlug":"cnn-convolutions-pooling"},{"heading":"Pooling","status":"covered","lessonSlug":"cnn-convolutions-pooling"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_dl3;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_vibe, 3, 'Chapter 3: The 70% Problem', 81, 94, '["Why AI Gets You 70% Fast","Where the Last 30% Breaks Down","Engineering Discipline"]'::jsonb, '{"items":[{"heading":"Why AI Gets You 70% Fast","status":"covered","lessonSlug":"the-70-percent-problem"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_vibe3;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_aieng, 2, 'Chapter 2: Understanding Foundation Models', 119, 231, '["Transformer Architecture & Self-Attention","Tokenization","Sampling & Temperature"]'::jsonb, '{"items":[{"heading":"Transformer Architecture & Self-Attention","status":"covered","lessonSlug":"transformers-attention-tokenization"},{"heading":"Tokenization","status":"covered","lessonSlug":"transformers-attention-tokenization"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_ai2;

  INSERT INTO public.chapters (user_id, book_id, chapter_number, title, start_page, end_page, headings, coverage_report, coverage_status, status)
  VALUES (target_user_id, b_aieng, 6, 'Chapter 6: RAG and Agents', 494, 593, '["RAG Architecture","Chunking & Retrieval","Agentic Tool Loops"]'::jsonb, '{"items":[{"heading":"RAG Architecture","status":"covered","lessonSlug":"rag-and-agents-architecture"},{"heading":"Chunking & Retrieval","status":"covered","lessonSlug":"rag-and-agents-architecture"},{"heading":"Agentic Tool Loops","status":"covered","lessonSlug":"rag-and-agents-architecture"}],"coverage_pct":100}'::jsonb, 'clean', 'ready')
  RETURNING id INTO ch_ai6;

  -- 3. Insert rich, Zod-validated micro-lessons
  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_python, ch_py1, 1, 'python-variables-strings-numbers',
    'Python Variables, Strings & Clean Data Types',
    'Variables in Python are labels pointing to objects in memory, not fixed-size boxes. Master f-strings, integer/float division, and readable naming from day one.',
    'Every ML pipeline, prompt template, and FastAPI backend you build relies on clean Python data handling.',
    4, 53, 70, ARRAY['Variables','Strings','Numbers'],
    'python variables labels objects strings f-strings integers floats',
    '[
      {"id":"py-1","type":"tldr","summary":["A Python variable is a label attached to a value in memory, not a rigid box.","Use f-strings (f\"Hello {name}\") for clean, readable formatting.","Python 3 division (/) always returns a float; use // for integer floor division."],"whyItMatters":"Clean Python fundamentals eliminate 80% of silly bugs when building AI pipelines and APIs."},
      {"id":"py-2","type":"intuition","title":"Sticky Notes, Not Storage Boxes","analogy":"Think of Python variables as sticky notes you slap onto objects on a desk. You can peel a sticky note off one object and stick it onto another anytime.","explanation":"Because variables are references (labels), assigning x = 10 then x = \"ten\" simply moves the label x to a new string object in memory."},
      {"id":"py-3","type":"concept_cards","title":"Core Building Blocks","cards":[{"term":"Variable Label","definition":"A snake_case name bound to an object in memory.","memoryHook":"Sticky note on an object"},{"term":"f-string","definition":"String prefixed with f that embeds Python expressions inside {braces}.","memoryHook":"f = format inline"},{"term":"Floor Division (//)","definition":"Divides two numbers and drops the decimal remainder.","memoryHook":"Double slash = chop decimals"}]},
      {"id":"py-4","type":"code","title":"Clean Variables & f-strings in Action","language":"python","code":"model_name = \"gemini-2.5-flash\"\nmax_tokens = 2048\nlatency_ms = 340.5\n\nstatus = f\"{model_name} ready (budget: {max_tokens // 4} words, ~{latency_ms:.0f}ms)\"\nprint(status)","lineExplanations":[{"lines":"1-3","explanation":"Bind descriptive snake_case labels to a str, int, and float."},{"lines":"5","explanation":"Embed expressions directly in an f-string, using // for whole-number word estimates."}]} ,
      {"id":"py-5","type":"cheat_sheet","title":"Quick Reference","items":[{"label":"Naming style","value":"snake_case for variables, UPPER_CASE for constants"},{"label":"Strip whitespace","value":"text.strip() removes leading & trailing spaces"},{"label":"Underscores in numbers","value":"1_000_000 is valid and super readable"}]},
      {"id":"py-6","type":"source_ref","bookTitle":"Python Crash Course (2nd Edition)","chapterTitle":"Chapter 2: Variables and Simple Data Types","startPage":53,"endPage":70}
    ]'::jsonb
  ) RETURNING id INTO l_py1;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_dsa, ch_dsa3, 1, 'big-o-asymptotic-analysis',
    'Big-O & Asymptotic Growth: Thinking Like an Architect',
    'Big-O measures how an algorithm''s runtime or memory scales as input size n grows toward infinity, ignoring hardware speed and constant factors.',
    'An O(n^2) retrieval loop feels fast on 50 test docs but brings a production AI SaaS to its knees at 50,000 docs.',
    6, 131, 169, ARRAY['Experimental Studies','The Seven Functions','Asymptotic Analysis (Big-O)'],
    'big o asymptotic analysis complexity O(1) O(log n) O(n) O(n log n) O(n^2) scaling',
    '[
      {"id":"dsa-1","type":"tldr","summary":["Benchmarking on one laptop is noisy; Big-O gives a hardware-independent growth rate.","Drop constants and lower-order terms: 3n² + 20n + 5 simplifies to O(n²).","Aim for O(1), O(log n), or O(n log n) on hot backend paths."],"whyItMatters":"Software architects spot scaling bottlenecks on a whiteboard before writing a single line of code."},
      {"id":"dsa-2","type":"intuition","title":"Finding a Book in a Library","analogy":"Checking every shelf one by one is O(n). Opening a sorted catalog in the middle and halving each step is O(log n). Knowing the exact shelf number is O(1).","explanation":"As the library grows from 100 books to 1,000,000 books, O(1) stays 1 step, O(log n) takes only ~20 steps, while O(n) takes a million."},
      {"id":"dsa-3","type":"chart","title":"How Operations Explode as Input Size n Grows","chartType":"line","xKey":"n","series":[{"key":"logn","label":"O(log n)","color":"#2DD4BF"},{"key":"n","label":"O(n)","color":"#60A5FA"},{"key":"nlogn","label":"O(n log n)","color":"#F5B642"},{"key":"n2","label":"O(n²)","color":"#FB7185"}],"data":[{"n":10,"logn":3,"n":10,"nlogn":33,"n2":100},{"n":25,"logn":5,"n":25,"nlogn":116,"n2":625},{"n":50,"logn":6,"n":50,"nlogn":282,"n2":2500},{"n":100,"logn":7,"n":100,"nlogn":664,"n2":10000}],"caption":"Notice how O(n²) skyrockets while O(log n) stays nearly flat."},
      {"id":"dsa-4","type":"formula","title":"Formal Big-O Definition","latex":"f(n) \\le c \\cdot g(n) \\quad \\text{for all } n \\ge n_0","plainEnglish":"Beyond some input size n₀, our algorithm''s work f(n) never grows faster than a constant multiple of g(n).","variables":[{"symbol":"f(n)","meaning":"Actual number of primitive operations"},{"symbol":"g(n)","meaning":"Clean growth class (e.g., n log n)"},{"symbol":"c, n₀","meaning":"Positive constants ignoring small-input noise"}]},
      {"id":"dsa-5","type":"widget","widgetId":"big-o-playground","title":"Big-O Scaling Playground","prompt":"Drag n from 10 to 2,000 and watch O(n²) explode compared to O(log n)."},
      {"id":"dsa-6","type":"source_ref","bookTitle":"Data Structures and Algorithms in Python","chapterTitle":"Chapter 3: Algorithm Analysis","startPage":131,"endPage":169}
    ]'::jsonb
  ) RETURNING id INTO l_dsa3;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_c, ch_c3, 1, 'c-pointers-memory-model',
    'C Pointers & Memory Addresses Demystified',
    'A pointer is simply a variable that stores the memory address of another variable. & gets an address; * follows (dereferences) it.',
    'Understanding pointers explains how Python references, C++ tensors, and GPU memory buffers actually work under the hood.',
    5, 197, 233, ARRAY['Pointers','Dynamic Memory Allocation'],
    'c pointers memory address dereference stack heap malloc free',
    '[
      {"id":"c-1","type":"tldr","summary":["Every variable lives at a numbered byte address in RAM.","&x gives the address of x; *ptr reads or writes the value stored at that address.","Always free() heap memory allocated with malloc() to prevent memory leaks."],"whyItMatters":"Low-level memory intuition makes you fearless when debugging performance or C++/CUDA ML extensions."},
      {"id":"c-2","type":"intuition","title":"House vs. Street Address","analogy":"A normal variable is a house holding furniture (the value). A pointer is a slip of paper with the house''s street address written on it.","explanation":"Passing a pointer to a function hands over the address instead of cloning the entire house — fast and memory-efficient."},
      {"id":"c-3","type":"widget","widgetId":"memory-pointer-lab","title":"Interactive Pointer & Address Lab","prompt":"Click (*ptr)++ to mutate x indirectly through its memory address."},
      {"id":"c-4","type":"code","title":"Pointer Address & Dereference in C","language":"c","code":"#include <stdio.h>\n\nint main(void) {\n    int score = 42;\n    int *ptr = &score;\n    *ptr = 99;\n    printf(\"score = %d at %p\\n\", score, (void*)ptr);\n    return 0;\n}","lineExplanations":[{"lines":"4-5","explanation":"Store 42 in score, then store score''s memory address in ptr."},{"lines":"6","explanation":"Dereference ptr to update score directly in RAM."}]} ,
      {"id":"c-5","type":"source_ref","bookTitle":"C Programming (Units I–V)","chapterTitle":"Unit III: Pointers & Dynamic Memory","startPage":197,"endPage":233}
    ]'::jsonb
  ) RETURNING id INTO l_c3;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_ml, ch_ml2, 1, 'supervised-learning-bias-variance',
    'Generalization, Overfitting & the Bias–Variance Trade-off',
    'A model is only useful if it generalizes to unseen data. Too simple causes underfitting (high bias); too complex memorizes noise and causes overfitting (high variance).',
    'Every business ML project fails or succeeds based on whether you catch overfitting before deployment.',
    5, 39, 68, ARRAY['Classification vs Regression','Generalization, Overfitting, and Underfitting'],
    'supervised learning generalization overfitting underfitting bias variance train test split scikit-learn',
    '[
      {"id":"ml-1","type":"tldr","summary":["Never evaluate a model on the exact data it memorized during training.","Underfitting = model too simple (both train & test error high).","Overfitting = model memorized noise (train error tiny, test error high)."],"whyItMatters":"Spotting overfitting vs. underfitting tells you immediately whether you need more data, regularization, or a richer model."},
      {"id":"ml-2","type":"intuition","title":"Memorizing Past Exam Answers vs. Learning the Concept","analogy":"A student who memorizes exact past paper answers scores 100% on practice sheets (train) but fails when the real exam changes the numbers (test).","explanation":"Regularization and train/test splits force your model to learn transferable patterns instead of memorizing quirks."},
      {"id":"ml-3","type":"widget","widgetId":"bias-variance","title":"Bias–Variance Sweet Spot Explorer","prompt":"Slide model complexity from Degree 1 to 10 and watch Validation Error form a U-curve."},
      {"id":"ml-4","type":"code","title":"Train/Test Split with scikit-learn","language":"python","code":"from sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)\nclf = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)\nprint(f\"Train: {clf.score(X_train, y_train):.2f} | Test: {clf.score(X_test, y_test):.2f}\")","lineExplanations":[{"lines":"4","explanation":"Hold out 25% of data strictly for unbiased evaluation."},{"lines":"5-6","explanation":"Compare train vs. test accuracy to diagnose overfitting immediately."}]} ,
      {"id":"ml-5","type":"source_ref","bookTitle":"Introduction to Machine Learning with Python","chapterTitle":"Chapter 2: Supervised Learning","startPage":39,"endPage":68}
    ]'::jsonb
  ) RETURNING id INTO l_ml2;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_dl, ch_dl3, 1, 'cnn-convolutions-pooling',
    'How Convolutional Neural Networks See Images',
    'CNNs slide tiny learned filters (kernels) across an image to detect edges, textures, and shapes, then use pooling to compress spatial size while keeping key features.',
    'CNNs power visual inspection, document OCR, medical imaging, and multimodal vision encoders.',
    5, 57, 90, ARRAY['Convolutions','Pooling'],
    'cnn convolutional neural network filter kernel pooling feature map tensorflow keras',
    '[
      {"id":"dl-1","type":"tldr","summary":["A convolution multiplies a small 3×3 filter across every patch of an image to highlight specific features.","MaxPooling shrinks the image (e.g. 2×2 → 1 pixel) to keep the strongest signal and cut compute.","Stacking Conv + Pool layers builds hierarchies: edges → textures → parts → whole objects."],"whyItMatters":"Understanding feature hierarchies explains why Transfer Learning works so well for business vision apps."},
      {"id":"dl-2","type":"intuition","title":"Sliding a Flashlight Stencil Over a Photo","analogy":"Imagine sliding a 3×3 magnifying stencil across a photo, lighting up brightly whenever it sees a vertical edge.","explanation":"Instead of hand-coding edge detectors, backpropagation automatically learns the best 3×3 filter numbers."},
      {"id":"dl-3","type":"mermaid","title":"CNN Feature Extraction Pipeline","diagram":"flowchart LR\n  A[\"Input Image (150x150x3)\"] --> B[\"Conv2D 3x3 Filters\"]\n  B --> C[\"MaxPooling 2x2\"]\n  C --> D[\"Deeper Conv + Pool\"]\n  D --> E[\"Flatten + Dense\"]\n  E --> F[\"Class Probabilities\"]"},
      {"id":"dl-4","type":"widget","widgetId":"gradient-descent","title":"Gradient Descent Optimizer Lab","prompt":"See how the learning rate controls how fast neural network filter weights converge."},
      {"id":"dl-5","type":"source_ref","bookTitle":"AI and Machine Learning for Coders","chapterTitle":"Chapter 3: Detecting Features in Images","startPage":57,"endPage":90}
    ]'::jsonb
  ) RETURNING id INTO l_dl3;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_vibe, ch_vibe3, 1, 'the-70-percent-problem',
    'The 70% Problem: Moving Beyond Vibe Coding',
    'AI coding assistants get you to a working prototype (70%) astonishingly fast, but the final 30% — edge cases, security, architecture, and maintainability — still demands real engineering ownership.',
    'Clients pay Software Architects for reliable production systems, not fragile 70% demos.',
    4, 81, 94, ARRAY['Why AI Gets You 70% Fast','Where the Last 30% Breaks Down'],
    'vibe coding 70 percent problem ai assisted engineering code review architecture ownership',
    '[
      {"id":"vb-1","type":"tldr","summary":["AI accelerates boilerplate and prototyping to ~70% completion in minutes.","The last 30% (auth, RLS, edge cases, scaling, tests) is where vibe-coded apps break.","Treat AI as a fast junior pair-programmer: you own the architecture and final review."],"whyItMatters":"Mastering the last 30% is your unfair career advantage in the AI era."},
      {"id":"vb-2","type":"intuition","title":"Prefabricated Walls vs. Structural Engineering","analogy":"AI can assemble the walls of a house in an afternoon, but you still need a structural engineer to verify the foundation, wiring, and fire exits.","explanation":"Shipping AI-generated code you do not understand creates invisible technical debt that compounds every week."},
      {"id":"vb-3","type":"table","title":"Vibe Coding vs. AI-Era Engineering","headers":["Dimension","Vibe Coding","AI-Era Engineering"],"rows":[["Architecture","Implicit / accidental","Explicitly designed first"],["Verification","\"Looks like it runs\"","Automated tests + edge-case checks"],["Security","Hardcoded keys / open APIs","RLS, env secrets, input validation"],["Ownership","Blind copy-paste","Understand every diff before merge"]]},
      {"id":"vb-4","type":"source_ref","bookTitle":"Beyond Vibe Coding","chapterTitle":"Chapter 3: The 70% Problem","startPage":81,"endPage":94}
    ]'::jsonb
  ) RETURNING id INTO l_vibe3;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_aieng, ch_ai2, 1, 'transformers-attention-tokenization',
    'Foundation Models: Tokenization & Self-Attention',
    'LLMs do not read words — they read integer token IDs and use Scaled Dot-Product Self-Attention to let every token dynamically pull context from every other token in the sequence.',
    'Tokenization directly controls your API costs, latency, and context window limits in production AI apps.',
    6, 119, 175, ARRAY['Transformer Architecture & Self-Attention','Tokenization'],
    'foundation models transformer self attention query key value tokenization softmax context window',
    '[
      {"id":"ai2-1","type":"tldr","summary":["Tokenizers break text into frequent subwords (~4 chars per token in English).","Self-Attention computes how strongly each token should attend to every other token using Query, Key, and Value vectors.","Attention scales O(n²) with sequence length — which is why long prompts increase latency and cost."],"whyItMatters":"Every LLM pricing bill, latency budget, and prompt truncation bug comes down to tokens and attention."},
      {"id":"ai2-2","type":"intuition","title":"Smart Highlighting Across a Sentence","analogy":"When you read \"The robot picked up the cup because it was light\", your brain draws an invisible arrow from \"it\" back to \"cup\". Self-attention computes those arrows mathematically for every word at once.","explanation":"Each token asks a Question (Query), advertises what it contains (Key), and shares its meaning (Value)."},
      {"id":"ai2-3","type":"formula","title":"Scaled Dot-Product Attention","latex":"\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V","plainEnglish":"Score how well each Query matches each Key, scale down for stability, turn scores into percentages with softmax, and take a weighted blend of Values.","variables":[{"symbol":"Q, K, V","meaning":"Query, Key, and Value matrices"},{"symbol":"d_k","meaning":"Dimension of each key vector (prevents huge dot products)"}]},
      {"id":"ai2-4","type":"widget","widgetId":"attention-heatmap","title":"Interactive Self-Attention Explorer","prompt":"Click \"it\" or \"light\" to see which tokens get the highest attention weight."},
      {"id":"ai2-5","type":"widget","widgetId":"tokenizer-demo","title":"Live Tokenizer & Budget Counter","prompt":"Type any prompt to inspect how text splits into tokens."},
      {"id":"ai2-6","type":"source_ref","bookTitle":"AI Engineering","chapterTitle":"Chapter 2: Understanding Foundation Models","startPage":119,"endPage":175}
    ]'::jsonb
  ) RETURNING id INTO l_ai2;

  INSERT INTO public.lessons (user_id, book_id, chapter_id, lesson_order, slug, title, tldr, why_it_matters, estimated_minutes, start_page, end_page, covered_headings, plain_text_index, blocks)
  VALUES (
    target_user_id, b_aieng, ch_ai6, 1, 'rag-and-agents-architecture',
    'Production RAG & Agentic Workflows',
    'Retrieval-Augmented Generation (RAG) grounds an LLM in fresh private business data at query time, while Agents add a planning-and-tool-execution loop to take multi-step actions.',
    'RAG + tool-calling agents are the #1 architecture pattern behind real-world B2B AI products.',
    6, 494, 593, ARRAY['RAG Architecture','Chunking & Retrieval','Agentic Tool Loops'],
    'rag retrieval augmented generation chunking embeddings vector hybrid search agents tool calling',
    '[
      {"id":"ai6-1","type":"tldr","summary":["RAG injects relevant private documents into the prompt so the LLM answers from facts instead of hallucinating.","Hybrid search (keyword BM25 + vector embeddings) plus reranking beats naive vector search.","Agents loop: Observe → Plan → Call Tool → Verify — always cap max steps and validate tool inputs."],"whyItMatters":"90% of enterprise AI apps start with RAG before ever needing expensive model finetuning."},
      {"id":"ai6-2","type":"intuition","title":"Open-Book Exam vs. Closed-Book Exam","analogy":"Finetuning is studying weeks before a closed-book exam. RAG is bringing a well-indexed binder into an open-book exam so you can quote exact pages.","explanation":"When business docs change daily, updating a RAG index takes seconds — no retraining required."},
      {"id":"ai6-3","type":"mermaid","title":"Production Hybrid RAG Pipeline","diagram":"flowchart LR\n  Q[\"User Query\"] --> R1[\"Vector Search\"]\n  Q --> R2[\"BM25 Keyword Search\"]\n  R1 --> RR[\"Reranker (Top-K)\"]\n  R2 --> RR\n  RR --> P[\"Grounded Prompt\"]\n  P --> LLM[\"Foundation Model\"]\n  LLM --> A[\"Cited Answer\"]"},
      {"id":"ai6-4","type":"widget","widgetId":"rag-pipeline-sim","title":"RAG Chunk & Context Window Simulator","prompt":"Experiment with Chunk Size and Top-K to see the trade-off between context tokens and latency."},
      {"id":"ai6-5","type":"callout","variant":"common_mistake","title":"Common Mistake: Huge Chunks + High Top-K","body":"Stuffing 15 huge chunks into the prompt hurts answer quality (\"lost in the middle\") and spikes latency. Prefer smaller, well-bounded chunks with a reranker."},
      {"id":"ai6-6","type":"source_ref","bookTitle":"AI Engineering","chapterTitle":"Chapter 6: RAG and Agents","startPage":494,"endPage":593}
    ]'::jsonb
  ) RETURNING id INTO l_ai6;

  -- 4. Quizzes for starter lessons
  INSERT INTO public.quiz_questions (user_id, book_id, chapter_id, lesson_id, question, options, correct_index, explanation, difficulty)
  VALUES
    (target_user_id, b_python, ch_py1, l_py1, 'What does 7 // 2 evaluate to in Python 3?', '["3.5","3","4","Error"]'::jsonb, 1, 'Floor division (//) drops the decimal remainder, returning integer 3.', 1),
    (target_user_id, b_python, ch_py1, l_py1, 'Which string syntax cleanly embeds variables inline?', '["f\"Hi {name}\"","s\"Hi {name}\"","\"Hi $name\"","format(Hi name)"]'::jsonb, 0, 'f-strings prefix the string with f and evaluate expressions inside {braces}.', 1),
    (target_user_id, b_python, ch_py1, l_py1, 'In Python, a variable is best thought of as:', '["A fixed-size memory box","A label pointing to an object","A compiled constant","A pointer to disk"]'::jsonb, 1, 'Python variables are references (labels) attached to objects in memory.', 1),
    (target_user_id, b_dsa, ch_dsa3, l_dsa3, 'What is the Big-O complexity of 5n² + 40n + 100?', '["O(n)","O(n log n)","O(n²)","O(5n²)"]'::jsonb, 2, 'Drop constant multipliers and lower-order terms; n² dominates as n grows.', 2),
    (target_user_id, b_dsa, ch_dsa3, l_dsa3, 'Which complexity class grows slowest as n reaches 1,000,000?', '["O(n)","O(log n)","O(n log n)","O(n²)"]'::jsonb, 1, 'O(log n) halves the search space each step (~20 steps for 1 million items).', 2),
    (target_user_id, b_dsa, ch_dsa3, l_dsa3, 'Why do architects prefer Big-O over raw millisecond benchmarks?', '["Big-O is hardware-independent and reveals scaling behavior","Milliseconds cannot be measured in Python","Big-O ignores memory completely","Big-O is always exact for n=5"]'::jsonb, 0, 'Big-O captures growth rate independent of CPU speed or background load.', 2),
    (target_user_id, b_aieng, ch_ai6, l_ai6, 'Why is RAG usually preferred over finetuning for fast-changing company docs?', '["RAG updates knowledge instantly by re-indexing without retraining","Finetuning cannot run on GPUs","RAG eliminates the need for an LLM","RAG has zero latency"]'::jsonb, 0, 'Updating an index takes seconds and provides exact source citations.', 3),
    (target_user_id, b_aieng, ch_ai6, l_ai6, 'Which retrieval strategy typically outperforms naive vector-only search?', '["Hybrid search (BM25 + embeddings) with reranking","Random sampling","Increasing temperature to 2.0","Removing chunking"]'::jsonb, 0, 'Hybrid search captures both exact terms (IDs/acronyms) and semantic meaning.', 3),
    (target_user_id, b_aieng, ch_ai6, l_ai6, 'What is the risk of stuffing too many retrieved chunks into an LLM prompt?', '["Lost-in-the-middle degradation, higher cost, and slower prefill latency","The model becomes deterministic","Vector dimensions shrink","The tokenizer stops working"]'::jsonb, 0, 'Irrelevant context dilutes attention and increases token cost & latency.', 3);

  -- 5. Flashcards for SM-2 Review Queue
  INSERT INTO public.flashcards (user_id, book_id, chapter_id, lesson_id, front, back, hint, tags)
  VALUES
    (target_user_id, b_python, ch_py1, l_py1, 'What is the difference between / and // in Python 3?', '/ always returns a float; // performs floor division returning the whole-number quotient.', 'Single vs double slash', ARRAY['python','basics']),
    (target_user_id, b_dsa, ch_dsa3, l_dsa3, 'How many steps does O(log₂ n) binary search take on 1,000,000 items?', 'About 20 steps (since 2²⁰ ≈ 1,048,576).', 'Powers of 2', ARRAY['dsa','big-o']),
    (target_user_id, b_c, ch_c3, l_c3, 'In C, what do &x and *ptr mean?', '&x gets the memory address of x; *ptr dereferences ptr to access the value at that address.', 'Address-of vs Dereference', ARRAY['c','pointers']),
    (target_user_id, b_ml, ch_ml2, l_ml2, 'How do you spot Overfitting from Train vs. Validation scores?', 'Very high training accuracy combined with noticeably worse validation/test accuracy.', 'Memorized noise', ARRAY['ml','evaluation']),
    (target_user_id, b_dl, ch_dl3, l_dl3, 'What is the role of MaxPooling in a CNN?', 'Downsamples spatial feature maps while keeping the strongest detected features, reducing compute and adding translation invariance.', 'Compress & keep strongest signal', ARRAY['deep-learning','cnn']),
    (target_user_id, b_aieng, ch_ai2, l_ai2, 'Why do we divide QKᵀ by √d_k in Scaled Dot-Product Attention?', 'To stop large dot products from pushing softmax into flat regions with tiny vanishing gradients.', 'Variance stabilization', ARRAY['llms','transformers']),
    (target_user_id, b_aieng, ch_ai6, l_ai6, 'What is Hybrid Search in a production RAG pipeline?', 'Combining lexical keyword search (BM25) with dense vector similarity search, then reranking the top candidates.', 'Keywords + Meaning', ARRAY['ai-engineering','rag']);

  -- 6. Glossary Concepts & Cross-Book Concept Map Links
  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Python Object References', 'python-object-references', 'Variables in Python are labels bound to heap-allocated objects rather than fixed memory slots.', 'Understanding references prevents mutation surprises when passing lists or dicts.', 'foundations', 1, b_python, l_py1)
  RETURNING id INTO c_python;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Big-O Complexity', 'big-o-complexity', 'Upper-bound asymptotic growth rate of an algorithm''s time or space as input size n grows.', 'Critical for scaling backend services, search indices, and transformer attention.', 'foundations', 3, b_dsa, l_dsa3)
  RETURNING id INTO c_bigo;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Pointers & Memory Addresses', 'pointers-memory', 'Variables holding raw RAM addresses, enabling direct memory access and heap allocation.', 'Underpins C/C++ performance, smart pointers, and ML tensor buffers.', 'systems', 2, b_c, l_c3)
  RETURNING id INTO c_pointers;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Bias–Variance Trade-off', 'bias-variance-tradeoff', 'Balance between underfitting (model too simple) and overfitting (memorizing training noise).', 'Guides model selection, regularization, and evaluation in every ML system.', 'core_ml', 3, b_ml, l_ml2)
  RETURNING id INTO c_biasvar;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Convolutional Neural Networks', 'convolutional-neural-networks', 'Neural architectures using sliding spatial filters and pooling to learn visual hierarchies.', 'Foundation of computer vision and multimodal image encoders.', 'deep_learning', 3, b_dl, l_dl3)
  RETURNING id INTO c_cnn;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'Self-Attention & Tokenization', 'self-attention-tokenization', 'Core Transformer mechanism letting every token dynamically weigh context from all other tokens.', 'Scales O(n²) with prompt length, driving inference optimization techniques.', 'ai_engineering', 4, b_aieng, l_ai2)
  RETURNING id INTO c_attn;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'RAG & Agentic Loops', 'rag-agentic-loops', 'Grounding LLMs in private retrieved knowledge and empowering them to invoke tools iteratively.', 'The dominant architecture for reliable business AI applications.', 'ai_engineering', 4, b_aieng, l_ai6)
  RETURNING id INTO c_rag;

  INSERT INTO public.concepts (user_id, name, slug, short_definition, detailed_explanation, category, difficulty, primary_book_id, primary_lesson_id)
  VALUES (target_user_id, 'The 70% Problem', 'the-70-percent-problem', 'AI gets prototypes to 70% fast, while the final 30% requires real software architecture & testing.', 'Defines the difference between vibe coding and production AI-era engineering.', 'ai_engineering', 2, b_vibe, l_vibe3)
  RETURNING id INTO c_70pct;

  INSERT INTO public.concept_links (user_id, source_concept_id, target_concept_id, relationship, note)
  VALUES
    (target_user_id, c_python, c_bigo, 'prerequisite', 'Write clean Python before analyzing algorithmic complexity'),
    (target_user_id, c_python, c_pointers, 'related', 'Python references abstract away raw C memory pointers'),
    (target_user_id, c_bigo, c_attn, 'prerequisite', 'Self-attention scales O(n²) with sequence length'),
    (target_user_id, c_biasvar, c_cnn, 'prerequisite', 'Deep CNNs require regularization & data augmentation to avoid overfitting'),
    (target_user_id, c_cnn, c_attn, 'reinforces', 'Both learn hierarchical representations from raw inputs'),
    (target_user_id, c_attn, c_rag, 'prerequisite', 'Context window & attention limits motivate smart RAG chunking'),
    (target_user_id, c_70pct, c_rag, 'reinforces', 'Production RAG requires disciplined evaluation & architecture beyond prototypes');

  -- 7. Guided Reading Path
  INSERT INTO public.reading_path (user_id, book_id, lesson_id, stage, position, reason)
  VALUES
    (target_user_id, b_python, l_py1, 'foundations', 1, 'Start with quick-win Python fluency'),
    (target_user_id, b_dsa, l_dsa3, 'foundations', 2, 'Build architect-level scaling intuition'),
    (target_user_id, b_ml, l_ml2, 'core_ml', 3, 'Master generalization & overfitting before deep learning'),
    (target_user_id, b_dl, l_dl3, 'deep_learning', 4, 'Understand neural feature extraction & optimizers'),
    (target_user_id, b_vibe, l_vibe3, 'ai_engineering', 5, 'Adopt disciplined AI-era engineering habits'),
    (target_user_id, b_aieng, l_ai2, 'ai_engineering', 6, 'Demystify Transformers, attention & tokenization'),
    (target_user_id, b_aieng, l_ai6, 'ai_engineering', 7, 'Architect production RAG & agent systems'),
    (target_user_id, b_c, l_c3, 'systems', 8, 'Optional systems deep-dive into RAM & pointers');
END;
$$;

-- RPC callable by authenticated users on first login to provision their private starter library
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
END;
$$;

GRANT EXECUTE ON FUNCTION public.seed_my_starter_library() TO authenticated;
