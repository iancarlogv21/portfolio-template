// data/blogs.ts
export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  image: string;
  snippet: string;
  content: string;
}

export const blogs: BlogPost[] = [
  {
    slug: "first-post",
    title: "Your First Post",
    date: "Jan 2026",
    readTime: "3 min",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop",
    snippet: "A one- or two-sentence preview of the post, shown in the list.",
    content: `Write your post here. Each blank line starts a new paragraph.

A second paragraph: what you learned, what you built, or what you think about a topic.

A short closing paragraph.`,
  },
  {
    slug: "second-post",
    title: "Another Post",
    date: "Dec 2025",
    readTime: "3 min",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=600&auto=format&fit=crop",
    snippet: "A preview of your second post.",
    content: `Write your post here. Each blank line starts a new paragraph.

A second paragraph: what you learned, what you built, or what you think about a topic.

A short closing paragraph.`,
  },
  {
    slug: "third-post",
    title: "A Third Post",
    date: "Nov 2025",
    readTime: "3 min",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=600&auto=format&fit=crop",
    snippet: "A preview of your third post.",
    content: `Write your post here. Each blank line starts a new paragraph.

A second paragraph: what you learned, what you built, or what you think about a topic.

A short closing paragraph.`,
  },
];
