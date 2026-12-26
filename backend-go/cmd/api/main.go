package main

import (
	"log"
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/config"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/database"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/routes"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/services"
)

func main() {
	cfg := config.Load()

	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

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
