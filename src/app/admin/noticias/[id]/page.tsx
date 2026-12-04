import { EditorialPage } from "@/components/editorial-page";

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  return <EditorialPage id={(await params).id} />;
}
