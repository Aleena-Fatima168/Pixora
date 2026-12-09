
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("pixora_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export interface PixoraImage {
  id: string;
  userId: string;
  fileName: string;
  s3Key: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
  fileUrl: string;
}

export const getImages = async (): Promise<PixoraImage[]> => {
  const response = await axios.get(`${API_URL}/images`, {
    headers: getAuthHeaders(),
  });

  return response.data.data;
};

export const uploadImage = async (file: File): Promise<PixoraImage> => {
  const uploadResponse = await axios.post(
    `${API_URL}/storage/upload-url`,
    {
      fileName: file.name,
      contentType: file.type,
    },
    {
      headers: getAuthHeaders(),
    }
  );

  const { uploadUrl, key } = uploadResponse.data.data;

  await axios.put(uploadUrl, file, {
    headers: {
      "Content-Type": file.type,
    },
  });

  const saveResponse = await axios.post(
    `${API_URL}/images`,
    {
      fileName: file.name,
      s3Key: key,
    },
    {
      headers: getAuthHeaders(),
    }
  );

  return saveResponse.data.data;
};

export const deleteImage = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/images/${id}`, {
    headers: getAuthHeaders(),
  });
};