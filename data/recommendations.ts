// data/recommendations.ts
// What people say about working with you (home page quote tile and the Recommendations page).
// Replace these samples with real quotes, and only with the person's permission.

export type Recommendation = { name: string; role: string; initials: string; text: string };

export const recommendations: Recommendation[] = [
  {
    name: "Teammate Name",
    role: "Backend Developer",
    initials: "TN",
    text: "A short quote from someone you've worked with: what it was like, what you did well, and what they'd trust you with again.",
  },
  {
    name: "Classmate Name",
    role: "Frontend Developer",
    initials: "CN",
    text: "Another quote about a project you built together. Two or three sentences reads best on the cards.",
  },
  {
    name: "Mentor Name",
    role: "Project Adviser",
    initials: "MN",
    text: "A third voice, such as a teacher, client or manager, rounds out the page.",
  },
];
