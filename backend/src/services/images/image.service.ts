
import { randomUUID } from "crypto";

export interface Image {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  createdAt: string;
}

const images: Image[] = [];

// Create image
export const createImage = async (
  userId: string,
  fileName: string,
  fileUrl: string
): Promise<Image> => {
  const newImage: Image = {
    id: randomUUID(),
    userId,
    fileName: fileName.trim(),
    fileUrl: fileUrl.trim(),
    createdAt: new Date().toISOString(),
  };

  images.push(newImage);

  return newImage;
};

// Get all user images
export const getUserImages = async (
  userId: string
): Promise<Image[]> => {
  return images.filter((image) => image.userId === userId);
};

// Get single image
export const getImageById = async (
  imageId: string,
  userId: string
): Promise<Image | null> => {
  const image = images.find(
    (item) => item.id === imageId && item.userId === userId
  );

  return image ?? null;
};

// Delete image
export const deleteImage = async (
  imageId: string,
  userId: string
): Promise<boolean> => {
  const imageIndex = images.findIndex(
    (item) => item.id === imageId && item.userId === userId
  );

  if (imageIndex === -1) {
    return false;
  }

  images.splice(imageIndex, 1);

  return true;
};
