const BASE_URL = "http://localhost:4000";

export const uploadFileAPI = async (
  documents: File[],
  avatar?: File | null,
) => {
  const formData = new FormData();
  if (avatar) {
    formData.append("avatar", avatar);
  }
  documents.forEach((file) => {
    formData.append("documents", file);
  });

  const response = await fetch(`${BASE_URL}/file/upload`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  if(!response.ok){
    throw new Error("Failed to upload file")
  }
  return response.json();
};
