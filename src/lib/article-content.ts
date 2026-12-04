import type { NewsContentBlock } from "@/types/news";

export function toContentBlocks(content: unknown): NewsContentBlock[] {
  if (!Array.isArray(content)) return [];

  return content.flatMap((value) => {
    if (typeof value === "string") return [{ type: "paragraph", text: value }];
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];

    const item = value as { type?: unknown; text?: unknown };
    if (typeof item.text !== "string") return [];
    const type = item.type === "heading" || item.type === "quote" || item.type === "caption" || item.type === "list"
      ? item.type
      : "paragraph";
    return [{ type, text: item.text }];
  });
}

export function editableBody(content: unknown) {
  return toContentBlocks(content).map(({ type, text }) => {
    if (type === "heading") return `## ${text}`;
    if (type === "quote") return `> ${text}`;
    if (type === "list") return text.split("\n").map((line) => `- ${line}`).join("\n");
    return text;
  }).join("\n\n");
}

export function parseEditorialBody(body: string): NewsContentBlock[] {
  return body.split(/\r?\n\s*\r?\n/).map((paragraph) => {
    const text = paragraph.trim();
    if (text.startsWith("## ")) return { type: "heading", text: text.slice(3) };
    if (text.startsWith("> ")) return { type: "quote", text: text.slice(2) };
    const lines = text.split(/\r?\n/);
    if (lines.every((line) => line.startsWith("- "))) {
      return { type: "list", text: lines.map((line) => line.slice(2).trim()).join("\n") };
    }
    return { type: "paragraph", text };
  });
}
