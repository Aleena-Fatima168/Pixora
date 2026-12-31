package handlers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/models"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/repository"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/storage"
)

const maxImageSize = 10 * 1024 * 1024

type ImageHandler struct {
	Repo *repository.ImageRepository
	S3   *storage.S3Storage
}

func NewImageHandler(repo *repository.ImageRepository, s3Storage *storage.S3Storage) *ImageHandler {
	return &ImageHandler{
		Repo: repo,
		S3:   s3Storage,
	}
}

func getUserID(r *http.Request) (string, bool) {
	userID, ok := r.Context().Value(middleware.UserIDKey).(string)
	return userID, ok && userID != ""
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func (h *ImageHandler) CreateImage(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var request models.CreateImageRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	request.FileName = strings.TrimSpace(request.FileName)
	request.S3Key = strings.TrimSpace(request.S3Key)

	if request.FileName == "" || request.S3Key == "" {
		http.Error(w, "File name and S3 key are required", http.StatusBadRequest)
		return
	}

	if !strings.HasPrefix(request.S3Key, "users/"+userID+"/") {
		http.Error(w, "You cannot access this image", http.StatusForbidden)
		return
	}

	contentType, fileSize, err := h.S3.GetObjectMetadata(r.Context(), request.S3Key)
	if err != nil {
		http.Error(w, "Image not found in S3", http.StatusBadRequest)
		return
	}

	allowedTypes := map[string]bool{
		"image/jpeg": true,
		"image/png":  true,
		"image/webp": true,
		"image/gif":  true,
	}

	if !allowedTypes[contentType] {
		http.Error(w, "Unsupported image type", http.StatusBadRequest)
		return
	}

	if fileSize <= 0 || fileSize > maxImageSize {
		http.Error(w, "Image size must be between 1 byte and 10 MB", http.StatusBadRequest)
		return
	}

	image := &models.Image{
		UserID:      userID,
		FileName:    request.FileName,
		S3Key:       request.S3Key,
		ContentType: contentType,
		FileSize:    fileSize,
	}

	if err := h.Repo.Create(r.Context(), image); err != nil {
		http.Error(w, "Failed to save image metadata", http.StatusInternalServerError)
		return
	}

	fileURL, err := h.S3.GetFileURL(r.Context(), image.S3Key)
	if err != nil {
		http.Error(w, "Failed to generate image URL", http.StatusInternalServerError)
		return
	}
	image.FileURL = fileURL

	writeJSON(w, http.StatusCreated, map[string]any{
		"success": true,
		"message": "Image uploaded and metadata saved successfully",
		"data":    image,
	})
}

func (h *ImageHandler) GetImages(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	images, err := h.Repo.GetAll(r.Context(), userID)
	if err != nil {
		http.Error(w, "Failed to fetch images", http.StatusInternalServerError)
		return
	}

	for i := range images {
		images[i].FileURL, err = h.S3.GetFileURL(r.Context(), images[i].S3Key)
		if err != nil {
			http.Error(w, "Failed to generate image URL", http.StatusInternalServerError)
			return
		}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Images fetched successfully",
		"data":    images,
	})
}

func (h *ImageHandler) GetSingleImage(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	imageID := r.PathValue("id")
	image, err := h.Repo.GetByID(r.Context(), imageID, userID)

	if errors.Is(err, sql.ErrNoRows) {
		http.Error(w, "Image not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, "Failed to fetch image", http.StatusInternalServerError)
		return
	}

	image.FileURL, err = h.S3.GetFileURL(r.Context(), image.S3Key)
	if err != nil {
		http.Error(w, "Failed to generate image URL", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Image fetched successfully",
		"data":    image,
	})
}

func (h *ImageHandler) DeleteImage(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	imageID := r.PathValue("id")

	image, err := h.Repo.GetByID(r.Context(), imageID, userID)
	if errors.Is(err, sql.ErrNoRows) {
		http.Error(w, "Image not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, "Failed to find image", http.StatusInternalServerError)
		return
	}

	if err := h.S3.DeleteFile(r.Context(), image.S3Key); err != nil {
		http.Error(w, "Failed to delete image from S3", http.StatusInternalServerError)
		return
	}

	_, err = h.Repo.Delete(r.Context(), imageID, userID)
	if err != nil {
		http.Error(w, "Image deleted from storage but metadata deletion failed", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Image deleted from S3 and PostgreSQL successfully",
	})
}
