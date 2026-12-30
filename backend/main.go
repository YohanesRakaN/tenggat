package main

import (
	"context"
	"log"
	"net/http"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
)

// db adalah koneksi database yang dipakai semua handler.
var db *pgxpool.Pool

func main() {
	// 1. Baca file .env
	if err := godotenv.Load(); err != nil {
		log.Println("File .env tidak terbaca, memakai environment variable")
	}

	// 2. Sambungkan ke Neon
	if os.Getenv("DATABASE_URL") == "" {
		log.Fatal("DATABASE_URL belum diisi di .env")
	}
	var err error
	db, err = pgxpool.New(context.Background(), os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("DATABASE_URL tidak valid")
	}
	defer db.Close()
	if err := db.Ping(context.Background()); err != nil {
		log.Fatal("Gagal tersambung ke database: ", err)
	}

	// 3. Daftarkan endpoint
	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/events", listEvents)
	mux.HandleFunc("GET /api/events/{id}", getEvent)
	mux.HandleFunc("POST /api/events", createEvent)
	mux.HandleFunc("PUT /api/events/{id}", updateEvent)
	mux.HandleFunc("DELETE /api/events/{id}", deleteEvent)

	mux.HandleFunc("GET /api/tasks", listTasks)
	mux.HandleFunc("GET /api/tasks/{id}", getTask)
	mux.HandleFunc("POST /api/tasks", createTask)
	mux.HandleFunc("PUT /api/tasks/{id}", updateTask)
	mux.HandleFunc("DELETE /api/tasks/{id}", deleteTask)

	mux.HandleFunc("GET /api/expenses", listExpenses)
	mux.HandleFunc("GET /api/expenses/{id}", getExpense)
	mux.HandleFunc("POST /api/expenses", createExpense)
	mux.HandleFunc("PUT /api/expenses/{id}", updateExpense)
	mux.HandleFunc("DELETE /api/expenses/{id}", deleteExpense)

	// 4. Jalankan server. Alamat localhost membuat API hanya bisa dibuka
	// dari komputer ini, karena belum ada login.

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	host := os.Getenv("HOST")
	if host == "" {
		host = "localhost"
	}
	log.Println("Server berjalan di http://" + host + ":" + port)
	log.Fatal(http.ListenAndServe(host+":"+port, allowFrontend(mux)))
}
