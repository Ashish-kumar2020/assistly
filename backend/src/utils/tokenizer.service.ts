import {AutoTokenizer,type PreTrainedTokenizer} from "@huggingface/transformers";

const MODEL_ID = "Qwen/Qwen3-Embedding-0.6B";

let tokenizerInstance: PreTrainedTokenizer | null = null;
let tokenizerPromise: Promise<PreTrainedTokenizer> | null = null;

// Initialize tokenizer once and reuse it.
export async function getTokenizer(): Promise<PreTrainedTokenizer> {
  if (tokenizerInstance) {
    return tokenizerInstance;
  }

  if (!tokenizerPromise) {
    tokenizerPromise = AutoTokenizer.from_pretrained(MODEL_ID)
      .then((tokenizer) => {
        tokenizerInstance = tokenizer;
        return tokenizer;
      })
      .catch((error) => {
        tokenizerPromise = null;
        throw error;
      });
  }

  return tokenizerPromise;
}

// Return the number of tokens in a text string.
export async function countTokens(text: string): Promise<number> {
  const tokenizer = await getTokenizer();
  const tokenIds = tokenizer.encode(text);

  return tokenIds.length;
}
