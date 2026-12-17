// components/home/HomePage.tsx
// The home page: one centred column, black and white. Styles are in home.css, under .hm (the
// wrapper in PortfolioPage.tsx). "See all" links open the section pages.
"use client";

import { memo, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { Briefcase, GraduationCap, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/CertCards";
import { typeIcons } from "@/components/ExperienceModal";
import { recommendations } from "@/data/recommendations";
import { blogs, type BlogPost } from "@/data/blogs";
import { highlightedCerts } from "@/data/certifications";
import { timeline } from "@/data/experience";
import { services, stackChips } from "@/data/home";
import { site } from "@/data/site";
import { getTech } from "@/data/tech-stack";
import GithubYear, { GITHUB_URL } from "./GithubYear";
import ProjectFan from "./ProjectFan";
import { Heading, Leaf, PageLink } from "./parts";
import { emailLink } from "@/utils/emailLink";
import "./home.css";

type Props = {
  onNavigate: (section: string) => void;
  onOpenProject: (id: string) => void;
  onOpenPost: (slug: string) => void;
};

const credly: { label: string; href: string }[] = site.credly ? [{ label: "Credly", href: site.credly }] : [];
const profiles = [...site.links, ...credly];

// The first quote in data/recommendations.ts, and the faces of the rest
const [quote, ...others] = recommendations;

// The two newest entries of data/experience.ts; school has its own line under them
const school = timeline.find((t) => t.type === "education");
const work = timeline.filter((t) => t.type !== "education").slice(0, 2);

/** An opening quotation mark; home.css turns the one at the end of the text around. */
function QuoteMark() {
  return (
    <svg className="quote-mark" viewBox="0 0 34 24" aria-hidden="true">
      <path d="M13 0C5 3 0 9 0 16.500A7.300 7.300 0 1 0 7.300 9.300C8.300 6.500 10.500 4.200 14 2.600ZM32 0C24 3 19 9 19 16.500A7.300 7.300 0 1 0 26.300 9.300C27.300 6.500 29.500 4.200 33 2.600Z" />
    </svg>
  );
}

function HomePage({ onNavigate, onOpenProject, onOpenPost }: Props) {
  const main = useRef<HTMLElement>(null);
  useRiseOnScroll(main);

  return (
    <>
      <div className="hero-dots" aria-hidden="true" />

      <main ref={main}>
        <section className="hero" id="about">
          <div>
            <p className="pill">
              <Briefcase aria-hidden="true" strokeWidth={1.6} />
              {site.status}
            </p>
            <h1>{site.name}</h1>
            <p className="bio">{site.bio}</p>
            <ul className="facts">
              <li>
                <GraduationCap aria-hidden="true" strokeWidth={1.6} />
                {site.education}
              </li>
              <li>
                <MapPin aria-hidden="true" strokeWidth={1.6} />
                {site.location}
              </li>
            </ul>
            <div className="hero-links">
              <EmailButton />
              <span className="text-links">
                {profiles.map(({ label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                ))}
              </span>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="portrait" src={site.photo} alt={site.name} width={720} height={552} fetchPriority="high" />
        </section>

        <section id="projects" className="dotted from-right">
          <Heading
            link={
              <PageLink href="/projects" onOpen={() => onNavigate("projects")}>
                see all
              </PageLink>
            }
          >
            projects
          </Heading>
          <ProjectFan onOpenProject={onOpenProject} />
        </section>

        <section id="what">
          <Heading>what i do</Heading>
          <ul className="services">
            {services.map(({ Icon, name, tools }) => (
              <li key={name}>
                <Icon aria-hidden="true" strokeWidth={1.5} />
                <b>{name}</b>
                <p>{tools}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="certificates" className="dotted from-left">
          <Heading
            link={
              <PageLink href="/certifications" onOpen={() => onNavigate("certifications")}>
                see all
              </PageLink>
            }
          >
            certifications
          </Heading>
          <div className="certs">
            {highlightedCerts.slice(0, 3).map((c, i) => (
              <a key={c.id} className={`cert cert-${i + 1}`} href={c.pdf ?? c.link} target="_blank" rel="noopener noreferrer">
                <span className="cert-mark" aria-hidden="true">
                  <Logo type={c.logo} />
                </span>
                <span className={`cert-logo logo-${c.logo}`}>
                  <Logo type={c.logo} />
                </span>
                <b>{c.title}</b>
                <i>
                  {c.issuer}
                  <br />
                  {c.issued}
                </i>
                <em>
                  <Leaf />
                  Verify
                  <Leaf right />
                </em>
              </a>
            ))}
          </div>
        </section>

        <section id="github">
          <Heading
            link={
              <a className="see-all" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                @{site.githubUsername}
              </a>
            }
          >
            github
          </Heading>
          <GithubYear />
        </section>

        <section id="stack" className="dotted from-right">
          <Heading
            link={
              <PageLink href="/stack" onOpen={() => onNavigate("tech-stack")}>
                see all
              </PageLink>
            }
          >
            stack
          </Heading>
          <ul className="chips">
            {stackChips.map(([name, short]) => (
              <li key={name}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={getTech(name).path} />
                </svg>
                <span>{short ?? name}</span>
              </li>
            ))}
            <li className="more">
              <PageLink href="/stack" onOpen={() => onNavigate("tech-stack")}>
                + more
              </PageLink>
            </li>
          </ul>
        </section>

        <section id="experience">
          <Heading
            link={
              <PageLink href="/experience" onOpen={() => onNavigate("experience")}>
                see all
              </PageLink>
            }
          >
            experience
          </Heading>
          <ol className="exp">
            {work.map((item, i) => {
              const Icon = typeIcons[item.type];
              return (
                <li key={item.id} className={i === 0 ? "now" : undefined}>
                  <time>{item.current ? "Now" : item.year}</time>
                  <Stop size={i === 0 ? 34 : 25} />
                  <div className="exp-card">
                    <span className="exp-icon">
                      <Icon aria-hidden="true" strokeWidth={1.5} />
                    </span>
                    <b>{item.title}</b>
                    <em>{item.org}</em>
                    <p>{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {school && (
            <div className="school">
              <GraduationCap aria-hidden="true" strokeWidth={1.5} />
              <p>
                <b>{school.title}</b>
                {school.org}
              </p>
              <em>{school.current ? "Studying now" : school.year}</em>
            </div>
          )}
        </section>

        <section id="blog" className="dotted from-left">
          <div className="paper">
            <div className="paper-top">
              <span>by {site.name}</span>
              <h2>
                <strong>blog</strong>
              </h2>
              <PageLink href="/blog" className="paper-all" onOpen={() => onNavigate("blogs")}>
                see all
              </PageLink>
            </div>
            <div className="paper-cols">
              {newest && <Story post={newest} paragraphs={3} onOpen={onOpenPost} />}
              <Story post={leadPost} paragraphs={3} onOpen={onOpenPost} lead />
              <div className="col">
                {older.map((post, i) => (
                  <Story key={post.slug} post={post} paragraphs={i + 1} onOpen={onOpenPost} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="recommendations">
          <Heading
            link={
              <PageLink href="/recommendations" onOpen={() => onNavigate("recommendations")}>
                see all
              </PageLink>
            }
          >
            recommendations
          </Heading>
          <figure className="quote">
            <QuoteMark />
            <blockquote>
              {quote.text}
              <QuoteMark />
            </blockquote>
            <figcaption>
              <span className="initials">{quote.initials}</span>
              <span>
                <b>{quote.name}</b>
                {quote.role}
              </span>
              <PageLink href="/recommendations" className="more-people" onOpen={() => onNavigate("recommendations")}>
                {others.map((r) => (
                  <span key={r.name} className="initials" aria-hidden="true">
                    {r.initials}
                  </span>
                ))}
                and {others.length} more
              </PageLink>
            </figcaption>
          </figure>
        </section>
      </main>

      <footer>
        <div>
          <h2>
            {site.closing}
          </h2>
          <EmailButton label={site.email} />
        </div>
      </footer>
    </>
  );
}

function EmailButton({ label = "Email me" }: { label?: string }) {
  return (
    <a {...emailLink()} className="btn">
      <Mail aria-hidden="true" strokeWidth={1.6} />
      {label}
    </a>
  );
}

/** A stop on the experience line: the newer, the bigger. */
function Stop({ size }: { size: number }) {
  return (
    <span className="exp-line" aria-hidden="true">
      <u style={{ "--z": `${size}px` } as CSSProperties} />
    </span>
  );
}


// Kept as it is while other pages open and close over it
export default memo(HomePage);

// The newspaper fills itself from data/blogs.ts: the lead in the middle, the newest post on the
// left and the next two on the right
const leadPost = blogs.find((b) => b.lead) ?? blogs[0];
const [newest, ...rest] = blogs.filter((b) => b !== leadPost);
const older = rest.slice(0, 2);

/** One post of the front page: a few paragraphs of the real text. */
function Story({
  post,
  paragraphs,
  lead = false,
  onOpen,
}: {
  post: BlogPost;
  paragraphs: number;
  lead?: boolean;
  onOpen: (slug: string) => void;
}) {
  const text = post.content.split(/\n\s*\n/);
  // A first paragraph that only repeats the title is left out of the lead
  const from = lead && text[0].toLowerCase().includes(post.title.toLowerCase()) ? 1 : 0;
  return (
    <PageLink href="/blog" className={lead ? "story lead" : "story"} onOpen={() => onOpen(post.slug)}>
      <b>{post.title}</b>
      {lead && (
        <span className="story-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image} alt="" loading="lazy" />
        </span>
      )}
      <i>
        {post.date}, {post.readTime} read
      </i>
      <div className={lead ? "two-cols" : undefined}>
        {text.slice(from, from + paragraphs).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
    </PageLink>
  );
}

/**
 * Blocks below the first screen come up once as they are reached. They are prepared ahead: nearly
 * see-through instead of hidden, so the browser has already drawn them and the first scroll is smooth.
 */
function useRiseOnScroll(main: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = main.current?.parentElement;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const blocks = [...root.querySelectorAll<HTMLElement>("main > section:not(.hero) > *, footer > div")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92
    );
    const timers: number[] = [];
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          watcher.unobserve(target);
          target.classList.add("risen");
          timers.push(window.setTimeout(() => target.classList.remove("rise", "risen"), 1000));
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    for (const el of blocks) {
      el.classList.add("rise");
      watcher.observe(el);
    }
    return () => {
      watcher.disconnect();
      timers.forEach(clearTimeout);
      for (const el of blocks) el.classList.remove("rise", "risen");
    };
  }, [main]);
}
