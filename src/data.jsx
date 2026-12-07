/* ============================================================================
   ASRB ICAR CCE 2026 (T-3 & T-4): Information Technology
   Static data used by App.jsx. Edit syllabus, roadmap or exam date here.
   ============================================================================ */

export const STORAGE_KEY = 'asrb_icar_it_2026_v1';
export const PRELIMS_TARGET_ISO = '2027-02-01T00:00:00+05:30';

export const STATUS_LIST = [
  'Not Started',
  'Learning',
  'Practicing',
  'Needs Revision',
  'Revised',
  'Mastered',
];

export const POMODORO_PRESETS = [
  { id: 'sprint', label: '25m Sprint', mins: 25 },
  { id: 'deep', label: '50m Deep Work', mins: 50 },
  { id: 'short', label: '5m Short Break', mins: 5 },
  { id: 'long', label: '15m Long Break', mins: 15 },
];

/* ───────── Syllabus ─────────
  Official ASRB/ICAR syllabus, Centralized Combined Examination 2026.
  Prelims: 4 sections, 100 Qs / 100 Marks, qualifying only.
  Mains: functional-group-specific, 100 Qs / 300 Marks, merit-based. */
export const SYLLABUS_DATA = [
  {
    id: 'pre-1',
    code: 'P1',
    stage: 'prelims',
    shortName: 'P1. Gen Knowledge',
    name: 'Prelims · General Knowledge (25 Qs / 25 Marks)',
    topics: [
      { id: 'p1-1', title: 'Environment Awareness & Its Application to Society' },
      { id: 'p1-2', title: 'National & International Current Events' },
      { id: 'p1-3', title: 'Everyday Science & Scientific Observations (Graduate Level)' },
      { id: 'p1-4', title: 'History of India & Neighbouring Countries' },
      { id: 'p1-5', title: 'Indian Culture & Heritage' },
      { id: 'p1-6', title: 'Geography of India & Neighbouring Countries' },
      { id: 'p1-7', title: 'Economic Science & General Policy' },
      { id: 'p1-8', title: 'Scientific Research & Major Developments' },
    ],
  },
  {
    id: 'pre-2',
    code: 'P2',
    stage: 'prelims',
    shortName: 'P2. Gen English',
    name: 'Prelims · General English (25 Qs / 25 Marks)',
    topics: [
      { id: 'p2-1', title: 'Correct English Usage & Grammar (Error Spotting, Tenses, Voices)' },
      { id: 'p2-2', title: 'Vocabulary (Synonyms, Antonyms, Idioms, One-Word Substitution)' },
      { id: 'p2-3', title: 'Reading Comprehension & Passage Inference' },
      { id: 'p2-4', title: 'Basic Writing Ability, Sentence Rearrangement & Cloze Test' },
    ],
  },
  {
    id: 'pre-3',
    code: 'P3',
    stage: 'prelims',
    shortName: 'P3. Quant Aptitude',
    name: 'Prelims · Quantitative Aptitude (25 Qs / 25 Marks)',
    topics: [
      { id: 'p3-1', title: 'Number System (Whole Numbers, Decimals, Fractions, Number Relationships)' },
      { id: 'p3-2', title: 'Percentage, Ratio & Proportion, Square Roots & Averages' },
      { id: 'p3-3', title: 'Simple & Compound Interest, Profit & Loss, Discount' },
      { id: 'p3-4', title: 'Partnership Business, Mixture & Alligation, Time-Distance-Work' },
      { id: 'p3-5', title: 'Algebra (Basic Algebraic Identities, Elementary Surds, Linear Equation Graphs)' },
      { id: 'p3-6', title: 'Geometry (Triangles & Centres, Congruence, Similarity, Circles, Chords, Subtended Angles & Common Tangents)' },
      { id: 'p3-7', title: 'Mensuration (Quadrilaterals, Polygons, Prisms, Cones, Cylinders, Spheres, Hemispheres, Rectangular Parallelepipeds & Pyramids)' },
      { id: 'p3-8', title: 'Trigonometry (Ratios, Degree/Radian, Identities, Complementary Angles, Heights & Distances)' },
      { id: 'p3-9', title: 'Data Interpretation (Histogram, Frequency Polygon, Bar Diagram, Pie Chart)' },
    ],
  },
  {
    id: 'pre-4',
    code: 'P4',
    stage: 'prelims',
    shortName: 'P4. Gen Agriculture',
    name: 'Prelims · General Agriculture (25 Qs / 25 Marks)',
    topics: [
      { id: 'p4-1', title: 'Agro-Ecosystems, Agronomic Principles, Agro-Meteorology & Dryland Farming' },
      { id: 'p4-2', title: 'Agroforestry, Integrated Farming Systems, Soil Testing & Fertility Management' },
      { id: 'p4-3', title: 'Climate Change & Its Impact on Indian Agriculture' },
      { id: 'p4-4', title: 'Cereals, Pulses, Oilseeds, Forage & Horticultural Crops' },
      { id: 'p4-5', title: 'Plant Breeding, Seed Production, Tissue Culture & Plant Propagation' },
      { id: 'p4-6', title: 'Major Crop Diseases (Rice, Wheat, Maize, Sugarcane, Potato, Citrus, Papaya) & Weed Management' },
      { id: 'p4-7', title: 'Animal Breeding, Cloning, Basic Animal Health, Livestock, Poultry, Duckery & Small Ruminants' },
      { id: 'p4-8', title: 'Beekeeping, Freshwater & Marine Fish Resources' },
      { id: 'p4-9', title: 'Farm Machinery, Agricultural Energy, Ergonomics, Women-Friendly Equipment & Post-Harvest Tech' },
      { id: 'p4-10', title: 'ICT in Agriculture, Agribusiness, Agricultural Price Policy & Crop Insurance' },
      { id: 'p4-11', title: 'Roles of ICAR, NAARM, SAUs, KVKs, NGOs, SHGs, Cooperatives & Indigenous Agri Knowledge' },
      { id: 'p4-12', title: 'Agricultural Policy & Acts: NEP 2020, Seeds Act 1966, PPV&FR Act 2001, Biological Diversity Act 2002 (2023 Amendment), Insecticides Act 1968 & Plant Quarantine Order 2003' },
      { id: 'p4-13', title: 'Agricultural Economics & Systems: Socio-economic aspects, types of farming, factors affecting farming systems, agricultural price policy & crop insurance' },
      { id: 'p4-14', title: 'Agricultural Authorities: National Biodiversity Authority, PPV&FR Authority & Directorate of Plant Protection, Quarantine and Storage (DPPQ&S)' },
      { id: 'p4-15', title: 'International Agricultural Organizations: CIMMYT, IRRI, ICRISAT, IITA, CIAT, IWMI & ICARDA' },
    ],
  },

  /* ───────── Stage 2: IT Mains (10 units) ───────── */
  {
    id: 'm-1',
    code: 'U1',
    stage: 'mains',
    shortName: 'U1. OS Concepts',
    name: 'Unit 1: Operating System Concepts',
    topics: [
      { id: 'm1-1', title: 'OS Fundamentals, Functions, Services & Types (Batch, Time-Sharing, Real-Time, Embedded) · Distributed Operating Systems' },
      { id: 'm1-2', title: 'Process Management: Process States, PCB, CPU Scheduling Algorithms & Threads vs Processes' },
      { id: 'm1-3', title: 'Inter-Process Communication (IPC), Critical Section, Semaphores & Mutual Exclusion' },
      { id: 'm1-4', title: "Deadlocks: Necessary Conditions, Prevention, Avoidance (Banker's Algorithm), Detection & Recovery" },
      { id: 'm1-5', title: 'Memory Management: Swapping, Allocation, Paging, Segmentation, Fragmentation, Virtual Memory & Thrashing' },
      { id: 'm1-6', title: 'File Systems: Files, Directories, Allocation & Access Methods, Security and Protection' },
    ],
  },
  {
    id: 'm-2',
    code: 'U2',
    stage: 'mains',
    shortName: 'U2. Networking',
    name: 'Unit 2: Computer Networking',
    topics: [
      { id: 'm2-1', title: 'Network Types (LAN, MAN, WAN), Network Topologies & Network Management' },
      { id: 'm2-2', title: 'Data Transmission: Guided vs Unguided Media & Switching Techniques' },
      { id: 'm2-3', title: 'OSI 7-Layer Model & TCP/IP Model (Layers, Protocols, MAC vs IP, IPv4 & IPv6)' },
      { id: 'm2-4', title: 'Internet Protocols & Services: HTTP/HTTPS, FTP/SFTP, SMTP/IMAP/POP3, DNS, DHCP, TCP & UDP' },
      { id: 'm2-5', title: 'Cryptography (Symmetric & Asymmetric Encryption) & Data Compression' },
      { id: 'm2-6', title: 'Authentication Mechanisms, Digital Signatures, Digital Certificates & Firewalls' },
    ],
  },
  {
    id: 'm-3',
    code: 'U3',
    stage: 'mains',
    shortName: 'U3. DBMS',
    name: 'Unit 3: Database Management Systems (DBMS)',
    topics: [
      { id: 'm3-1', title: 'DBMS Definition, Features, 3-Schema Architecture, Data Models & ER Modeling' },
      { id: 'm3-2', title: 'Relational Database Structure, Keys (Super, Candidate, Primary, Foreign) & Integrity Constraints' },
      { id: 'm3-3', title: 'Relational Algebra & Relational Calculus' },
      { id: 'm3-4', title: 'Normalization & Functional Dependencies (1NF, 2NF, 3NF, BCNF)' },
      { id: 'm3-5', title: 'SQL & PL/SQL: Queries, Joins (Inner/Left/Right/Full), Subqueries, Views, Procedures & Triggers' },
      { id: 'm3-6', title: 'Transactions (ACID Properties), Concurrency Control, Log-Based Recovery, Backup & Security' },
      { id: 'm3-7', title: 'Query Processing & Optimization: Execution plans, indexing concepts and query-cost basics' },
      { id: 'm3-8', title: 'Distributed Databases: Core concepts, architecture and design' },
    ],
  },
  {
    id: 'm-4',
    code: 'U4',
    stage: 'mains',
    shortName: 'U4. Soft Engg',
    name: 'Unit 4: Software Engineering',
    topics: [
      { id: 'm4-1', title: 'Software Requirements Engineering: Elicitation, Feasibility Analysis & SRS Documentation' },
      { id: 'm4-2', title: 'SDLC Models: Waterfall, Iterative, Spiral, V-Model & Agile Methodologies' },
      { id: 'm4-3', title: 'Software Design Principles: Modularity, Cohesion vs Coupling & Architectural Design' },
      { id: 'm4-4', title: 'Project Scheduling & Estimation: Gantt Charts, PERT & CPM (Critical Path Method)' },
      { id: 'm4-5', title: 'Software Metrics: Lines of Code (LOC), Function Points (FP) & Cyclomatic Complexity' },
      { id: 'm4-6', title: 'Software Testing (Unit, Integration, System, Alpha/Beta, Regression) & Maintenance Types' },
      { id: 'm4-7', title: 'Project and Team Structures, Software Quality Factors, Coding Tools & CASE Tools' },
    ],
  },
  {
    id: 'm-5',
    code: 'U5',
    stage: 'mains',
    shortName: 'U5. DSA & Prog',
    name: 'Unit 5: Data Structures and Programming',
    topics: [
      { id: 'm5-1', title: 'Programming Fundamentals: Character and String Manipulation, Control Structures, Algorithms, Flowcharts & File Management' },
      { id: 'm5-2', title: 'Linear Data Structures: Arrays, Linked Lists, Stacks, Queues (Circular/Priority) & Linear Lists' },
      { id: 'm5-3', title: 'Non-Linear Data Structures: Trees, Binary Search Trees, Heaps & Graphs (BFS/DFS)' },
      { id: 'm5-4', title: 'Algorithms: Searching, Sorting, Divide & Conquer, Greedy, Dynamic Programming & Backtracking' },
      { id: 'm5-5', title: 'C++, Java & Python Fundamentals, Pointers & Dynamic Memory Allocation' },
      { id: 'm5-6', title: 'Object-Oriented Programming (OOP): Classes, Objects, Encapsulation, Inheritance, Polymorphism & Abstraction' },
    ],
  },
  {
    id: 'm-6',
    code: 'U6',
    stage: 'mains',
    shortName: 'U6. Web Dev',
    name: 'Unit 6: Website Development',
    topics: [
      { id: 'm6-1', title: 'Web Technologies Overview, Web Architecture & Client-Server Concepts' },
      { id: 'm6-2', title: 'HTML & HTML5: Document Structure, Semantic Elements, Forms, Multimedia & Modern Web APIs' },
      { id: 'm6-3', title: 'CSS: Syntax, Selectors, Box Model, Flexbox/Grid Layouts & Responsive Web Design' },
      { id: 'm6-4', title: 'JavaScript: Functions, DOM Manipulation, Event Handling, Async Programming & JSON/XML' },
      { id: 'm6-5', title: 'Content Management Systems (CMS): Concepts, Architecture & WordPress, Joomla and Drupal basics' },
      { id: 'm6-6', title: 'Server-Side Web Technologies: .NET, JSP & PHP Fundamentals' },
      { id: 'm6-7', title: 'Web Security & Performance: Core security practices, loading performance and optimization basics' },
    ],
  },
  {
    id: 'm-7',
    code: 'U7',
    stage: 'mains',
    shortName: 'U7. Mobile Dev',
    name: 'Unit 7: Mobile Application Development',
    topics: [
      { id: 'm7-1', title: 'Mobile Operating Systems & Platforms: Android and iOS Architecture' },
      { id: 'm7-2', title: 'Cross-Platform Frameworks: Flutter & React Native Fundamentals' },
      { id: 'm7-3', title: 'Mobile UI/UX Design Principles, Responsive Layouts & Navigation Patterns' },
      { id: 'm7-4', title: 'API Integration: RESTful APIs, JSON Data Exchange & Mobile Data Handling' },
      { id: 'm7-5', title: 'Mobile Application Security: Secure Storage, Authentication & Runtime Permissions' },
      { id: 'm7-6', title: 'Application Lifecycle & Tooling: ADLC, Android Studio, Xcode, IDEs, SDKs, Java, Kotlin & Swift' },
      { id: 'm7-7', title: 'Mobile Multimedia, Graphics, Testing, Debugging, Deployment & Distribution' },
    ],
  },
  {
    id: 'm-8',
    code: 'U8',
    stage: 'mains',
    shortName: 'U8. Server Admin',
    name: 'Unit 8: Linux and Windows Server Administration',
    topics: [
      { id: 'm8-1', title: 'Command-Line Interfaces: Linux Bash Commands, Windows PowerShell & Shell Scripting Basics' },
      { id: 'm8-2', title: 'Server Roles, Installation & Configuration: DNS, DHCP, Web/File Services, Networking & Security' },
      { id: 'm8-3', title: 'User, Group & Access Management (chmod/chown, Active Directory Fundamentals)' },
      { id: 'm8-4', title: 'System Logging, Monitoring, Backup, Recovery, Virtualization, Troubleshooting & Debugging' },
    ],
  },
  {
    id: 'm-9',
    code: 'U9',
    stage: 'mains',
    shortName: 'U9. DB Admin',
    name: 'Unit 9: Database Administration',
    topics: [
      { id: 'm9-1', title: 'Relational vs NoSQL Databases (Document, Key-Value, Column, Graph) & Architectures' },
      { id: 'm9-2', title: 'SQL for Administration: User Roles, Privileges (GRANT/REVOKE), Schema & Storage Management' },
      { id: 'm9-3', title: 'Database Performance Tuning: Indexing Strategies, Query Optimization & Execution Plans' },
      { id: 'm9-4', title: 'DBMS Administration: Installation, Configuration & Platforms (Oracle, MySQL, SQL Server, PostgreSQL)' },
      { id: 'm9-5', title: 'Database Monitoring, Backup/Recovery, Troubleshooting & Operational Maintenance' },
    ],
  },
  {
    id: 'm-10',
    code: 'U10',
    stage: 'mains',
    shortName: 'U10. AI Tech',
    name: 'Unit 10: Artificial Intelligence Technologies',
    topics: [
      { id: 'm10-1', title: 'AI Concepts, Applications, Ethics & Challenges · Supervised, Unsupervised and Reinforcement Learning' },
      { id: 'm10-2', title: 'Deep Learning: Neural Networks, CNN, RNN, LSTM, GRU, Activation Functions & Backpropagation' },
      { id: 'm10-3', title: 'Modern AI Architectures: Transformers & Attention Mechanism' },
      { id: 'm10-4', title: 'Generative AI: Text/Image/Video Generation, LLMs, Workflows, Agents, Applications & Limitations' },
      { id: 'm10-5', title: 'AI Frameworks & Tools: TensorFlow, PyTorch, Keras, NumPy, Pandas, Matplotlib & scikit-learn' },
      { id: 'm10-6', title: 'Model Evaluation: Accuracy, Precision, Recall, F1-score, ROC-AUC & Cross-validation' },
      { id: 'm10-7', title: 'Image Processing & Detection: OpenCV, YOLO and Faster R-CNN fundamentals' },
      { id: 'm10-8', title: 'AI Platforms & Automation: Google AI, AWS AI, Azure AI and AutoML overview' },
      { id: 'm10-9', title: 'Machine-Learning Algorithms: Linear/Logistic Regression, Decision Trees, k-NN, SVM, Naive Bayes, k-Means, Hierarchical Clustering, Random Forest & Gradient Boosting' },
    ],
  },
];

