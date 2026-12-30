import React from "react";
import InlineText from "@/components/InlineText";
import { parseSection, splitSections } from "@/lib/studioBlocks";
import { stripInline } from "@/lib/inlineText";

interface ProseRendererProps {
  content: string;
  onParagraphClick?: (index: number, text: string) => void;
  echoedParagraphs?: number[];
  mode?: string;
  fontSize?: "small" | "medium" | "large";
}

export default function ProseRenderer({
  content,
  onParagraphClick,
  echoedParagraphs = [],
  mode = "essay",
  fontSize = "medium",
}: ProseRendererProps) {
  const paragraphSizeClass =
    fontSize === "small"
      ? "text-base md:text-[18px] leading-[1.85]"
      : fontSize === "large"
      ? "text-xl md:text-[23px] leading-[2.25]"
      : "text-lg md:text-[21px] leading-[2.1]";

  return (
    <div
      className="prose-container max-w-[720px] mx-auto"
    >
      {/* Echoes are stored by section position, so blank sections still count */}
      {splitSections(content).map((section, idx) => {
        if (!section.trim()) return null;

        const { type, content: text, meta } = parseSection(section);
        const hasEcho = echoedParagraphs.includes(idx);
        const openEchoes = () => onParagraphClick?.(idx, stripInline(text.trim()));

        switch (type) {
          case "heading3":
            return (
              <h3
                key={idx}
                className="font-serif text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-10 mb-4 tracking-tight"
              >
                <InlineText text={text} />
              </h3>
            );

          case "heading2":
            return (
              <h2
                key={idx}
                className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 dark:text-gray-100 mt-14 mb-5 tracking-tight border-b border-gray-100 dark:border-gray-900 pb-2"
              >
                <InlineText text={text} />
              </h2>
            );

          case "blockquote":
          case "callout":
            return (
              <blockquote
                key={idx}
                onClick={openEchoes}
                className="my-10 pl-6 border-l-2 border-accent text-xl md:text-2xl font-serif italic text-gray-800 dark:text-gray-200 leading-relaxed cursor-pointer relative group hover:text-accent transition-colors whitespace-pre-line"
              >
                {hasEcho && (
                  <div
                    className="absolute -left-[5px] top-3 w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(var(--accent),0.8)]"
                    title="Paragraph has echoes"
                  />
                )}
                {type === "callout" && (
                  <span className="block not-italic text-sm uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">
                    Observation
                  </span>
                )}
                <InlineText text={text} />
              </blockquote>
            );

          case "divider":
            return <hr key={idx} className="my-12 mx-auto w-24 border-gray-300 dark:border-gray-700" />;

          case "image":
            return (
              <figure key={idx} className="my-10">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-800/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={meta?.url}
                    // The caption is read out by itself, so it must not be repeated here
                    alt={stripInline(meta?.alt || "") || (meta?.caption ? "" : "Article photograph")}
                    className="w-full h-auto object-cover max-h-[550px]"
                  />
                </div>
                {meta?.caption && (
                  <figcaption className="text-center font-sans text-sm text-gray-600 dark:text-gray-400 mt-2.5 italic">
                    <InlineText text={meta.caption} />
                  </figcaption>
                )}
              </figure>
            );

          case "bullet-list":
          case "numbered-list": {
            const List = type === "bullet-list" ? "ul" : "ol";
            return (
              <List
                key={idx}
                onClick={openEchoes}
                className={`font-serif ${paragraphSizeClass} mb-8 pl-7 space-y-2 relative text-gray-800 dark:text-gray-200 ${
                  type === "bullet-list" ? "list-disc" : "list-decimal"
                }`}
              >
                {text.split("\n").filter(item => item.trim()).map((item, i) => (
                  <li key={i} className="pl-1 leading-relaxed">
                    <InlineText text={item} />
                  </li>
                ))}
              </List>
            );
          }

          case "table": {
            const [head = [], ...body] = meta?.rows || [];
            return (
              // Wide tables scroll sideways on their own, so the page never does. Focusable for keyboards.
              <div
                key={idx}
                role="region"
                aria-label="Table"
                tabIndex={0}
                className="my-10 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800"
              >
                <table className="min-w-full font-serif text-base md:text-lg text-left text-gray-800 dark:text-gray-200">
                  <thead className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                    <tr>
                      {head.map((cell, i) => (
                        <th key={i} scope="col" className="px-4 py-3 font-semibold align-bottom min-w-[7rem]">
                          <InlineText text={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {body.map((row, r) => (
                      <tr key={r} className="border-t border-gray-200 dark:border-gray-800">
                        {row.map((cell, i) => (
                          <td key={i} className="px-4 py-3 align-top min-w-[7rem]">
                            <InlineText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          default:
            return (
              <p
                key={idx}
                onClick={openEchoes}
                className={`font-serif ${paragraphSizeClass} tracking-normal mb-8 relative text-gray-800 dark:text-gray-200`}
              >
                {hasEcho && (
                  <span
                    className="absolute -left-6 top-3 w-2 h-2 rounded-full bg-accent/70 shadow-[0_0_8px_rgba(var(--accent),0.8)] animate-pulse"
                    title="This paragraph has echoes"
                  />
                )}
                <span>
                  <InlineText text={text.trim()} />
                </span>
              </p>
            );
        }
      })}
    </div>
  );
}
