import { useState } from "react";
import Markdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import CodeBlock from "./CodeBlock";

type MarkdownRendererProps = {
  content: string;
};
const MarkdownRenderer = ({ content }: MarkdownRendererProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async (children: React.ReactNode) => {
    console.log("copied");
    await navigator.clipboard.writeText(String(children));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  return (
    <div>
      <Markdown
        components={{
          h1: ({ node, ...props }) => (
            <h1
              className="mb-4 mt-6 text-3xl font-bold text-white"
              {...props}
            />
          ),

          h2: ({ node, ...props }) => (
            <h2
              className="mb-3 mt-6 text-2xl font-semibold text-white"
              {...props}
            />
          ),

          h3: ({ node, ...props }) => (
            <h3
              className="mb-3 mt-5 text-xl font-semibold text-white"
              {...props}
            />
          ),

          p: ({ node, ...props }) => (
            <p
              className="mb-4 text-sm font-normal leading-7 text-neutral-200"
              {...props}
            />
          ),

          ul: ({ node, ...props }) => (
            <ul
              className="mb-4 list-disc space-y-1 pl-6 text-neutral-200"
              {...props}
            />
          ),

          ol: ({ node, ...props }) => (
            <ol
              className="mb-4 list-decimal space-y-1 pl-6 text-neutral-200"
              {...props}
            />
          ),

          li: ({ node, ...props }) => (
            <li className="pl-1 leading-7" {...props} />
          ),

          strong: ({ node, ...props }) => (
            <strong className="font-bold text-white" {...props} />
          ),

          em: ({ node, ...props }) => (
            <em className="italic text-neutral-200" {...props} />
          ),

          a: ({ node, ...props }) => (
            <a
              className="text-[#D28A50] underline underline-offset-2 transition-colors hover:text-[#B45C20]"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),

          blockquote: ({ node, ...props }) => (
            <blockquote
              className="my-4 rounded-r border-l-4 border-[#A34F16] bg-[#1B1B1B] py-2 pl-4 italic text-neutral-400"
              {...props}
            />
          ),
          code({ className, children, ...props }) {
            const lang = /language-(\w+)/.exec(className || "")?.[1];
            return lang ? (
              <div className="relative">
                <CodeBlock children={children} language={lang} />
              </div>
            ) : (
              <code
                className="rounded-md border border-neutral-700/60 bg-[#252525] px-1.5 py-0.5 font-mono text-[0.875em] text-[#D28A50]"
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
};

export default MarkdownRenderer;
