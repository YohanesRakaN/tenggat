package main

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// allowFrontend mengizinkan Next.js (port 3000) memanggil API ini (CORS).
func allowFrontend(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", os.Getenv("WEB_ORIGIN"))
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// sendJSON mengirim data sebagai JSON.
func sendJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// sendError mengirim pesan kesalahan: {"error": "..."}
func sendError(w http.ResponseWriter, status int, message string) {
	sendJSON(w, status, map[string]string{"error": message})
}

// sendDBError mengubah error dari database menjadi respons yang sesuai.
func sendDBError(w http.ResponseWriter, err error) {
	if errors.Is(err, pgx.ErrNoRows) {
		sendError(w, http.StatusNotFound, "Data tidak ditemukan")
		return
	}
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23503" { // foreign key
		sendError(w, http.StatusBadRequest, "Event dengan event_id tersebut tidak ada")
		return
	}
	log.Println("Error database:", err)
	sendError(w, http.StatusInternalServerError, "Terjadi kesalahan di server")
}

// readJSON membaca body request ke data. Hasil false berarti error sudah dikirim.
func readJSON(w http.ResponseWriter, r *http.Request, data any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // maksimal 1 MB
	if err := json.NewDecoder(r.Body).Decode(data); err != nil {
		sendError(w, http.StatusBadRequest, "Format JSON tidak valid")
		return false
	}
	return true
}

// readID membaca {id} dari alamat. Hasil false berarti error sudah dikirim.
func readID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		sendError(w, http.StatusBadRequest, "ID harus berupa angka")
		return 0, false
	}
	return id, true
}

// readEventFilter membaca ?event_id=... Nilai 0 berarti tampilkan semua.
func readEventFilter(w http.ResponseWriter, r *http.Request) (int64, bool) {
	value := r.URL.Query().Get("event_id")
	if value == "" {
		return 0, true
	}
	id, err := strconv.ParseInt(value, 10, 64)
	if err != nil {
		sendError(w, http.StatusBadRequest, "event_id harus berupa angka")
		return 0, false
	}
	return id, true
}

// validDate memeriksa format tanggal, misalnya 2027-01-23.
func validDate(value string) bool {
	_, err := time.Parse("2006-01-02", value)
	return err == nil
}
