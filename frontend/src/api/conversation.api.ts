import type { CONVERSATION_RESPONSE} from "@/types/chat.types";

const BASE_URL = "http://localhost:4000";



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

export const editUserConversationAPI = async (title: string, id: string) : Promise<CONVERSATION_RESPONSE> => {
    const response = await fetch(`${BASE_URL}/conversation/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({title})
    });
    if(!response.ok){
        throw new Error("Failed to update conversation")
    }
    return response.json()
}

export const deleteUserConversationAPI = async (id: string) : Promise<CONVERSATION_RESPONSE> => {
    const response = await fetch(`${BASE_URL}/conversation/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type" : "application/json"
        },
    });
    if(!response.ok){
        throw new Error("Failed to delete conversation");
    }
    return response.json()
}