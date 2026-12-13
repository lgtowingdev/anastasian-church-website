import { Sign } from "./sign";

export function Inline({ text }: { text: string }) {
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    if (match[1] != null) nodes.push(<strong key={key}>{match[1]}</strong>);
    else nodes.push(<em key={key}>{match[2]}</em>);
    key += 1;
    last = index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

export function Prose({ text, className = "prose" }: { text: string; className?: string }) {
  const parts = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  return (
    <div className={className}>
      {parts.map((part, index) => (
        <p key={index}>
          <Inline text={part.replace(/\n+/g, " ")} />
        </p>
      ))}
    </div>
  );
}

type Block =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "sign" };

function toBlocks(markdown: string): Block[] {
  const lines = markdown.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (line.trim() === "{{SIGN}}") {
      blocks.push({ type: "sign" });
      i += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "quote", text: buf.join(" ") });
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }
    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith(">") &&
      !lines[i].startsWith("- ") &&
      lines[i].trim() !== "{{SIGN}}"
    ) {
      buf.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: "p", text: buf.join(" ") });
  }
  return blocks;
}

export function RichText({ markdown }: { markdown: string }) {
  return (
    <div className="prose">
      {toBlocks(markdown).map((block, index) => {
        if (block.type === "sign") return <Sign key={index} variant="inline" />;
        if (block.type === "quote") {
          return (
            <blockquote key={index}>
              <Inline text={block.text} />
            </blockquote>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
