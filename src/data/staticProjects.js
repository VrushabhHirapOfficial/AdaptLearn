export const staticProjects = [
      {
            category: 'Frontend',
            projects: [
                  {
                        title: 'Modern Portfolio Builder',
                        useCase: 'A sleek, customizable portfolio for developers to showcase their work with dark mode support.',
                        flow: 'User edits profile data -> UI updates live -> Sections for experience, skills, and projects -> Optimized for SEO.',
                        techStack: ['React', 'Framer Motion', 'Tailwind CSS', 'Lucide React'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Auto-fetch GitHub repos', 'Contact form with EmailJS']
                  },
                  {
                        title: 'Real-time Crypto Tracker',
                        useCase: 'A live dashboard to track cryptocurrency prices and portfolio performance.',
                        flow: 'WebSocket connection to price feed -> State updates in real-time -> Charts visualize price history.',
                        techStack: ['React', 'Recharts', 'Tailwind CSS', 'WebSockets'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Price alerts', 'Support for multiple currencies']
                  },
                  {
                        title: 'SaaS Dashboard Analytics',
                        useCase: 'A comprehensive dashboard for business owners to track KPIs and user growth.',
                        flow: 'Mock API fetches data -> Recharts renders growth trends -> Sidebar navigation -> Responsive grid layout.',
                        techStack: ['React', 'Recharts', 'Custom Hooks', 'Tailwind CSS'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Real-time WebSockets', 'Dark/Light mode persistence']
                  },
                  {
                        title: 'E-commerce UI Library',
                        useCase: 'A reusable component library for e-commerce sites, including product cards and cart logic.',
                        flow: 'Components developed in isolation -> State managed with Context API -> Complex animations for transitions.',
                        techStack: ['React', 'Context API', 'Framer Motion', 'Tailwind CSS'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Publish to NPM', 'A/B testing components']
                  },
                  {
                        title: 'Infinite Scroll Social Feed',
                        useCase: 'A high-performance social media feed with lazy loading and virtualized lists.',
                        flow: 'Paginated API calls -> Intersectional Observer triggers fetches -> Virtual list renders only visible items.',
                        techStack: ['React', 'React Query', 'Intersection Observer', 'CSS Grid'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Optimistic UI updates', 'Offline mode with Service Workers']
                  }
            ]
      },
      {
            category: 'Backend',
            projects: [
                  {
                        title: 'RESTful Task API',
                        useCase: 'A clean and efficient API for managing tasks and reminders.',
                        flow: 'Endpoint handles CRUD -> Data validated with middleware -> Stored in local DB -> Error handling included.',
                        techStack: ['Node.js', 'Express', 'JWT', 'Firebase'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Add data caching', 'Documentation with Swagger']
                  },
                  {
                        title: 'Real-time Chat Server',
                        useCase: 'A high-performance backend for instant messaging with multiple rooms.',
                        flow: 'Socket.io maintains connections -> Messages broadcasted to rooms -> Typing indicators sync -> History persisted.',
                        techStack: ['Node.js', 'Socket.io', 'Express', 'NoSQL'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Media file uploads', 'Seen message receipts']
                  },
                  {
                        title: 'Scalable Microservices Gateway',
                        useCase: 'A centralized entry point for a microservices architecture handling auth and routing.',
                        flow: 'Request enters gateway -> JWT validation -> Rate limiting applied -> Forwarded to specific microservice.',
                        techStack: ['Node.js', 'Express', 'Redis', 'Docker'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Service discovery integration', 'Circuit breaker pattern']
                  },
                  {
                        title: 'Serverless Image Processor',
                        useCase: 'Automatically resize and optimize images uploaded to cloud storage.',
                        flow: 'Image upload triggers event -> Lambda function executes -> Sharp library processes image -> Saved to bucket.',
                        techStack: ['Node.js', 'AWS Lambda', 'S3 Bucket', 'Sharp'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Watermarking', 'Automatic facial cropping with AI']
                  }
            ]
      },
      {
            category: 'AI / ML',
            projects: [
                  {
                        title: 'Simple Sentiment Analyzer',
                        useCase: 'Categorizes text input as positive, negative, or neutral for customer reviews.',
                        flow: 'Text submission -> Pre-processing -> Model inference -> Results visualized with confidence scores.',
                        techStack: ['Python', 'NLTK', 'Flask', 'React'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Real-time Twitter feed analysis', 'Support for multiple languages']
                  },
                  {
                        title: 'Smart Content Summarizer',
                        useCase: 'Tool that takes long articles and generates concise executive summaries.',
                        flow: 'Text input -> AI model processes content -> Summaries generated -> Highlights key technical terms.',
                        techStack: ['React', 'Gemini API', 'Tailwind CSS'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Support for PDF uploads', 'Voice-to-text input']
                  },
                  {
                        title: 'Behavioral Analytics Engine',
                        useCase: 'Predicting user churn based on interaction patterns on a learning platform.',
                        flow: 'Logs collected -> Features extracted -> Model predicts churn risk -> Dashboard visualizes high-risk users.',
                        techStack: ['Python', 'Scikit-Learn', 'Pandas', 'Matplotlib'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Automated re-engagement emails', 'Deep learning model integration']
                  },
                  {
                        title: 'Face Mask Detector',
                        useCase: 'A real-time computer vision system to detect if people are wearing masks correctly.',
                        flow: 'Camera stream input -> Object detection (YOLOv5) -> Bounding boxes with labels -> Sound alert on violation.',
                        techStack: ['Python', 'OpenCV', 'PyTorch', 'Cuda'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Deploy to edge device (Jetson Nano)', 'Low-light optimization']
                  }
            ]
      },
      {
            category: 'Data Science',
            projects: [
                  {
                        title: 'Stock Market Predictor',
                        useCase: 'Predicting future stock prices based on historical data trends and news sentiment.',
                        flow: 'Data gathered from APIs -> Feature engineering -> Model training (LSTM) -> Prediction visualization.',
                        techStack: ['Python', 'Pandas', 'TensorFlow', 'Plotly'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Sentiment analysis from Twitter', 'Live trading bot integration']
                  },
                  {
                        title: 'Customer Segmentation Web Tool',
                        useCase: 'A web app that segments customers into clusters based on purchase history.',
                        flow: 'Dataset upload -> K-Means clustering -> Clusters visualized in 3D -> Individual customer labels.',
                        techStack: ['Python', 'Sklearn', 'Streamlit', 'Plotly'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Dynamic cluster count selection', 'Export segment reports']
                  },
                  {
                        title: 'Housing Price Analytics',
                        useCase: 'Exploratory data analysis and regression to predict property values in a city.',
                        flow: 'Clean raw dataset -> Multi-variate analysis -> Regression model -> Dashboard for price prediction.',
                        techStack: ['Python', 'Seaborn', 'Scikit-Learn', 'Jupyter'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Integrate Maps API for location heatmaps', 'Web scraper for live listings']
                  }
            ]
      },
      {
            category: 'Mobile',
            projects: [
                  {
                        title: 'Fitness Tracker App',
                        useCase: 'Track daily steps, calories, and workouts with a beautiful UI.',
                        flow: 'Sensor integration -> Data stored in SQLite -> Charts display weekly progress -> Goal notifications.',
                        techStack: ['React Native', 'Expo', 'SQLite', 'Reanimated'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Integration with Apple Health/Google Fit', 'Social sharing']
                  },
                  {
                        title: 'Recipe & Grocery Manager',
                        useCase: 'Search for recipes and automatically add ingredients to a shared grocery list.',
                        flow: 'Nutritional API fetch -> Local caching -> Real-time list sync -> Offline support.',
                        techStack: ['Flutter', 'Firebase Auth', 'Firestore', 'Provider'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['AI recipe generator from leftovers', 'Unit converter']
                  }
            ]
      },
      {
            category: 'Cybersecurity',
            projects: [
                  {
                        title: 'Network Vulnerability Scanner',
                        useCase: 'Scan local networks for open ports and known service vulnerabilities.',
                        flow: 'Port scanning (Nmap) -> Service fingerprinting -> Vulnerability DB lookup -> PDF report generation.',
                        techStack: ['Python', 'Nmap', 'Socket', 'ReportLab'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Web UI for results', 'Concurrent scanning with Multiprocessing']
                  },
                  {
                        title: 'Malware Sandbox Explorer',
                        useCase: 'Safely execute suspicious files and monitor their behavioral changes to the OS.',
                        flow: 'Isolated environment (VM) -> Process monitoring -> File system hook -> Registry changes log.',
                        techStack: ['Python', 'Cuckoo Sandbox', 'VirtualBox', 'WinApi'],
                        difficulty: 'Advanced',
                        stretchGoals: ['YARA rule integration', 'Automated screenshotting of execution']
                  }
            ]
      },
      {
            category: 'Computer Science',
            projects: [
                  {
                        title: 'Binary Search Tree Visualizer',
                        useCase: 'An educational tool to visualize BST operations like insertion, deletion, and traversal.',
                        flow: 'User enters a value -> Node is added with animation -> Balancing logic (AVL) triggered if enabled.',
                        techStack: ['React', 'SVG API', 'Framer Motion'],
                        difficulty: 'Beginner',
                        stretchGoals: ['Heap and Graph visualization', 'Interactive quiz mode']
                  },
                  {
                        title: 'Visual Algorithm Simulator',
                        useCase: 'Help students visualize complex data structures like Graphs and Trees.',
                        flow: 'User picks an algorithm -> Animation plays step-by-step -> Space/Time complexity updated live.',
                        techStack: ['React', 'Framer Motion', 'Canvas API'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Custom input data', 'Community algorithm sharing']
                  },
                  {
                        title: 'Custom Programming Language',
                        useCase: 'Creating a simple toy language with basic arithmetic and loops.',
                        flow: 'Source code input -> Lexical analysis (tokenizing) -> Parsing (AST) -> Execution/Interpreting.',
                        techStack: ['JavaScript', 'PEG.js', 'Recursion'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Compilation to WebAssembly', 'IDE integration']
                  }
            ]
      },
      {
            category: 'Architecture',
            projects: [
                  {
                        title: 'Distributed Caching Layer',
                        useCase: 'Improve application performance by implementing a cache between API and DB.',
                        flow: 'Request check cache -> Cache hit: return early -> Cache miss: fetch from DB and populate cache.',
                        techStack: ['Redis', 'Node.js', 'PostgreSQL'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Cache eviction policies', 'Write-through vs Write-back implementation']
                  },
                  {
                        title: 'Event-Driven Notification System',
                        useCase: 'A scalable system to send real-time notifications via email, SMS, and push.',
                        flow: 'Event published to broker -> Consumer processes event -> Notification sent via provider API.',
                        techStack: ['RabbitMQ', 'Go', 'AWS Lambda'],
                        difficulty: 'Intermediate',
                        stretchGoals: ['Retry logic with backoff', 'Multi-channel aggregation']
                  },
                  {
                        title: 'Financial Transaction Engine',
                        useCase: 'A robust system for processing and reconciling financial records with audit trails.',
                        flow: 'Transactions queued for processing -> Double-entry logging -> Balance validation -> Error reconciliation flow.',
                        techStack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis'],
                        difficulty: 'Advanced',
                        stretchGoals: ['Microservices architecture', 'Real-time fraud detection']
                  }
            ]
      }
];
