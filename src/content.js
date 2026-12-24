// Every fact shown by the search and by the 3D objects. "stop" is the place in the room.
export const PROJECTS = [
  { stop: 1, title: "U-NAT", lines: ["AI workspace platform with 12 workspaces and a Flutter Android app.", "LLM routing with automatic fallback, a tool-using ReAct agent and document Q&A with citations.", "CI on every pull request.", "Next.js, React, TypeScript, FastAPI, Firestore, Gemini, OpenRouter, Python"] },
  { stop: 2, title: "UPSC Saathi", lines: ["Answers questions from uploaded study PDFs and cites its sources.", "Page-aware chunking, BM25 and Gemini.", "Local test on 26 English, Hindi and Hinglish queries: hybrid search 24, BM25 alone 19. Hybrid search is not enabled on the live site.", "Checks answers for invented citations and misquotes. 2,100+ backend tests pass.", "FastAPI, React, TypeScript, ONNX Runtime, multilingual-e5, Firebase, Docker, Python, RAG"] },
  { stop: 3, title: "NetraX", lines: ["Checks suspicious emails and links and gives an explainable 0-100 risk score and a PDF report.", "F1 score 0.96 for emails and 0.95 for URLs on held-out data.", "260+ automated tests. Row-Level Security per user.", "React, TypeScript, Node.js, FastAPI, scikit-learn, Supabase, PostgreSQL, SQL, Docker, Python"] },
  { stop: 4, title: "Mogha Security", lines: ["Two ESP32 boards turn motion into a camera photo and a phone alert.", "Detects people and animals with YOLO. 190+ automated tests.", "Arduino C++, FreeRTOS, FastAPI, Firestore, React, Kotlin Android app, Python"] },
  { stop: 5, title: "U-NAT S1", lines: ["Experimental, not live. Short QLoRA pilots on Qwen3-4B with Apple MLX.", "500-example English, Hindi and Hinglish dataset.", "The first pilot lowered validation loss from 4.45 to 3.80."] },
  { stop: 5, title: "CNN Image Classification", lines: ["Convolutional neural network with 1.47M parameters and 79% test accuracy on CIFAR-10.", "Python, TensorFlow/Keras"] },
];
export const WORKSPACES = ["Chat", "Coding", "Research", "Library", "Writing", "Planner", "Image Studio", "Vault", "Projects", "Search", "Memory", "Usage"];
export const SKILLS = [
  ["Languages", ["Python", "JavaScript", "TypeScript", "C++", "SQL"]],
  ["Web and APIs", ["React", "Next.js", "Node.js", "FastAPI", "REST APIs"]],
  ["AI and ML", ["scikit-learn", "TensorFlow/Keras", "RAG", "QLoRA"]],
  ["Data and tools", ["PostgreSQL", "Firestore", "Docker", "Git", "GitHub Actions", "Google Cloud"]],
  ["Core CS", ["DSA", "OOP", "DBMS"]],
];
export const AWARDS = [
  ["2nd Place", "DataForge Hackathon", "E-Summit 2026, IIT Roorkee", "https://certificate.givemycertificate.com/c/5d2687bf-50c1-4bc1-96e0-f63865ffe5c9"],
  ["Arcade Legend", "Google Cloud", "400+ labs, 50+ skill badges", "https://www.skills.google/public_profiles/16647a6e-17cf-4be5-bebd-a7c12fdb61fa"],
  ["AI Foundations Associate", "Oracle OCI 2025", "Certificate", "https://catalog-education.oracle.com/ords/certview/sharebadge?id=03F9AC8FBB40C99B81A605DA17FBA76813856499042A86AE1176FCB8E295D5AC"],
  ["5-Day AI Agents Intensive", "Google", "Certificate", "https://www.kaggle.com/certification/badges/shivam2324/105"],
  ["Campus Ambassador", "E-Summit 2026", "", ""],
  ["AgriGenius AI", "Smart India Hackathon", "Cleared the college-level round", ""],
];
