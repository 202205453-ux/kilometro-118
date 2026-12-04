import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { NewsFeed } from "@/components/news-feed";
import { getNews, summarizeNews } from "@/lib/news";
import { categorySlug } from "@/lib/edition";
import { NEWS_CATEGORIES } from "@/types/news";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return NEWS_CATEGORIES.map((name) => ({ slug: categorySlug(name) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = NEWS_CATEGORIES.find((category) => categorySlug(category) === slug);
  return name ? { title: name } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const articles = (await getNews()).filter((article) => article.categorySlug === slug);
  const category = articles[0]?.category ?? NEWS_CATEGORIES.find((name) => categorySlug(name) === slug);
  if (!category) notFound();

  return (
    <main className="container inner-page">
      <Link className="back-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Portada</Link>
      <div className="page-intro rise-in"><p className="section-label">Sección</p><h1>{category}</h1></div>
      <NewsFeed articles={articles.map(summarizeNews)} filterCategories={false} />
    </main>
  );
}
