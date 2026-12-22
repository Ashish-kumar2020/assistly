import { getAllConversationAPI } from "@/api/conversation.api";
import { useEffect, useState } from "react";

type ALL_CONVERSATION = {
   id: string;
  title: string;
  created_at: string;
  updated_at: string;
}



const useConverstaions = () => {
  const [conversations, setConversations] = useState<ALL_CONVERSATION[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");

  async function fetchConversations() {
    try {
      setLoading(true);
      setError("");
      const response = await getAllConversationAPI();
      setConversations(response.allConversations);
    } catch (error) {
        if (error instanceof Error) {
            console.error(error.message);
            setError(error.message)
      }
    }finally{
        setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
 fetchConversations()
  },[]);

  return {
    loading,
    conversations,
    error,
    fetchConversations
  }
};

export default useConverstaions;
