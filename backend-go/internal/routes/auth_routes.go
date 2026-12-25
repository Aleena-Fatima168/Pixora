package routes

import (
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
)

func RegisterAuthRoutes(mux *http.ServeMux, authHandler *handlers.AuthHandler) {
	mux.HandleFunc("POST /api/auth/signup", authHandler.Signup)
	mux.HandleFunc("POST /api/auth/login", authHandler.Login)
}
