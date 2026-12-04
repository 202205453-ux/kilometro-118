import issueData from "@/data/kilometro118.json";
import { cacheLife, cacheTag } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { NewsArticle, NewsMediaItem, NewsSummary } from "@/types/news";
import { toContentBlocks } from "@/lib/article-content";
import { editorialPhotoUrl } from "@/lib/editorial-photo";

type ImportedArticle = (typeof issueData.articles)[number];

const importedNews: NewsArticle[] = issueData.articles.map((article: ImportedArticle) => ({
  id: String(article.id),
  slug: article.slug,
  title: article.title,
  subtitle: article.subtitle,
  excerpt: article.excerpt,
  category: article.category_name,
  categorySlug: article.category,
  date: article.date,
  dateTime: article.date_time,
  author: issueData.author.display_name,
  readingTime: article.reading_time,
  image: article.image,
  imageAlt: article.image_alt,
  imageCredit: article.image_credit,
  isFeatured: article.is_featured,
  pageStart: article.page_start,
  pageEnd: article.page_end,
  editionTitle: issueData.edition.title,
  content: toContentBlocks(article.content),
  media: article.media.map((item) => ({
    src: item.path,
    alt: item.alt_text,
    caption: item.caption || undefined,
  })),
}));

function formatIssueDate(value: string | null | undefined) {
  if (!value) return "Diciembre de 2026";
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  return new Intl.DateTimeFormat("es-BO", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(date)
    .replace(/^./, (character) => character.toLocaleUpperCase("es-BO"));
}

function imageSrc(path: string | null | undefined, fallback: string) {
  if (!path) return fallback;
  if (path.startsWith("https://") || path.startsWith("http://")) return editorialPhotoUrl(path) ?? fallback;
  if (path.startsWith("/") && !path.startsWith("//")) return path;
  if (path.startsWith("//")) return fallback;
  return `/${path}`;
}

function getImportedNews() {
  return importedNews;
}

export async function getNews(): Promise<NewsArticle[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return getImportedNews();
  return getPublishedNews(url, publishableKey);
}

async function getPublishedNews(url: string, publishableKey: string): Promise<NewsArticle[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("noticias");

  const supabase = createSupabaseClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: articleRows, error } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) throw new Error("No se pudieron consultar las noticias.");
  if (!articleRows.length) return [];

  const articleIds = articleRows.map((article) => article.id);
  const [categoryResult, editionArticleResult, articleAuthorResult, mediaResult] = await Promise.all([
    supabase.from("categories").select("id, name, slug"),
    supabase.from("edition_articles").select("article_id, edition_id, page_start, page_end, display_order").in("article_id", articleIds),
    supabase.from("article_authors").select("article_id, author_id, author_order").in("article_id", articleIds),
    supabase.from("article_media").select("article_id, storage_path, alt_text, caption, display_order").in("article_id", articleIds).order("display_order"),
  ]);

  const categoryMap = new Map((categoryResult.data ?? []).map((category) => [category.id, category]));
  const editionArticles = editionArticleResult.data ?? [];
  const authorLinks = articleAuthorResult.data ?? [];
  const authorIds = [...new Set(authorLinks.map((item) => item.author_id))];
  const editionIds = [...new Set(editionArticles.map((item) => item.edition_id))];
  const [authorResult, editionResult] = await Promise.all([
    authorIds.length ? supabase.from("authors").select("id, display_name").in("id", authorIds) : Promise.resolve({ data: [] }),
    editionIds.length ? supabase.from("editions").select("id, issue_date, title").in("id", editionIds) : Promise.resolve({ data: [] }),
  ]);

  const authorMap = new Map((authorResult.data ?? []).map((author) => [author.id, author.display_name]));
  const editionByArticle = new Map<string, { issue_date: string | null; title: string }>();
  const orderByArticle = new Map<string, number>();
  const editionById = new Map((editionResult.data ?? []).map((edition) => [edition.id, edition]));
  for (const link of editionArticles) {
    const edition = editionById.get(link.edition_id);
    if (edition && !editionByArticle.has(link.article_id)) editionByArticle.set(link.article_id, edition);
    orderByArticle.set(link.article_id, link.display_order);
  }

  const mediaByArticle = new Map<string, NewsMediaItem[]>();
  for (const item of mediaResult.data ?? []) {
    const src = imageSrc(item.storage_path, "");
    if (!src) continue;
    const media = mediaByArticle.get(item.article_id) ?? [];
    media.push({
      src,
      alt: item.alt_text,
      caption: item.caption ?? undefined,
    });
    mediaByArticle.set(item.article_id, media);
  }

  const authorsByArticle = new Map<string, { order: number; name: string }[]>();
  for (const link of authorLinks) {
    const authors = authorsByArticle.get(link.article_id) ?? [];
    authors.push({ order: link.author_order, name: authorMap.get(link.author_id) ?? "" });
    authorsByArticle.set(link.article_id, authors);
  }

  return articleRows
    .map((article) => {
      const edition = editionByArticle.get(article.id);
      const category = categoryMap.get(article.category_id ?? "");
      const articleMedia = mediaByArticle.get(article.id) ?? [];
      const authors = (authorsByArticle.get(article.id) ?? [])
        .sort((a, b) => a.order - b.order)
        .map((author) => author.name)
        .filter(Boolean);
      const body = toContentBlocks(article.content);
      const fallbackImage = importedNews.find((item) => item.slug === article.slug)?.image ?? "/images/kilometro118/page-02-x25.webp";
      const cover = imageSrc(article.cover_image_path, fallbackImage);

      return {
        id: article.id,
        slug: article.slug,
        title: article.title,
        subtitle: article.subtitle,
        excerpt: article.excerpt,
        category: category?.name ?? "Comunidad",
        categorySlug: category?.slug ?? "comunidad",
        date: edition?.issue_date ? formatIssueDate(edition.issue_date) : formatPublicationDate(article.published_at),
        dateTime: edition?.issue_date ?? article.published_at ?? "2026-12-01",
        author: authors.join(", ") || "Redacción Kilómetro 118",
        readingTime: Math.max(1, Math.round(body.reduce((total, block) => total + block.text.split(/\s+/).length, 0) / 220)),
        image: cover,
        imageAlt: article.cover_image_alt ?? article.title,
        imageCredit: [article.cover_caption ?? articleMedia.find((item) => item.src === cover)?.caption, article.cover_credit].filter(Boolean).join(" · ") || undefined,
        isFeatured: article.is_featured,
        pageStart: editionArticles.find((item) => item.article_id === article.id)?.page_start,
        pageEnd: editionArticles.find((item) => item.article_id === article.id)?.page_end,
        editionTitle: edition?.title,
        content: body,
        media: articleMedia,
      } satisfies NewsArticle;
    })
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime) || (orderByArticle.get(a.id) ?? 0) - (orderByArticle.get(b.id) ?? 0));
}

export async function getNewsBySlug(slug: string) {
  return (await getNews()).find((article) => article.slug === slug);
}

export function getFeaturedNews(articles: NewsArticle[]) {
  return articles.find((article) => article.isFeatured) ?? articles[0];
}

function formatPublicationDate(value: string | null) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/La_Paz" })
    .format(new Date(value));
}

export function summarizeNews({ id, slug, title, subtitle, excerpt, category, image, readingTime, date, dateTime }: NewsArticle): NewsSummary {
  return { id, slug, title, subtitle, excerpt, category, image, readingTime, date, dateTime };
}
