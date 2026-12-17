// data/certifications.ts
// Single source for every certificate shown on the site. Replace the samples with your own:
// put each certificate's PDF in /public/certificates and point `pdf` and `link` at it.

/** "generic" draws a plain seal; the others draw that issuer's logo. */
export type CertLogo = "generic" | "google" | "ibm" | "cisco" | "simplilearn";

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  /** Short issuer name for the seal ring and the fine print, e.g. "IBM SkillsBuild". */
  short: string;
  /** Month and year it was issued, e.g. "Oct 2026". */
  issued: string;
  /** The certificate PDF in /public/certificates; clicking the card opens it. */
  pdf?: string;
  /** Online verification page (Credly, Credential.net, ...). Opened when there is no PDF. */
  link: string;
  logo: CertLogo;
  isNew?: boolean;
  /** A few words for the timeline, e.g. "Cloud Computing". */
  nick: string;
};

/** Your most important certificate: in the middle on the home page, first on phones. */
export const featuredCert: Certification = {
  id: "featured-sample",
  nick: "Featured",
  title: "Your Most Important Certificate",
  issuer: "Issuing Organization",
  short: "Issuer",
  issued: "Jan 2026",
  link: "https://example.com",
  logo: "generic",
};

const sampleOne: Certification = {
  id: "sample-one",
  nick: "Sample 1",
  title: "Sample Certificate One",
  issuer: "Issuer Name",
  short: "Issuer Name",
  issued: "Jan 2026",
  // Add a PDF in /public/certificates and set `pdf` to show it when the card is clicked
  link: "https://example.com",
  logo: "generic",
  isNew: true,
};

const sampleTwo: Certification = {
  id: "sample-two",
  nick: "Sample 2",
  title: "Sample Certificate Two",
  issuer: "Issuer Name",
  short: "Issuer Name",
  issued: "Dec 2025",
  link: "https://example.com",
  logo: "generic",
};

const sampleThree: Certification = {
  id: "sample-three",
  nick: "Sample 3",
  title: "Sample Certificate Three",
  issuer: "Issuer Name",
  short: "Issuer Name",
  issued: "Nov 2025",
  link: "https://example.com",
  logo: "generic",
};

const sampleFour: Certification = {
  id: "sample-four",
  nick: "Sample 4",
  title: "Sample Certificate Four",
  issuer: "Issuer Name",
  short: "Issuer Name",
  issued: "Oct 2025",
  link: "https://example.com",
  logo: "generic",
};

/** The three on the home page, left to right. The middle one stands out, and comes first on phones. */
export const highlightedCerts: Certification[] = [sampleOne, featuredCert, sampleTwo];

/** Grouped list for the Certifications page. `featured`: the category also lists the featured certificate (first, and counted). */
export const certCategories: { name: string; certs: Certification[]; featured?: boolean }[] = [
  { name: "Programming & IT", certs: [sampleOne, sampleTwo], featured: true },
  { name: "Data & AI", certs: [sampleThree, sampleFour] },
];

export const totalCerts =
  1 + certCategories.reduce((sum, c) => sum + c.certs.length, 0);
