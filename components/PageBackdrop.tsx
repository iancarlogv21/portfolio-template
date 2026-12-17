// components/PageBackdrop.tsx

/**
 * The home page's dots behind Projects, Experience, Stack and the other section pages
 * (styles in components/home/home.css). Sits behind the content: each page is its own stacking context.
 */
export default function PageBackdrop() {
  return (
    <div aria-hidden="true" className="page-dots">
      <div className="hero-dots" />
    </div>
  );
}
