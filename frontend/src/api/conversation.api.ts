
const BASE_URL = "http://localhost:4000";

export type ALL_CONVERSATION = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type CONVERSATION_RESPONSE = {
  message: string;
  allConversations: ALL_CONVERSATION[];
};

export const createConversationAPI = async (title: string) => {
    const response = await fetch(`${BASE_URL}/conversation`,{
        method: "POST",
        headers: {
            "Content-Type" : "application/json",
        },
        body: JSON.stringify({title})
    });

    if(!response.ok){
        throw new Error("Failed to create converstaion");
    }
    return response.json();
};

export const getAllConversationAPI = async () : Promise<CONVERSATION_RESPONSE> => {
    const response = await fetch(`${BASE_URL}/conversation`, {
        method: "GET",
        headers: {
            "Content-Type" : "application/json"
        }
    });
    if(!response.ok){
        throw new Error("Failed to fetch conversation");
    }
    return response.json();
}