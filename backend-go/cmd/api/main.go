package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/config"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/database"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/repository"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/routes"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/services"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/storage"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")

		if origin == "http://localhost:5173" {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		}

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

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

	storageHandler := handlers.NewStorageHandler(s3Storage)

	imageRepo := repository.NewImageRepository(db)
	imageHandler := handlers.NewImageHandler(imageRepo, s3Storage)

	mux := http.NewServeMux()

	routes.RegisterAuthRoutes(mux, authHandler)
	routes.RegisterProfileRoutes(mux, profileHandler, cfg.JWTSecret)
	routes.RegisterStorageRoutes(mux, storageHandler, cfg.JWTSecret)
	routes.RegisterImageRoutes(mux, imageHandler, cfg.JWTSecret)

	log.Println("Storage upload URL route registered successfully!")
	log.Println("Image CRUD routes registered successfully!")

	log.Printf("Pixora Go server is running on port %s", cfg.Port)

	if err := http.ListenAndServe(":"+cfg.Port, corsMiddleware(mux)); err != nil {
		log.Fatal(err)
	}
}
