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
  { title: "Programming languages", skills: ["Java", "C", "Python", "JavaScript", "TypeScript"] },
  { title: "Backend", skills: ["REST API design", "FastAPI", "Node.js", "Express.js"] },
  { title: "Frontend", skills: ["React.js", "HTML", "CSS", "Vite"] },
  { title: "Databases", skills: ["SQL", "PostgreSQL", "SQLite", "DuckDB", "Prisma ORM", "Supabase", "Relational database design"] },
  { title: "AI and language models", skills: ["LangChain", "LangGraph", "RAG", "FAISS", "Hugging Face embeddings", "LLM integration"] },
  { title: "Security", skills: ["Authentication", "TOTP-based 2FA", "Password hashing", "Session management"] },
  { title: "Data processing", skills: ["Pandas", "Parquet"] },
  { title: "Development tools", skills: ["Git", "GitHub", "Linux", "VS Code", "Figma", "Docker"] },
  { title: "AI tools", skills: ["Google Antigravity", "GitHub Copilot", "ChatGPT", "Claude", "Google Gemini"] },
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

/** Projects shown on the résumé. Their wording comes from projects.ts. */
export const RESUME_PROJECTS = ["globeradio", "medix-ai", "nyc-taxi-insight-agent"];
