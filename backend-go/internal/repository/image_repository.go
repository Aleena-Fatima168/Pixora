package repository

import (
	"context"
	"database/sql"
	"fmt"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/models"
)

type ImageRepository struct {
	DB *sql.DB
}

func NewImageRepository(db *sql.DB) *ImageRepository {
	return &ImageRepository{DB: db}
}

func (repo *ImageRepository) Create(ctx context.Context, image *models.Image) error {
	query := `
		INSERT INTO images (
			user_id, file_name, object_key, content_type, size_bytes
		)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, created_at
	`

	return repo.DB.QueryRowContext(
		ctx,
		query,
		image.UserID,
		image.FileName,
		image.S3Key,
		image.ContentType,
		image.FileSize,
	).Scan(&image.ID, &image.CreatedAt)
}

func (repo *ImageRepository) GetAll(ctx context.Context, userID string) ([]models.Image, error) {
	query := `
		SELECT id, user_id, file_name, object_key,
		       content_type, size_bytes, created_at
		FROM images
		WHERE user_id = $1
		ORDER BY created_at DESC
	`

	rows, err := repo.DB.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch images: %w", err)
	}
	defer rows.Close()

	images := []models.Image{}

	for rows.Next() {
		var image models.Image

		err := rows.Scan(
			&image.ID,
			&image.UserID,
			&image.FileName,
			&image.S3Key,
			&image.ContentType,
			&image.FileSize,
			&image.CreatedAt,
		)
		if err != nil {
			return nil, err
		}

		images = append(images, image)
	}

	return images, rows.Err()
}

func (repo *ImageRepository) GetByID(ctx context.Context, imageID, userID string) (*models.Image, error) {
	query := `
		SELECT id, user_id, file_name, object_key,
		       content_type, size_bytes, created_at
		FROM images
		WHERE id = $1 AND user_id = $2
	`

	var image models.Image

	err := repo.DB.QueryRowContext(ctx, query, imageID, userID).Scan(
		&image.ID,
		&image.UserID,
		&image.FileName,
		&image.S3Key,
		&image.ContentType,
		&image.FileSize,
		&image.CreatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &image, nil
}

func (repo *ImageRepository) Delete(ctx context.Context, imageID, userID string) (string, error) {
	query := `
		DELETE FROM images
		WHERE id = $1 AND user_id = $2
		RETURNING object_key
	`

	var s3Key string

	err := repo.DB.QueryRowContext(ctx, query, imageID, userID).Scan(&s3Key)
	if err != nil {
		return "", err
	}

	return s3Key, nil
}
