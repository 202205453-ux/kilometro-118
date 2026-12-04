export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type TableFor<Row, RequiredInsert extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, RequiredInsert> & Partial<Omit<Row, RequiredInsert>>;
  Update: Partial<Row>;
  Relationships: [];
};

type Timestamps = { created_at: string; updated_at: string };
type EditorialRole = "admin" | "editor";
type ArticleFormat = "news" | "editorial" | "chronicle" | "reportage" | "interview" | "guide" | "profile" | "review";
type ArticleStatus = "draft" | "review" | "published" | "archived";

type CategoryRow = Timestamps & {
  id: string; name: string; slug: string; description: string | null;
  sort_order: number; is_active: boolean;
};
type EditorialProfileRow = Timestamps & {
  user_id: string; display_name: string; role: EditorialRole;
};
type AuthorRow = Timestamps & {
  id: string; display_name: string; slug: string; biography: string | null;
  avatar_path: string | null; is_active: boolean;
};
type EditionRow = Timestamps & {
  id: string; title: string; slug: string; issue_number: number | null;
  subtitle: string | null; locality: string | null; issue_date: string | null;
  page_count: number; cover_image_path: string | null; cover_image_alt: string | null;
  editorial_credits: Json; status: "draft" | "published" | "archived";
  published_at: string | null; created_by: string | null;
};
type ArticleRow = Timestamps & {
  id: string; category_id: string | null; title: string; slug: string;
  subtitle: string | null; excerpt: string; content: Json; format: ArticleFormat;
  language: "es" | "qu"; cover_image_path: string | null;
  cover_image_alt: string | null; cover_caption: string | null; cover_credit: string | null;
  status: ArticleStatus; is_featured: boolean; published_at: string | null;
  created_by: string | null;
};
type ArticleAuthorRow = {
  article_id: string; author_id: string; author_order: number; contribution: string | null;
};
type EditionArticleRow = {
  edition_id: string; article_id: string; page_start: number; page_end: number;
  display_order: number; is_cover_story: boolean;
};
type ArticleMediaRow = {
  id: string; article_id: string; storage_path: string; alt_text: string;
  caption: string | null; credit_line: string | null; display_order: number;
  created_at: string;
};

type BookmarkRow = {
  user_id: string;
  article_slug: string;
  created_at: string;
};

type AnnouncementRow = Timestamps & {
  id: string;
  title: string;
  message: string;
  placement: "home" | "article";
  link_url: string | null;
  link_label: string | null;
  image_path: string | null;
  image_alt: string | null;
  is_active: boolean;
};

export type Database = {
  public: {
    Tables: {
      categories: TableFor<CategoryRow, "name" | "slug">;
      editorial_profiles: TableFor<EditorialProfileRow, "user_id" | "display_name" | "role">;
      authors: TableFor<AuthorRow, "display_name" | "slug">;
      editions: TableFor<EditionRow, "title" | "slug">;
      articles: TableFor<ArticleRow, "title" | "slug" | "excerpt">;
      article_authors: TableFor<ArticleAuthorRow, "article_id" | "author_id">;
      edition_articles: TableFor<EditionArticleRow, "edition_id" | "article_id" | "page_start" | "page_end">;
      article_media: TableFor<ArticleMediaRow, "article_id" | "storage_path" | "alt_text">;
      reader_bookmarks: TableFor<BookmarkRow, "article_slug">;
      announcements: TableFor<AnnouncementRow, "title" | "message">;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
