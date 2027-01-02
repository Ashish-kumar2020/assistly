import { getEmbeddingInstance } from "../utils/embedding.generation.service.js";


export const generateQueryEmbedding = async (question: string): Promise<number[]> => {
    if(!question.trim()){
         throw new Error("Question cannot be empty");
    }
    const extractor = await getEmbeddingInstance();
    const output = await extractor(question,{
        pooling: "mean",
        normalize: true
    });
    return Array.from(output.data as Float32Array);
}