export const NEWS_CATEGORIES = [
  "Comunidad",
  "Editorial",
  "Infraestructura",
  "Actualidad",
  "Economía",
  "Territorio",
  "Viajes",
  "Historia",
  "Patrimonio",
  "Cultura",
  "Turismo",
  "Deportes",
] as const;

export type NewsContentBlock = {
  type: "heading" | "paragraph" | "quote" | "caption" | "list";
  text: string;
};

export type NewsMediaItem = {
  src: string;
  alt: string;
  caption?: string;
};

export type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt: string;
  category: string;
  categorySlug: string;
  date: string;
  dateTime: string;
  author: string;
  readingTime: number;
  image: string;
  imageAlt: string;
  imageCredit?: string;
  isFeatured: boolean;
  pageStart?: number;
  pageEnd?: number;
  editionTitle?: string;
  content: NewsContentBlock[];
  media: NewsMediaItem[];
};

export type NewsSummary = Pick<NewsArticle, "id" | "slug" | "title" | "subtitle" | "excerpt" | "category" | "image" | "readingTime" | "date" | "dateTime">;
