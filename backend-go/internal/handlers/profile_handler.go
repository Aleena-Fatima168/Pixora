package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/middleware"
)

type ProfileHandler struct {
	DB *sql.DB
}

func NewProfileHandler(db *sql.DB) *ProfileHandler {
	return &ProfileHandler{
		DB: db,
	}
}

func (h *ProfileHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value(middleware.UserIDKey).(string)

	if !ok || userID == "" {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var profile struct {
		ID        string `json:"id"`
		Email     string `json:"email"`
		CreatedAt string `json:"created_at"`
	}

	err := h.DB.QueryRowContext(
		r.Context(),
		`SELECT id, email, created_at
		 FROM users
		 WHERE id = $1`,
		userID,
	).Scan(&profile.ID, &profile.Email, &profile.CreatedAt)

	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		http.Error(w, "Failed to fetch profile", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")

	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "Profile fetched successfully",
		"user":    profile,
	})
}
