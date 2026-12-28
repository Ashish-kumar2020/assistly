import type { Request, Response } from "express";
import { getFileMetaData } from "../utils/fileMetadata.js";
import uploadOnCloudinary from "../utils/cloudnary.js";
import fs from "fs";
import type { UploadApiResponse } from "cloudinary";

export const uploadFileController = async (req: Request, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    };
    const avatar = files?.avatar?.[0] ?? null;
    const documents = files?.documents ?? [];
    if (!avatar && documents.length === 0) {
      return res.status(400).json({
        message: "Please upload a file",
      });
    }

    const avatarResponse = avatar
      ? await uploadOnCloudinary(avatar.path)
      : null;

    const documentResponse = await Promise.allSettled(
      documents.map((document) => uploadOnCloudinary(document.path)),
    );

    const avatarURL = avatarResponse ? avatarResponse.secure_url : null;
    const successfulDocuments = documentResponse.filter(
      (result): result is PromiseFulfilledResult<UploadApiResponse> =>
        result.status === "fulfilled" && result.value !== null,
    );

    const documentURL = successfulDocuments.map(
      (document) => document.value.secure_url,
    );

    const documentFailureInfo = documentResponse
      .map((result, index) => {
        if (result.status === "rejected") {
          return {
            fileName: documents[index].originalname,
            reason: result.reason,
            status: "failed",
          };
        } else if (result.status === "fulfilled" && result.value === null) {
          return {
            fileName: documents[index].originalname,
            reason: "Cloudinary upload failed",
            status: "failed",
          };
        }
      })
      .filter((result) => result !== undefined);

    const avatarInfo = {
      avatarNotProvided: !avatar,
      avatarFailedToUpload:
        avatar && avatarResponse == null ? "Avatar Failed to Upload" : "",
      avatarUploadedSuccessfully: avatarResponse
        ? avatarResponse.secure_url
        : "",
    };

    const totalSuccessfulUploads =
      (avatarResponse ? 1 : 0) + successfulDocuments.length;
    const totalFailedUploads =
      (avatar && avatarResponse === null ? 1 : 0) + documentFailureInfo.length;

    const uploadStatus =
      totalSuccessfulUploads > 0 && totalFailedUploads === 0
        ? "success"
        : totalSuccessfulUploads > 0 && totalFailedUploads > 0
          ? "partial_success"
          : "failed";

    const uploadMessage =
      uploadStatus == "success"
        ? "All files uploaded successfully."
        : uploadStatus === "partial_success"
          ? "Some files uploaded successfully, while others failed"
          : "All file uploads failed";

    const httpStatus =
      uploadStatus === "success"
        ? 200
        : uploadStatus === "partial_success"
          ? 207
          : 502;

    return res.status(httpStatus).json({
      success: uploadStatus !== "failed",
      status: uploadStatus,
      message: uploadMessage,
      data: {
        avatarURL,
        documentURL,
      },
      failures: {
        avatar: avatarInfo,
        documents: documentFailureInfo,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  } finally {
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const allFiles = Object.values(files ?? {}).flat();

    const cleanupResults = await Promise.allSettled(
      allFiles.map((file) => fs.promises.unlink(file.path)),
    );

    cleanupResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `Failed to delete temporary file: ${allFiles[index].path}`,
          result.reason,
        );
      }
    });
  }
};
