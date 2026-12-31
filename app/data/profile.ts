import type { SkillGroup } from "../types/portfolio";

// Source: Sujith's résumé. The phone number is deliberately left out of the public site.
export const PROFILE = {
  name: "Y Sri Sai Sujith",
  headline: "Computer science student building backend and AI software",
  objective: "Computer Science and Engineering undergraduate working on backend engineering, full-stack development and AI-driven applications. I aim to build efficient, scalable and intelligent software.",
  github: "https://github.com/ysujith728",
  linkedin: "https://www.linkedin.com/in/sri-sai-sujith-yalahmanchi-3bb826217",
  interests: ["Backend and full-stack software engineering", "Artificial intelligence and large language model applications"],
  languages: ["English (professional)", "Telugu (native)", "Hindi (conversational)"],
};

export const EDUCATION = [
  { place: "Amrita Vishwa Vidyapeetham, Coimbatore", course: "B.Tech in Computer Science and Engineering", when: "2024 – 2028", score: "CGPA 9.23/10" },
  { place: "Sri Chaitanya College", course: "Class XII, Board of Intermediate Education, Andhra Pradesh", when: "2024", score: "96.2%" },
  { place: "Dr. KKR Gowtham International School", course: "Class X, Central Board of Secondary Education", when: "2022", score: "96.2%" },
];

export const EXPERIENCE = [{
  role: "Mentored software development",
  when: "January 2026 – May 2026",
  points: [
    "Worked under the mentorship of an industry software engineer on full-stack and backend projects using React, TypeScript, PostgreSQL and REST APIs.",
    "Contributed to database design, API integration, application architecture and development workflows.",
    "Applied software engineering practices and Git-based collaboration while building and improving features.",
  ],
}];

export const SKILLS: SkillGroup[] = [
  { title: "Programming languages", skills: ["Java", "C", "Python", "JavaScript", "TypeScript"], projects: ["orbit-edge-x", "axiom", "lightup"] },
  { title: "Backend", skills: ["REST API design", "FastAPI", "Node.js", "Express.js"], projects: ["nyc-taxi-insight-agent", "globeradio"] },
  { title: "Frontend", skills: ["React.js", "HTML", "CSS", "Vite"], projects: ["orbit-edge-x", "sciverify"] },
  { title: "Databases", skills: ["SQL", "PostgreSQL", "SQLite", "DuckDB", "Prisma ORM", "Supabase", "Relational database design"], projects: ["nyc-taxi-insight-agent", "globeradio"] },
  { title: "AI and language models", skills: ["LangChain", "LangGraph", "RAG", "FAISS", "Hugging Face embeddings", "LLM integration"], projects: ["nyc-taxi-insight-agent", "saferoute-cds", "groq-chatbot-rag"] },
  { title: "Security", skills: ["Authentication", "TOTP-based 2FA", "Password hashing", "Session management"], projects: ["orbit-edge-x"] },
  { title: "Data processing", skills: ["Pandas", "Parquet"], projects: ["nyc-taxi-insight-agent", "netguard"] },
  { title: "Development tools", skills: ["Git", "GitHub", "Linux", "VS Code", "Figma", "Docker"], projects: ["orbit-edge-x"] },
  { title: "AI tools", skills: ["Google Antigravity", "GitHub Copilot", "ChatGPT", "Claude", "Google Gemini"], projects: [] },
];

export const CERTIFICATIONS = [
  { name: "AI Upskilling Certificate: Hands-On Development from Model to App", issuer: "Qualcomm", when: "October 2026" },
  { name: "Natural Language Processing on Google Cloud", issuer: "Google", when: "September 2026" },
  { name: "Introduction to Generative AI", issuer: "Google", when: "August 2026" },
];

export const COURSES = [
  { name: "Supervised Machine Learning: Regression and Classification", issuer: "DeepLearning.AI", when: "November 2025" },
  { name: "Advanced Learning Algorithms", issuer: "DeepLearning.AI", when: "November 2025" },
  { name: "Unsupervised Learning, Recommenders, Reinforcement Learning", issuer: "Stanford University", when: "November 2025" },
];

export const AWARDS = [{ name: "Top 500, Amazon ML Challenge", when: "2026" }];

/** Project wording for the résumé view, limited to work the repositories support. */
export const RESUME_PROJECTS = [
  { id: "globeradio", points: [
    "Worked in a team on a full-stack radio app with a React and TypeScript frontend, a Node.js and Express backend and Prisma ORM.",
    "Designed the listening-session model and built the REST endpoints that record and summarise listening history.",
    "Connected session tracking to the player and replaced placeholder dashboard figures with real data.",
  ] },
  { id: "medix-ai", points: [
    "Worked in a team on an AI-powered medical learning platform that connects Google’s Gemini 2.5 Flash to an Express REST API.",
    "The platform includes adaptive quizzes and a 3D anatomy viewer, with profiles and study history stored in Supabase PostgreSQL through Prisma.",
  ] },
  { id: "nyc-taxi-insight-agent", points: [
    "Built a multi-tool backend with a team that answers natural-language questions about NYC taxi trip data.",
    "Used DuckDB and SQL to query Parquet datasets, with a guard that accepts read queries only.",
    "Developed the FastAPI and Pydantic endpoints, with logging and an evaluation script.",
  ] },
];
