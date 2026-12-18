import type { BlogPost } from "@/data/blogs";

export default function PostCover({ post, width, className = "" }: { post: BlogPost; width: number; className?: string }) {
  if (!post.image) {
    return (
      <span
        aria-hidden="true"
        className={`relative flex items-end overflow-hidden bg-zinc-100 p-[7%] dark:bg-zinc-900 ${className}`}
        style={{
          backgroundImage: "radial-gradient(currentColor 1px, transparent 1.3px)",
          backgroundSize: "11px 11px",
          color: "rgb(161 161 170 / 0.45)",
          containerType: "inline-size",
        }}
      >
        <span
          className="line-clamp-3 text-balance font-semibold leading-[1.08] tracking-tight text-zinc-800 dark:text-zinc-200"
          style={{ fontSize: "clamp(11px, 9cqi, 34px)" }}
        >
          {post.title}
        </span>
      </span>
    );
  }
  const sized = post.image.includes("images.unsplash.com");
  const at = (w: number) => post.image.replace(/([?&]w=)\d+/, `$1${w}`);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={sized ? at(width) : post.image}
      srcSet={sized ? `${at(width)} 1x, ${at(width * 2)} 2x` : undefined}
      alt=""
      loading="lazy"
      decoding="async"
      className={`block w-full bg-zinc-100 object-cover grayscale dark:bg-zinc-900 ${className}`}
    />
  );
}
