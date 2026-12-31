package routes

import (
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/handlers"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
)

func RegisterStorageRoutes(
	mux *http.ServeMux,
	storageHandler *handlers.StorageHandler,
	jwtSecret string,
) {
	mux.Handle(
		"POST /api/storage/upload-url",
		middleware.AuthMiddleware(
			jwtSecret,
			http.HandlerFunc(storageHandler.GenerateUploadURL),
		),
	)
}
