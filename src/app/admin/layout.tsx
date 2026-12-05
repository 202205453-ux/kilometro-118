import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, UserRound } from "lucide-react";
import { Brand } from "@/components/brand";

export const metadata: Metadata = { title: "Panel editorial", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-area">
      <header className="admin-header">
        <div className="container admin-header-inner">
          <Brand href="/admin" prefetch={false} />
          <div className="admin-header-actions">
            <Link className="outline-button admin-account-link" href="/cuenta" prefetch={false}><UserRound size={16} aria-hidden="true" /> Mi cuenta</Link>
            <Link className="outline-button admin-site-link" href="/" aria-label="Ver periódico"><span>Ver periódico</span> <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </header>
      <main className="container admin-body">{children}</main>
    </div>
  );
}
