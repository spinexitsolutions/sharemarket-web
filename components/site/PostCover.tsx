import type { Post } from "@/lib/types";

const PALETTES = [
  ["#3ee6a0", "#0e3b2c", "#7c5cff"],
  ["#7c5cff", "#1b1440", "#ff6b81"],
  ["#ffd27a", "#3a2a08", "#3ee6a0"],
  ["#7cc8ff", "#0b2540", "#a28bff"],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function PostCover({ post, className = "" }: { post: Post; className?: string }) {
  if (post.cover) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={post.cover} alt="" className={`h-full w-full object-cover ${className}`} />;
  }
  const h = hash(post.slug);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  const pts = Array.from({ length: 12 }, (_, i) => 60 - Math.sin(i * 0.8 + (h % 7)) * 18 - i * 2.5);
  const line = pts.map((y, i) => `${i ? "L" : "M"}${(i / 11) * 200},${y}`).join(" ");
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: `radial-gradient(120% 90% at 20% 10%, ${a}55, transparent 55%), radial-gradient(90% 90% at 90% 90%, ${c}44, transparent 60%), ${b}` }}>
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-2/3 w-full">
        <path d={`${line} L200,100 L0,100 Z`} fill="white" fillOpacity="0.05" />
        <path d={line} fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute left-5 top-5 font-serif text-6xl italic text-white/15">{post.category}</span>
    </div>
  );
}
