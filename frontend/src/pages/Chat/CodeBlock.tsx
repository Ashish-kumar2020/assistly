
import { useState } from "react";
import SyntaxHighlighter from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check } from "lucide-react";

type CodeBlockProps = {
  children: React.ReactNode;
  language: string;
};

const CodeBlock = ({ children, language }: CodeBlockProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const code = String(children).replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-[#33302D] bg-[#171717]">

      <div className="flex items-center justify-between border-b border-[#33302D] px-4 py-2.5">
        <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">
          {language || "CODE"}
        </span>

        <button
          onClick={handleCopy}
          className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs text-neutral-400 transition-colors hover:bg-[#252525] hover:text-[#D28A50]"
        >
          {isCopied ? (
            <>
              <Check size={14} />
              Copied
            </>
          ) : (
            <>
              <Copy size={14} />
              Copy
            </>
          )}
        </button>
      </div>


      <SyntaxHighlighter
        language={language}
        style={dracula}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: "18px",
          borderRadius: 0,
          background: "#171717",
          fontSize: "13px",
          lineHeight: "1.7",
          overflowX: "auto",
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;
