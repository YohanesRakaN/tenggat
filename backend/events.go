package main

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5/pgconn"
)

type Event struct {
	ID        int64  `json:"id"`
	Name      string `json:"name"`
	Period    string `json:"period"`
	StartDate string `json:"start_date"`
	EndDate   string `json:"end_date"`
	Location  string `json:"location"`
	PIC       string `json:"pic"`
	Status    string `json:"status"` // planned, ongoing, done, cancelled
	Budget    int64  `json:"budget"`
	Spent     int64  `json:"spent"` // total pengeluaran, dihitung database
}

// Kolom yang dibaca. Urutannya harus sama dengan fields().
const eventColumns = `id, name, period, start_date::text, end_date::text, location, pic, status, budget,
	(SELECT COALESCE(SUM(amount), 0)::bigint FROM expenses WHERE event_id = events.id)`

func (e *Event) fields() []any {
	return []any{&e.ID, &e.Name, &e.Period, &e.StartDate, &e.EndDate, &e.Location, &e.PIC, &e.Status, &e.Budget, &e.Spent}
}

// validate mengembalikan pesan kesalahan, atau "" jika data benar.
func (e *Event) validate() string {
	if e.Status == "" {
		e.Status = "planned"
	}
	if e.Name == "" || e.Period == "" {
		return "name dan period wajib diisi"
	}
	if !validDate(e.StartDate) || !validDate(e.EndDate) {
		return "start_date dan end_date harus berformat YYYY-MM-DD"
	}
	if e.EndDate < e.StartDate {
		return "end_date tidak boleh sebelum start_date"
	}
	if e.Budget < 0 {
		return "budget tidak boleh negatif"
	}
	switch e.Status {
	case "planned", "ongoing", "done", "cancelled":
		return ""
	}
	return "status harus planned, ongoing, done, atau cancelled"
}

// GET /api/events
func listEvents(w http.ResponseWriter, r *http.Request) {
	rows, err := db.Query(r.Context(), `SELECT `+eventColumns+` FROM events ORDER BY start_date, id`)
	if err != nil {
		sendDBError(w, err)
		return
	}
	defer rows.Close()

	events := []Event{}
	for rows.Next() {
		var e Event
		if err := rows.Scan(e.fields()...); err != nil {
			sendDBError(w, err)
			return
		}
		events = append(events, e)
	}
	if err := rows.Err(); err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, events)
}

// GET /api/events/{id}
func getEvent(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var e Event
	err := db.QueryRow(r.Context(), `SELECT `+eventColumns+` FROM events WHERE id = $1`, id).Scan(e.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, e)
}

// POST /api/events
func createEvent(w http.ResponseWriter, r *http.Request) {
	var e Event
	if !readJSON(w, r, &e) {
		return
	}
	if message := e.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		INSERT INTO events (name, period, start_date, end_date, location, pic, status, budget)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING `+eventColumns,
		e.Name, e.Period, e.StartDate, e.EndDate, e.Location, e.PIC, e.Status, e.Budget,
	).Scan(e.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusCreated, e)
}

// PUT /api/events/{id}
func updateEvent(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var e Event
	if !readJSON(w, r, &e) {
		return
	}
	if message := e.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		UPDATE events
		SET name = $1, period = $2, start_date = $3, end_date = $4, location = $5, pic = $6, status = $7, budget = $8
		WHERE id = $9
		RETURNING `+eventColumns,
		e.Name, e.Period, e.StartDate, e.EndDate, e.Location, e.PIC, e.Status, e.Budget, id,
	).Scan(e.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, e)
}

// DELETE /api/events/{id}
func deleteEvent(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	result, err := db.Exec(r.Context(), `DELETE FROM events WHERE id = $1`, id)
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23503" {
		sendError(w, http.StatusConflict, "Event masih punya pengeluaran. Hapus pengeluarannya dulu atau ubah status menjadi cancelled")
		return
	}
	if err != nil {
		sendDBError(w, err)
		return
	}
	if result.RowsAffected() == 0 {
		sendError(w, http.StatusNotFound, "Data tidak ditemukan")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
