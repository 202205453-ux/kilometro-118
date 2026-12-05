import Link from "next/link";
import { SITE_NAME } from "@/lib/edition";

const wordmark = "KILÓMETRO";

export function Brand({ href = "/", animate = false, prefetch }: { href?: string; animate?: boolean; prefetch?: boolean }) {
  return (
    <Link className="wordmark" href={href} aria-label={SITE_NAME} prefetch={prefetch}>
      <span className="wordmark-name" aria-hidden="true">
        {animate ? Array.from(wordmark, (letter, index) => (
          <span key={index} className="wordmark-letter" style={{ animationDelay: `${125 + index * 36}ms` }}>{letter}</span>
        )) : wordmark}
      </span>
      <span className="wordmark-number" aria-hidden="true">118</span>
    </Link>
  );
}
