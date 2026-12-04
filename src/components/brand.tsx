import Link from "next/link";
import { SITE_NAME } from "@/lib/edition";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="wordmark" href={href} aria-label={SITE_NAME}>
      <span className="wordmark-name" aria-hidden="true">KILÓMETRO</span>
      <span className="wordmark-number" aria-hidden="true">118</span>
    </Link>
  );
}
