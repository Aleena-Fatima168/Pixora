package models

type Image struct {
	ID          string `json:"id"`
	UserID      string `json:"userId"`
	FileName    string `json:"fileName"`
	S3Key       string `json:"s3Key"`
	ContentType string `json:"contentType"`
	FileSize    int64  `json:"fileSize"`
	CreatedAt   string `json:"createdAt"`
	FileURL     string `json:"fileUrl"`
}

type CreateImageRequest struct {
	FileName string `json:"fileName"`
	S3Key    string `json:"s3Key"`
}

type ImageResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data"`
}
