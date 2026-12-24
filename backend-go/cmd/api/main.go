package main

import (
	"log"
	"fmt"

	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/config"
	"github.com/Aleena-Fatima168/Pixora/backend-go/internal/database"
)

func main() {
	cfg := config.Load()

	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	fmt.Println("Pixora PostgreSQL connection successful!")
}