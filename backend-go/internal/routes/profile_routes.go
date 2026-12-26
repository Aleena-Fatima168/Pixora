package routes

import (
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
)

func RegisterProfileRoutes(
	mux *http.ServeMux,
	profileHandler *handlers.ProfileHandler,
	jwtSecret string,
) {
	mux.Handle(
		"GET /api/profile/me",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(profileHandler.GetProfile),
		),
	)
}
