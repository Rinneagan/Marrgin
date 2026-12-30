import React, { useState } from "react";

interface PoemRendererProps {
  content: string;
  aesthetic?: string;
  echoedLines?: number[];
  onLineClick?: (index: number) => void;
  fontSize?: "small" | "medium" | "large";
}

const emotionalTypography = (word: string) => {
  const lower = word.toLowerCase().replace(/[^a-z]/g, "");
  
  if (lower === "heavy") {
    return <span className="font-black translate-y-1 inline-block drop-shadow-md">{word}</span>;
  }
  if (lower === "float") {
    return <span className="font-light -translate-y-1 inline-block opacity-80">{word}</span>;
  }
  if (lower === "shatter" || lower === "shattered") {
    return <span className="tracking-[0.5em] italic inline-block">{word}</span>;
  }
  if (lower === "drift") {
    return <span className="tracking-widest inline-block text-white/50">{word}</span>;
  }
  
  return word;
};

// Render text and apply emotion typography
const renderTextLine = (line: string) => {
  return line.split(/(\s+)/).map((word, i) => (
    <React.Fragment key={i}>
      {emotionalTypography(word)}
    </React.Fragment>
  ));
};

export default function PoemRenderer({ 
  content, 
  aesthetic = "default", 
  echoedLines = [],
  onLineClick,
  fontSize = "medium"
}: PoemRendererProps) {
  const blocks = content.split(/(<fold>[\s\S]*?<\/fold>)/g);
  
  let globalLineIndex = 0;

  const renderBlock = (block: string, blockIndex: number) => {
    if (block.startsWith("<fold>") && block.endsWith("</fold>")) {
      const innerText = block.substring(6, block.length - 7).trim();
      return <FoldedBlock key={`block-${blockIndex}`} text={innerText} />;
    }

    const lines = block.split('\n');
    return lines.map((line, idx) => {
      const currentIdx = globalLineIndex++;
      
      if (line === "" && (idx === 0 || idx === lines.length - 1) && lines.length > 1) {
        return null;
      }

      const hasEcho = echoedLines.includes(currentIdx);

      return (
        <div 
          key={`line-${currentIdx}`}
          onClick={() => onLineClick?.(currentIdx)}
          data-poem-line
          className={`relative transition-colors duration-700 ${onLineClick ? "cursor-pointer hover:text-accent" : ""}`}
        >
          {hasEcho && (
            <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent/50 shadow-[0_0_8px_rgba(var(--accent),0.8)] animate-pulse" title="This line has echoes" />
          )}
          
          {line ? renderTextLine(line) : <br/>}
        </div>
      );
    });
  };

  // The text shrinks a little, down to a readable minimum, so the longest line fits the screen in one piece.
  const longestLine = Math.max(1, ...content.replace(/<\/?fold>/g, "").split("\n").map(line => line.trim().length));

  return (
    <div className="poem-frame"><div className={`
      ${aesthetic === 'typewriter' ? "font-mono text-[1.15rem] md:text-2xl tracking-tight poem-lines" : ""}
      ${aesthetic === 'brutalist' ? "font-sans font-black uppercase text-3xl md:text-5xl lg:text-7xl tracking-tighter leading-[1.1]" : ""}
      ${!aesthetic || aesthetic === 'default' ? `font-poem text-center poem-lines poem-fit poem-${fontSize}` : ""}
      text-gray-800 dark:text-gray-200
    `}
      style={{ "--longest-line": longestLine } as React.CSSProperties}
    >
      {blocks.map((block, i) => renderBlock(block, i))}
    </div></div>
  );
}

const FoldedBlock = ({ text }: { text: string }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div 
      className="my-8 py-4 border-l-2 border-dashed border-gray-300 dark:border-gray-700 pl-6 cursor-pointer relative group transition-all duration-700"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setIsOpen(!isOpen)}
    >
      <div className="absolute -left-[5px] top-1/2 -translate-y-1/2 w-2 h-8 bg-gray-300 dark:bg-gray-700 rounded-full group-hover:bg-accent transition-colors duration-500" />
      
      {!isOpen ? (
        <div className="text-gray-600 dark:text-gray-400 italic flex items-center gap-4">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-accent">Click to unfold</span>
          <span className="h-px bg-gray-200 dark:bg-gray-800 flex-1"></span>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-top-4 duration-700">
          {text.split('\n').map((line, idx) => (
            <div key={idx} data-poem-line>{line ? emotionalTypography(line) : <br/>}</div>
          ))}
        </div>
      )}
    </div>
  );
};
