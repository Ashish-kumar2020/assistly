
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { getTokenizer } from "./tokenizer.service.js";
import type { ExtractedPage } from "../types/fileExtract.types.js";

interface ChunkWithPosition {
  content: string;
  startIndex: number;
  endIndex: number;
  pageNumbers: number[];
}

export const chunkingService = async (
  pages: ExtractedPage[],
): Promise<ChunkWithPosition[]> => {
  const tokenizer = await getTokenizer();

  // Build document text and preserve page boundaries.
  let fullText = "";

  const pageRanges: {
    pageNumber: number;
    startIndex: number;
    endIndex: number;
  }[] = [];

  for (const page of pages) {
    if (!page.text) continue;

    if (fullText.length > 0) {
      fullText += "\n\n";
    }

    const startIndex = fullText.length;
    fullText += page.text;

    pageRanges.push({
      pageNumber: page.pageNumber,
      startIndex,
      endIndex: fullText.length,
    });
  }

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 512,
    chunkOverlap: 50,
    separators: ["\n\n", "\n", " ", ""],
    lengthFunction: (text) => tokenizer.encode(text).length,
  });

  const chunks = await textSplitter.splitText(fullText);

  let searchFrom = 0;

  return chunks.map((content) => {
    const startIndex = fullText.indexOf(content, searchFrom);

    if (startIndex === -1) {
      throw new Error("Unable to locate chunk in original text");
    }

    const endIndex = startIndex + content.length;

    searchFrom = startIndex + 1;

    const pageNumbers = pageRanges
      .filter(
        (page) =>
          startIndex < page.endIndex &&
          endIndex > page.startIndex,
      )
      .map((page) => page.pageNumber);

    return {
      content,
      startIndex,
      endIndex,
      pageNumbers,
    };
  });
};
