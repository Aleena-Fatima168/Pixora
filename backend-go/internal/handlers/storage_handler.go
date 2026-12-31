package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"path"
	"regexp"
	"strings"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/storage"
)

type StorageHandler struct {
	S3 *storage.S3Storage
}

func NewStorageHandler(s3Storage *storage.S3Storage) *StorageHandler {
	return &StorageHandler{
		S3: s3Storage,
	}
}

type UploadURLRequest struct {
	FileName    string `json:"fileName"`
	ContentType string `json:"contentType"`
}

type UploadURLResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    struct {
		UploadURL string `json:"uploadUrl"`
		Key       string `json:"key"`
	} `json:"data"`
}

var invalidFileNameChars = regexp.MustCompile(`[^a-zA-Z0-9._-]+`)

func generateUUID() (string, error) {
	bytes := make([]byte, 16)

	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}

	bytes[6] = (bytes[6] & 0x0f) | 0x40
	bytes[8] = (bytes[8] & 0x3f) | 0x80

	encoded := hex.EncodeToString(bytes)

	return fmt.Sprintf(
		"%s-%s-%s-%s-%s",
		encoded[0:8],
		encoded[8:12],
		encoded[12:16],
		encoded[16:20],
		encoded[20:32],
	), nil
}

func sanitizeFileName(fileName string) string {
	fileName = strings.ReplaceAll(fileName, "\\", "/")
	fileName = path.Base(strings.TrimSpace(fileName))
	fileName = invalidFileNameChars.ReplaceAllString(fileName, "-")
	fileName = strings.Trim(fileName, ".-")

	if fileName == "" {
		return "image"
	}

	return fileName
}

func (h *StorageHandler) GenerateUploadURL(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, ok := r.Context().Value(middleware.UserIDKey).(string)
	if !ok || userID == "" {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var request UploadURLRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	request.FileName = strings.TrimSpace(request.FileName)
	request.ContentType = strings.TrimSpace(request.ContentType)

	if request.FileName == "" || request.ContentType == "" {
		http.Error(w, "File name and content type are required", http.StatusBadRequest)
		return
	}

	allowedTypes := map[string]bool{
		"image/jpeg": true,
		"image/png":  true,
		"image/webp": true,
		"image/gif":  true,
	}

	if !allowedTypes[request.ContentType] {
		http.Error(w, "Unsupported image type", http.StatusBadRequest)
		return
	}

	id, err := generateUUID()
	if err != nil {
		http.Error(w, "Failed to generate image ID", http.StatusInternalServerError)
		return
	}

	fileName := sanitizeFileName(request.FileName)
	key := fmt.Sprintf("users/%s/%s-%s", userID, id, fileName)

	uploadURL, err := h.S3.GenerateUploadURL(
		r.Context(),
		key,
		request.ContentType,
	)
	if err != nil {
		http.Error(w, "Failed to generate upload URL", http.StatusInternalServerError)
		return
	}

	response := UploadURLResponse{
		Success: true,
		Message: "Upload URL generated successfully",
	}

	response.Data.UploadURL = uploadURL
	response.Data.Key = key

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	if err := json.NewEncoder(w).Encode(response); err != nil {
		return
	}
}
