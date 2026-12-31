package routes

import (
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
)

func RegisterImageRoutes(
	mux *http.ServeMux,
	imageHandler *handlers.ImageHandler,
	jwtSecret string,
) {
	mux.Handle(
		"POST /api/images",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(imageHandler.CreateImage),
		),
	)

	mux.Handle(
		"GET /api/images",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(imageHandler.GetImages),
		),
	)

	mux.Handle(
		"GET /api/images/{id}",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(imageHandler.GetSingleImage),
		),
	)

	mux.Handle(
		"DELETE /api/images/{id}",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(imageHandler.DeleteImage),
		),
	)
}
