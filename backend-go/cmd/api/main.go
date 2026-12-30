package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/config"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/database"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/routes"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/services"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/storage"
)

func main() {
	cfg := config.Load()

	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	s3Storage, err := storage.NewS3Storage(
		ctx,
		cfg.AWSRegion,
		cfg.S3BucketName,
	)
	if err != nil {
		log.Fatal("S3 initialization failed: ", err)
	}

	if err := s3Storage.TestConnection(ctx); err != nil {
		log.Fatal("S3 connection failed: ", err)
	}

	log.Println("Amazon S3 bucket connection successful!")

	authService := services.NewAuthService(db, cfg.JWTSecret)
	authHandler := handlers.NewAuthHandler(authService)

	profileHandler := handlers.NewProfileHandler(db)

	mux := http.NewServeMux()

	routes.RegisterAuthRoutes(mux, authHandler)
	routes.RegisterProfileRoutes(mux, profileHandler, cfg.JWTSecret)

	log.Printf("Pixora Go server is running on port %s", cfg.Port)

	if err := http.ListenAndServe(":"+cfg.Port, mux); err != nil {
		log.Fatal(err)
	}
}
