import React from "react";
import { parseInline, type InlineNode } from "@/lib/inlineText";
import { SITE_HOST } from "@/lib/site";

const leavesSite = (href: string) => /^https?:/.test(href) && new URL(href).host !== SITE_HOST;

const renderNodes = (nodes: InlineNode[]): React.ReactNode =>
  nodes.map((node, i) => {
    if (typeof node === "string") return node;
    if (node.type === "link") {
      return (
        <a
          key={i}
          href={node.href}
          {...(leavesSite(node.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          // The paragraph around a link opens its echoes when tapped
          onClick={(e) => e.stopPropagation()}
          className="underline underline-offset-4 decoration-1 hover:decoration-2 break-words"
        >
          {renderNodes(node.children)}
        </a>
      );
    }
    const Tag = node.type;
    return <Tag key={i}>{renderNodes(node.children)}</Tag>;
  });

// Text that may hold bold, italics and links
export default function InlineText({ text }: { text: string }) {
  return <>{renderNodes(parseInline(text))}</>;
}
