import type { Metadata } from "next";
import { restGetPublicPiece } from "@/lib/serverFirestoreRest";
import { getShareSummary } from "@/lib/share";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // Drafts and vaulted pieces come back as null and keep the general Marrgin preview
  const piece = await restGetPublicPiece(id).catch(() => null);
  if (!piece) return {};

  const title = piece.title?.trim() || "Untitled";
  const description = getShareSummary(piece) || undefined;
  const path = `/read/${id}`;
  const cover = piece.coverImage?.startsWith("https://") ? piece.coverImage : piece.coverImage && `/cover/${id}`;
  const images = [cover ? { url: cover, alt: title } : { url: "/icon.png", width: 512, height: 512, alt: "Marrgin" }];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", locale: "en_GH", siteName: "Marrgin", url: path, title, description, images },
    twitter: { card: cover ? "summary_large_image" : "summary", title, description, images },
  };
}

export default function ReadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
