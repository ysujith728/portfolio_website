import { PROJECTS } from "../data/projects";
import { AWARDS, CERTIFICATIONS, COURSES, EDUCATION, EXPERIENCE, PROFILE, SKILLS } from "../data/profile";
import { CONTACT_EMAIL } from "../data/contact";
import type { DestinationId } from "../types/agent";

export interface Answer { text: string; section?: DestinationId; projectId?: string; action?: string }

const words = (text: string): string[] => text.toLowerCase().match(/[a-z0-9+#]+(?:\.[a-z0-9]+)*/g) ?? [];
const compact = (text: string) => words(text).join("");
const has = (query: string[], ...stems: string[]) => query.some(word => stems.some(stem => word.startsWith(stem)));
const names = (ids: { title: string }[]) => ids.map(item => item.title).join(", ");

const TECH = [...new Set([...PROJECTS.flatMap(p => p.stack), ...SKILLS.flatMap(group => group.skills)])];

/** Matches words to facts already published on this site. There is no language model here. */
export function answer(question: string): Answer {
  const query = words(question);
  const flat = compact(question);

  const project = PROJECTS.find(p => flat.includes(compact(p.title)) || flat.includes(compact(p.id))
    || query.some(word => word.length > 3 && !["agent", "insight", "chatbot", "light"].includes(word) && words(p.title).includes(word)));
  if (project) {
    return { text: `${project.summary} ${project.team}. ${project.status}. Sujith’s part: ${project.mine.join("; ").toLowerCase().replace(/api/g, "API").replace(/react/g, "React")}.`,
      section: "projects", projectId: project.id, action: "Open " + project.title };
  }
  if (has(query, "contact", "email", "reach", "hire", "hiring", "linkedin")) {
    return { text: `Email Sujith at ${CONTACT_EMAIL}, or write a message from the Contact page.`, section: "contact", action: "Open Contact" };
  }
  if (has(query, "educat", "degree", "college", "universit", "stud", "cgpa", "gpa", "grade", "school", "amrita")) {
    const [now] = EDUCATION;
    return { text: `Sujith is studying for a ${now.course} at ${now.place}, ${now.when}. ${now.score}.`, section: "experience", action: "Open Experience and education" };
  }
  if (has(query, "certif", "course", "award", "achiev", "amazon")) {
    return { text: `${AWARDS[0].name} ${AWARDS[0].when}. Certificates: ${CERTIFICATIONS.map(c => `${c.name} (${c.issuer})`).join("; ")}. Sujith has also completed ${COURSES.length} machine learning courses.`,
      section: "certifications", action: "Open Certificates and awards" };
  }
  if (has(query, "experience", "intern", "mentor", "job")) {
    return { text: `${EXPERIENCE[0].role}, ${EXPERIENCE[0].when}. ${EXPERIENCE[0].points[0]}`, section: "experience", action: "Open Experience and education" };
  }
  if (has(query, "robot", "arduino", "hardware")) return answer("AutoStrider");

  const tech = TECH.filter(item => { const name = compact(item); return query.some(word => compact(word) === name || compact(word) + "js" === name) || (name.length > 4 && flat.includes(name)); });
  if (tech.length) {
    const used = PROJECTS.filter(p => p.stack.some(item => tech.includes(item)));
    return used.length
      ? { text: `${tech[0]} is used in ${names(used)}.`, section: "projects", projectId: used[0].id, action: "Open " + used[0].title }
      : { text: `${tech[0]} is on Sujith’s résumé, but none of the projects on this site show it.`, section: "skills", action: "Open Skills" };
  }
  if (has(query, "skill", "stack", "technolog", "language", "tools")) {
    return { text: SKILLS.slice(0, 5).map(group => `${group.title}: ${group.skills.join(", ")}.`).join(" "), section: "skills", action: "Open Skills" };
  }
  if (has(query, "project", "built", "build", "work", "best", "strong", "portfolio")) {
    const featured = PROJECTS.filter(p => p.featured);
    return { text: `Start with ${featured[0].title}. ${featured[0].summary} Other main projects: ${names(featured.slice(1))}.`,
      section: "projects", projectId: featured[0].id, action: "Open " + featured[0].title };
  }
  if (has(query, "who", "sujith", "about", "background")) return { text: PROFILE.objective, section: "about", action: "Open About me" };
  return { text: "I don’t have an answer for that. I can cover projects, skills, education, experience, certificates and contact details." };
}
