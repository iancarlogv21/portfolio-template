// data/experience.ts
// Single source for the experience timeline (home section + full history). Replace the samples.

export type ExperienceType = "education" | "project" | "credential" | "community";

export type Experience = {
  id: string;
  year: string;
  title: string;
  org: string;
  desc: string;
  type: ExperienceType;
  tags?: string[];
  /** Ongoing right now: shows a live "Now" badge. */
  current?: boolean;
  link?: string;
};

export const experienceTypes: Record<ExperienceType, string> = {
  education: "Education",
  project: "Projects",
  credential: "Credentials",
  community: "Community",
};

export const timeline: Experience[] = [
  {
    id: "degree",
    year: "2026",
    title: "BS Information Technology",
    org: "Your University",
    desc: "Your degree, year level and what you focus on.",
    type: "education",
    tags: ["Full-Stack", "Databases"],
    current: true,
  },
  {
    id: "projects",
    year: "2026",
    title: "Shipped Projects",
    org: "Personal Projects",
    desc: "The apps you built and launched, in one or two sentences.",
    type: "project",
    tags: ["Next.js", "Supabase"],
    current: true,
    link: "https://example.com",
  },
  {
    id: "certs",
    year: "2026",
    title: "Certifications",
    org: "Issuing Organizations",
    desc: "The credentials you earned and what they cover.",
    type: "credential",
    tags: ["Python", "JavaScript"],
  },
  {
    id: "team-project",
    year: "2025",
    title: "Team Project",
    org: "Project or Organization",
    desc: "A project you built with a team, and your part in it.",
    type: "project",
    tags: ["React.js", "Node.js"],
  },
  {
    id: "community",
    year: "2025",
    title: "Community",
    org: "Club, Event or Organization",
    desc: "A club, hackathon or community you are part of.",
    type: "community",
  },
];
