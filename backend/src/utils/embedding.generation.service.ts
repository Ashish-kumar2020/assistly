import {
  pipeline,
  type FeatureExtractionPipeline,
} from "@huggingface/transformers";

interface EmbeddingInput {
  id: string;
  content: string;
}

interface EmbeddingResult {
  id: string;
  embedding: number[];
}

interface EmbeddingResponse {
  model: string;
  totalEmbeddings: number;
  dimensions: number;
  embeddings: EmbeddingResult[];
}

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let embeddingInstance: FeatureExtractionPipeline | null = null;
let embeddingPromise: Promise<FeatureExtractionPipeline> | null = null;

// Reusable model instance
export async function getEmbeddingInstance(): Promise<FeatureExtractionPipeline> {
  if (embeddingInstance) {
    return embeddingInstance;
  }

  if (!embeddingPromise) {
    embeddingPromise = pipeline(
      "feature-extraction",
      MODEL_ID,
      { dtype: "q8" },
    )
      .then((instance) => {
        embeddingInstance = instance;
        return instance;
      })
      .catch((error) => {
        embeddingPromise = null;
        throw error;
      });
  }

  return embeddingPromise;
}

// Generate embeddings
export const generateEmbeddings = async (textContent: EmbeddingInput[]): Promise<EmbeddingResponse> => {
  if (textContent.length === 0) {
    return {
      model: MODEL_ID,
      totalEmbeddings: 0,
      dimensions: 384,
      embeddings: [],
    };
  }

  const extractor = await getEmbeddingInstance();

  const embeddings = await Promise.all(
    textContent.map(async (text) => {
      const output = await extractor(text.content, {
        pooling: "mean",
        normalize: true,
      });

      return {
        id: text.id,
        embedding: Array.from(output.data as Float32Array),
      };
    }),
  );

  return {
    model: MODEL_ID,
    totalEmbeddings: embeddings.length,
    dimensions: embeddings[0].embedding.length,
    embeddings,
  };
};