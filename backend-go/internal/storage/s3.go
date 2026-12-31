package storage

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	awsconfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

type S3Storage struct {
	Client     *s3.Client
	BucketName string
}

func NewS3Storage(ctx context.Context, region, bucketName string) (*S3Storage, error) {
	if region == "" || bucketName == "" {
		return nil, fmt.Errorf("AWS region and S3 bucket name are required")
	}

	cfg, err := awsconfig.LoadDefaultConfig(
		ctx,
		awsconfig.WithRegion(region),
	)
	if err != nil {
		return nil, fmt.Errorf("failed to load AWS configuration: %w", err)
	}

	client := s3.NewFromConfig(cfg)

	return &S3Storage{
		Client:     client,
		BucketName: bucketName,
	}, nil
}

func (s *S3Storage) TestConnection(ctx context.Context) error {
	_, err := s.Client.HeadBucket(ctx, &s3.HeadBucketInput{
		Bucket: aws.String(s.BucketName),
	})
	if err != nil {
		return fmt.Errorf("failed to connect to S3 bucket: %w", err)
	}

	return nil
}

func (s *S3Storage) UploadFile(
	ctx context.Context,
	key string,
	file io.Reader,
	contentType string,
) error {
	data, err := io.ReadAll(file)
	if err != nil {
		return fmt.Errorf("failed to read image: %w", err)
	}

	_, err = s.Client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:      aws.String(s.BucketName),
		Key:         aws.String(key),
		Body:        bytes.NewReader(data),
		ContentType: aws.String(contentType),
	})
	if err != nil {
		return fmt.Errorf("failed to upload image to S3: %w", err)
	}

	return nil
}

func (s *S3Storage) GenerateUploadURL(
	ctx context.Context,
	key string,
	contentType string,
) (string, error) {
	presignClient := s3.NewPresignClient(s.Client)

	request, err := presignClient.PresignPutObject(
		ctx,
		&s3.PutObjectInput{
			Bucket:      aws.String(s.BucketName),
			Key:         aws.String(key),
			ContentType: aws.String(contentType),
		},
		func(options *s3.PresignOptions) {
			options.Expires = 15 * time.Minute
		},
	)

	if err != nil {
		return "", fmt.Errorf("failed to generate upload URL: %w", err)
	}

	return request.URL, nil
}

func (s *S3Storage) GetObjectMetadata(
	ctx context.Context,
	key string,
) (string, int64, error) {
	result, err := s.Client.HeadObject(
		ctx,
		&s3.HeadObjectInput{
			Bucket: aws.String(s.BucketName),
			Key:    aws.String(key),
		},
	)

	if err != nil {
		return "", 0, fmt.Errorf("failed to verify S3 object: %w", err)
	}

	contentType := aws.ToString(result.ContentType)
	fileSize := aws.ToInt64(result.ContentLength)

	return contentType, fileSize, nil
}

func (s *S3Storage) GetFileURL(
	ctx context.Context,
	key string,
) (string, error) {
	presignClient := s3.NewPresignClient(s.Client)

	request, err := presignClient.PresignGetObject(
		ctx,
		&s3.GetObjectInput{
			Bucket: aws.String(s.BucketName),
			Key:    aws.String(key),
		},
		func(options *s3.PresignOptions) {
			options.Expires = 15 * time.Minute
		},
	)

	if err != nil {
		return "", fmt.Errorf("failed to generate image URL: %w", err)
	}

	return request.URL, nil
}

func (s *S3Storage) DeleteFile(ctx context.Context, key string) error {
	_, err := s.Client.DeleteObject(ctx, &s3.DeleteObjectInput{
		Bucket: aws.String(s.BucketName),
		Key:    aws.String(key),
	})

	if err != nil {
		return fmt.Errorf("failed to delete image from S3: %w", err)
	}

	return nil
}
