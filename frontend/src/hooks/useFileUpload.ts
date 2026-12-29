
import { uploadFileAPI } from "@/api/attachFile.api";
import type { UPLOAD_FILES_RESPONSE } from "@/types/fileUpload.types";
import { useState } from "react";

const useFileUploads = () => {
  const [fileUploadData, setUploadData] =
    useState<UPLOAD_FILES_RESPONSE>();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function uploadFile(
    documents: File[],
    avatar?: File | null
  ) {
    try {
      setLoading(true);
      setError("");
      setUploadData(undefined);

      const response = await uploadFileAPI(documents, avatar);

      setUploadData(response);
      return response;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "File upload failed";

      console.error(message);
      setError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    fileUploadData,
    error,
    uploadFile,
  };
};

export default useFileUploads;
