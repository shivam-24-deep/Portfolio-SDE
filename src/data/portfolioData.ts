export const portfolioData = {
  name: "SHIVAM DEEP",
  title: "SOFTWARE DEVELOPER ENGINEER",
  summary: "Aspiring Software Development Engineer (SDE) and B.Tech Computer Science student at Quantum University. Passionate about building robust, scalable software and specialized in AI/ML integration. Proven problem-solver with a track record of success in high-pressure hackathons, including a 2nd place finish at IIT Roorkee. Focused on mastering Data Structures, Algorithms, and Cloud Systems to deliver high-impact engineering solutions.",
  contact: {
    email: "shivammogha73@gmail.com",
    location: "Roorkee, Uttarakhand, India",
    linkedin: "https://www.linkedin.com/in/shivam-deep-2499102aa",
    github: "https://github.com/shivam-24-deep",
    leetcode: "https://leetcode.com/shivam-24-deep",
  },
  experience: [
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
    technical: ["Python", "C++", "SQL", "C", "HTML/CSS", "Data Structures & Algorithms", "TensorFlow", "Scikit-learn"],
    tools: ["Docker", "Google Cloud Platform", "Microsoft Azure", "Git/GitHub", "MySQL", "REST APIs"],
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
      title: "Decision Tree Implementation",
      category: "AI / ML Project",
      description: "End-to-end implementation of a supervised learning model. Optimized for classification accuracy and feature importance analysis using standard datasets.",
      tech: ["Python", "Scikit-learn", "Pandas", "NumPy"],
      link: "https://github.com/shivam-24-deep",
      image: "/images/decision_tree.png"
    },
    {
      title: "CNN Image Classification",
      category: "AI / ML Project",
      description: "High-performance neural network designed for visual recognition. Implemented custom layers and pooling strategies to achieve 79% accuracy.",
      tech: ["Python", "TensorFlow", "Keras", "NumPy", "Matplotlib"],
      link: "https://github.com/shivam-24-deep/CNN-Image-Classification",
      image: "/images/cnn_classification.png"
    },
    {
      title: "Speech-to-Text Tool",
      category: "AI / ML Project",
      description: "A real-time transcription utility featuring a multi-engine backend and a responsive GUI.",
      tech: ["Python", "Google Speech API", "Tkinter"],
      link: "https://github.com/shivam-24-deep",
      image: "/images/speech_to_text.png"
    }
  ] as Array<{
    title: string;
    category: string;
    description: string;
    highlights?: string[];
    tech: string[];
    link: string;
    demo?: string;
    image: string;
  }>,
  whatIDo: [
    {
      title: "SOFTWARE ENGINEERING",
      description: "Building reliable and efficient software using modern design patterns and strong DSA fundamentals.",
      skills: ["C++", "Python", "DSA", "System Design", "SQL"]
    },
    {
      title: "AI / ML INTEGRATION",
      description: "Developing intelligent systems that leverage LLMs, RAG, and Computer Vision to solve real-world problems.",
      skills: ["TensorFlow", "RAG", "Prompt Engineering", "Cloud AI", "NLP"]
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
