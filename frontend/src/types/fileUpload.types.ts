export type UPLOAD_STATUS = "success" | "partial_success" | "failed";

export type UPLOAD_FAILURE = {
  fileName: string;
  reason: string;
  status: "failed";
};

export type UPLOAD_FILES_RESPONSE = {
  success: boolean;
  status: UPLOAD_STATUS;
  message: string;

  data: {
    avatarURL: string | null;
    documentURL: string[];
  };

  failures: {
    avatar: {
      avatarNotProvided: boolean;
      avatarFailedToUpload: string;
      avatarUploadedSuccessfully: string;
    };

    documents: UPLOAD_FAILURE[];
  };
};