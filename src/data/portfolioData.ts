export const portfolioData = {
  name: "SHIVAM DEEP",
  title: "SOFTWARE DEVELOPER ENGINEER",
  summary: "B.Tech Computer Science student at Quantum University (AI & ML) who ships end-to-end software. Built and deployed NetraX, an agentic email-threat investigation platform: React + Node.js + FastAPI, a trained classifier with F1 0.961, and 264 automated tests. 2nd place at E-Summit 2026, IIT Roorkee. Strong in DSA, cloud (Google Cloud Arcade Legend) and AI/ML integration, and looking for SDE roles.",
  contact: {
    email: "shivammogha73@gmail.com",
    location: "Roorkee, Uttarakhand, India",
    linkedin: "https://www.linkedin.com/in/shivam-deep-2499102aa",
    github: "https://github.com/shivam-24-deep",
    leetcode: "https://leetcode.com/shivam-24-deep",
  },
  experience: [
    {
      role: "Builder - NetraX (Smart India Hackathon 2026)",
      company: "SIH26106 · AICTE Cyber Security Cell problem statement",
      date: "2026",
      description: "Designed and deployed an agentic email-forensics platform: header forensics (SPF/DKIM/DMARC, spoofing, homoglyph domains), URL analysis, threat-intel and geolocation adapters, and a deterministic 0-100 risk engine. Trained the email content classifier (F1 0.961) and backed it with 264 automated tests.",
    },
    {
      role: "Hackathon Winner (2nd Place)",
      company: "E-Summit 2026, IIT Roorkee",
      date: "2026",
      description: "Secured 2nd position globally in a 24-hour innovation hackathon. Developed production-ready AI systems including a RAG Integrity Auditor and long-context compression tools.",
    },
    {
      role: "Campus Ambassador",
      company: "E-Cell, IIT Roorkee",
      date: "2025 - 2026",
      description: "Represented India's premier entrepreneurship summit. Led cross-functional initiatives to drive student engagement and managed campus-wide tech events.",
    },
    {
      role: "Google Cloud Arcade Legend",
      company: "Google Cloud",
      date: "2025",
      description: "Achieved the highest 'Legend' tier by completing 400+ hands-on cloud labs. Mastered cloud architecture, DevOps, and AI services on GCP.",
    }
  ],
  education: [
    {
      degree: "B.Tech in Computer Science and Engineering",
      school: "Quantum University",
      date: "2024 - 2028",
      performance: "CGPA: 7.7 | Specialization: AI & ML"
    }
  ],
  skills: {
    technical: ["Python", "TypeScript", "JavaScript", "C++", "SQL", "C", "React", "Node.js", "FastAPI", "HTML/CSS", "Data Structures & Algorithms", "TensorFlow", "Scikit-learn"],
    tools: ["Docker", "Google Cloud Platform", "Microsoft Azure", "Supabase", "Vercel", "Render", "Git/GitHub", "MySQL", "REST APIs"],
  },
  projects: [
    {
      title: "NetraX",
      category: "Full-Stack AI / Cybersecurity",
      description: "Agentic email-threat investigation platform built for Smart India Hackathon 2026 (SIH26106). An orchestrator decides which forensic tools each email needs, then a deterministic, fully explainable risk engine scores it 0-100 with every finding traced to its evidence. Deployed with per-user Google sign-in and Gmail auto-detect.",
      highlights: [
        "Email content classifier (LinearSVM, SpamAssassin corpus): F1 0.961, ROC-AUC 0.998 on a held-out test set",
        "Header forensics: SPF/DKIM/DMARC, display-name spoofing, homoglyph and typosquat domains, Received-chain analysis",
        "264 automated tests passing: 193 Node (backend), 34 pytest (ML), 37 Vitest (frontend)",
        "Deployed: React frontend on Vercel, Node API and FastAPI ML service on Render",
      ],
      tech: ["React", "TypeScript", "Node.js", "Python", "FastAPI", "scikit-learn", "Supabase", "Tailwind CSS"],
      link: "https://github.com/shivam-24-deep/NetraX",
      demo: "https://netra-x-chi.vercel.app",
      image: "/images/netrax.png"
    },
    {
      title: "U-NAT",
      category: "Full-Stack AI Operating System",
      description: "Multi-workspace AI assistant: chat, coding, research, writing, planning, image generation and document Q&A in one product, on web (Next.js) and a native Flutter mobile client. Live in production at u-nat.me.",
      highlights: [
        "Multi-model routing across Gemini, OpenRouter and local Ollama per workspace, with automatic fallback",
        "Tool-using ReAct reasoning agent, plus PDF Q&A with local embeddings (fastembed) and citations",
        "Voice mode with Deepgram speech-to-text and ElevenLabs text-to-speech",
        "FastAPI backend (~55 endpoints), MongoDB with SQLite fallback, Firebase auth; deployed on Vercel and Render",
      ],
      tech: ["Next.js", "React", "FastAPI", "Python", "MongoDB", "Flutter", "Firebase", "Gemini API"],
      demo: "https://www.u-nat.me",
      image: "/images/unat.png"
    },
    {
      title: "Decision Tree Implementation",
      category: "AI / ML Project",
      description: "Decision tree classifier built with scikit-learn on the Iris dataset, with feature-importance analysis.",
      tech: ["Python", "Scikit-learn", "Pandas", "NumPy"],
      link: "https://github.com/shivam-24-deep/decision-tree-implementation",
      image: "/images/decision_tree.png"
    },
    {
      title: "CNN Image Classification",
      category: "AI / ML Project",
      description: "High-performance neural network designed for visual recognition. Implemented custom layers and pooling strategies to reach 79% accuracy on CIFAR-10.",
      tech: ["Python", "TensorFlow", "Keras", "NumPy", "Matplotlib"],
      link: "https://github.com/shivam-24-deep/cnn-image-classification",
      image: "/images/cnn_classification.png"
    },
    {
      title: "Speech-to-Text Tool",
      category: "AI / ML Project",
      description: "Speech-to-text transcription tool with both a GUI and a CLI, using a multi-engine backend.",
      tech: ["Python", "Google Speech API", "Tkinter"],
      link: "https://github.com/shivam-24-deep/speech-to-text-tool",
      image: "/images/speech_to_text.png"
    },
    {
      title: "Movie Recommendation System",
      category: "AI / ML Project",
      description: "Recommender using collaborative filtering and matrix factorization.",
      tech: ["Python", "Scikit-learn", "Pandas", "Jupyter"],
      link: "https://github.com/shivam-24-deep/movie-recommendation-system",
      image: "/images/movie_recommendation.png"
    },
    {
      title: "Sentiment Analysis (NLP)",
      category: "AI / ML Project",
      description: "Text sentiment classifier using TF-IDF vectorization and logistic regression.",
      tech: ["Python", "Scikit-learn", "TF-IDF", "Jupyter"],
      link: "https://github.com/shivam-24-deep/sentiment-analysis-nlp",
      image: "/images/sentiment_analysis.png"
    }
  ] as Array<{
    title: string;
    category: string;
    description: string;
    highlights?: string[];
    tech: string[];
    link?: string;
    demo?: string;
    image: string;
  }>,
  whatIDo: [
    {
      title: "SOFTWARE ENGINEERING",
      description: "Building reliable full-stack software with strong DSA fundamentals: typed React frontends, Node/Python APIs, auth, tests and deployment.",
      skills: ["React", "TypeScript", "Node.js", "FastAPI", "Supabase", "C++", "DSA", "SQL"]
    },
    {
      title: "AI / ML INTEGRATION",
      description: "Training and shipping ML that solves real problems: NLP classifiers, agentic pipelines, RAG and computer vision, with honest evaluation.",
      skills: ["scikit-learn", "TensorFlow", "NLP", "Agentic AI", "RAG", "YOLO", "Cloud AI"]
    }
  ],
  achievements: [
    {
      title: "2nd Place Winner – E-Summit 2026",
      issuer: "IIT Roorkee",
      status: "2ND PLACE",
      link: "https://certificate.givemycertificate.com/c/5d2687bf-50c1-4bc1-96e0-f63865ffe5c9",
      description: "Secured 2nd position in 24-hour innovation hackathon."
    }
  ],
  certifications: {
    google: [
      {
        title: "Arcade Legend Tier",
        issuer: "Google Cloud",
        status: "LEGEND TIER",
        link: "https://www.skills.google/public_profiles/16647a6e-17cf-4be5-bebd-a7c12fdb61fa",
        description: "400+ labs, 50+ skill badges"
      },
      {
        title: "5-Day AI Agents Intensive Task",
        issuer: "Google",
        status: "COMPLETED",
        link: "https://www.kaggle.com/certification/badges/shivam2324/105",
        description: "AI Agents development with Google AI"
      }
    ],
    oracle: [
      {
        title: "OCI 2025 AI Foundations Associate",
        issuer: "Oracle",
        status: "VERIFIED",
        link: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=03F9AC8FBB40C99B81A605DA17FBA76813856499042A86AE1176FCB8E295D5AC",
        description: "Cloud AI Infrastructure and ML fundamentals"
      }
    ],
    microsoft: [
      {
        title: "Career Essentials in Generative AI",
        issuer: "Microsoft & LinkedIn",
        status: "VERIFIED",
        link: "https://www.linkedin.com/learning/certificates/b9f8b859fd71e167ac99f83c1e946ddff5e4ab5497ed9d8f12f3e21794a2ea2a?trk=share_certificate",
        description: "Generative AI applications and ethics"
      }
    ]
  }
};
