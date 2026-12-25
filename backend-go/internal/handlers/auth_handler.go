package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/models"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/services"
)

type AuthHandler struct {
	Service *services.AuthService
}

func NewAuthHandler(service *services.AuthService) *AuthHandler {
	return &AuthHandler{
		Service: service,
	}
}

func (h *AuthHandler) Signup(w http.ResponseWriter, r *http.Request) {
	var request models.SignupRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	request.Email = strings.TrimSpace(strings.ToLower(request.Email))

	if request.Email == "" || len(request.Password) < 8 {
		http.Error(w, "Valid email and password of at least 8 characters are required", http.StatusBadRequest)
		return
	}

	user, err := h.Service.Signup(r.Context(), request.Email, request.Password)
	if err != nil {
		http.Error(w, "Unable to register user. Email may already exist.", http.StatusConflict)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User registered successfully",
		"user":    user,
	})
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var request models.LoginRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	request.Email = strings.TrimSpace(strings.ToLower(request.Email))

	if request.Email == "" || request.Password == "" {
		http.Error(w, "Email and password are required", http.StatusBadRequest)
		return
	}

	token, user, err := h.Service.Login(r.Context(), request.Email, request.Password)
	if err != nil {
		http.Error(w, "Invalid email or password", http.StatusUnauthorized)
		return
	}

	w.Header().Set("Content-Type", "application/json")

	json.NewEncoder(w).Encode(models.AuthResponse{
		Message: "Login successful",
		Token:   token,
		User:    *user,
	})
}