/* ───────── 8-week roadmap (the planner expects exactly 8 weeks) ───────── */
export const INITIAL_SPRINT_WEEKS = [
  {
    id: 'w1',
    weekNum: 'WEEK 01',
    title: 'General Agriculture Basics + OS & Networking Foundations',
    tasks: [
      { id: 'w1-1', stage: 'prelims', text: 'General Agriculture: Agro-Ecosystems, Soil Fertility, Crops & ICAR/KVK Roles', done: false },
      { id: 'w1-2', stage: 'prelims', text: 'Quant & English: Number System, Percentages & Grammar Error Spotting', done: false },
      { id: 'w1-3', stage: 'mains', text: 'Unit 1 (OS): Processes, Scheduling, IPC, Deadlocks & Memory Paging', done: false },
    ],
  },
  {
    id: 'w2',
    weekNum: 'WEEK 02',
    title: 'Agri Acts/Diseases + Networking & DBMS Core',
    tasks: [
      { id: 'w2-1', stage: 'prelims', text: 'General Agriculture: Major Crop Diseases, Animal Husbandry, Seeds/PPV&FR/BD Acts', done: false },
      { id: 'w2-2', stage: 'mains', text: 'Unit 2 (Networking): OSI/TCP-IP, IPv4/IPv6, Protocols, Cryptography & Firewalls', done: false },
      { id: 'w2-3', stage: 'mains', text: 'Unit 3 (DBMS): ER Model, Relational Algebra, 1NF–BCNF Normalization & SQL Joins', done: false },
    ],
  },
  {
    id: 'w3',
    weekNum: 'WEEK 03',
    title: 'Quant Geometry/Algebra + Software Engineering & DSA',
    tasks: [
      { id: 'w3-1', stage: 'prelims', text: 'Quant Aptitude: Algebra, Geometry (Triangles/Circles) & Mensuration Formulas', done: false },
      { id: 'w3-2', stage: 'prelims', text: 'General Knowledge: Indian History, Culture, Geography & Environment Awareness', done: false },
      { id: 'w3-3', stage: 'mains', text: 'Unit 4 (Software Engineering): SDLC, SRS, PERT/CPM, LOC/FP Metrics & Testing', done: false },
    ],
  },
  {
    id: 'w4',
    weekNum: 'WEEK 04',
    title: 'Prelims Trigonometry/DI + DSA & OOP Mastery',
    tasks: [
      { id: 'w4-1', stage: 'prelims', text: 'Quant Aptitude: Trigonometry, Heights & Distances, Bar/Pie Data Interpretation', done: false },
      { id: 'w4-2', stage: 'prelims', text: 'General English: Reading Comprehension, Idioms & Cloze Test Drills', done: false },
      { id: 'w4-3', stage: 'mains', text: 'Unit 5 (DSA & Programming): Trees, Heaps, Graphs, DP, C++/Java/Python & OOP', done: false },
    ],
  },
  {
    id: 'w5',
    weekNum: 'WEEK 05',
    title: 'Applied IT Mains: Web Dev, Mobile Dev & Prelims Speed',
    tasks: [
      { id: 'w5-1', stage: 'mains', text: 'Unit 6 (Web Dev): HTML5, CSS Flexbox/Grid, JS DOM/Async, CMS & .NET/JSP/PHP', done: false },
      { id: 'w5-2', stage: 'mains', text: 'Unit 7 (Mobile Dev): Android/iOS, Flutter/React Native, REST APIs & Security', done: false },
      { id: 'w5-3', stage: 'prelims', text: 'Timed 60-Min Prelims Sectional Drills (Quant + General Agriculture)', done: false },
    ],
  },
  {
    id: 'w6',
    weekNum: 'WEEK 06',
    title: 'Server Admin, DBA & AI Technologies + Current Affairs',
    tasks: [
      { id: 'w6-1', stage: 'mains', text: 'Unit 8 (Linux/Windows Admin): Bash/PowerShell, DNS/DHCP, chmod/AD & Backups', done: false },
      { id: 'w6-2', stage: 'mains', text: 'Unit 9 (DBA) & Unit 10 (AI): NoSQL, Tuning, Transformers, LLMs, TensorFlow/PyTorch', done: false },
      { id: 'w6-3', stage: 'prelims', text: 'General Knowledge: National/International Current Events & Scientific Research', done: false },
    ],
  },
  {
    id: 'w7',
    weekNum: 'WEEK 07',
    title: 'Full-Length Prelims (+1/−0.25) & IT Mains (+3/−1) Mocks',
    tasks: [
      { id: 'w7-1', stage: 'prelims', text: 'Attempt 3 full-length Prelims CBT mocks (100 questions / 60 minutes); set a personal practice target, not an assumed cutoff', done: false },
      { id: 'w7-2', stage: 'mains', text: 'Attempt 2 Full-Length IT Mains CBT Mocks (100 Qs / 120m) — Control −1 Penalty', done: false },
      { id: 'w7-3', stage: 'mains', text: 'Log all weak areas in Mock Lab and revise marked topics in Syllabus Tracker', done: false },
    ],
  },
  {
    id: 'w8',
    weekNum: 'WEEK 08',
    title: 'Final Revision Sprint · Prelims tentatively February 2027',
    tasks: [
      { id: 'w8-1', stage: 'prelims', text: 'Rapid Revision: General Agriculture Notes, Agri Acts & Quant Shortcut Formulas', done: false },
      { id: 'w8-2', stage: 'mains', text: 'Rapid revision: core IT Mains topics (SQL, OS, Networking, AI, Linux)', done: false },
      { id: 'w8-3', stage: 'prelims', text: 'Take final timed mocks; check ASRB for the exact Prelims date, Mains schedule and admit-card updates', done: false },
    ],
  },
];

