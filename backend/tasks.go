package main

import "net/http"

type Task struct {
	ID      int64  `json:"id"`
	EventID int64  `json:"event_id"`
	Title   string `json:"title"`
	PIC     string `json:"pic"`
	DueDate string `json:"due_date"`
	Status  string `json:"status"` // todo, doing, done
}

// Kolom yang dibaca. Urutannya harus sama dengan fields().
const taskColumns = `id, event_id, title, pic, due_date::text, status`

func (t *Task) fields() []any {
	return []any{&t.ID, &t.EventID, &t.Title, &t.PIC, &t.DueDate, &t.Status}
}

// validate mengembalikan pesan kesalahan, atau "" jika data benar.
func (t *Task) validate() string {
	if t.Status == "" {
		t.Status = "todo"
	}
	if t.EventID == 0 || t.Title == "" {
		return "event_id dan title wajib diisi"
	}
	if !validDate(t.DueDate) {
		return "due_date harus berformat YYYY-MM-DD"
	}
	switch t.Status {
	case "todo", "doing", "done":
		return ""
	}
	return "status harus todo, doing, atau done"
}

// GET /api/tasks atau /api/tasks?event_id=1
func listTasks(w http.ResponseWriter, r *http.Request) {
	eventID, ok := readEventFilter(w, r)
	if !ok {
		return
	}
	rows, err := db.Query(r.Context(), `
		SELECT `+taskColumns+` FROM tasks
		WHERE $1::bigint = 0 OR event_id = $1
		ORDER BY due_date, id`, eventID)
	if err != nil {
		sendDBError(w, err)
		return
	}
	defer rows.Close()

	tasks := []Task{}
	for rows.Next() {
		var t Task
		if err := rows.Scan(t.fields()...); err != nil {
			sendDBError(w, err)
			return
		}
		tasks = append(tasks, t)
	}
	if err := rows.Err(); err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, tasks)
}

// GET /api/tasks/{id}
func getTask(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var t Task
	err := db.QueryRow(r.Context(), `SELECT `+taskColumns+` FROM tasks WHERE id = $1`, id).Scan(t.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, t)
}

// POST /api/tasks
func createTask(w http.ResponseWriter, r *http.Request) {
	var t Task
	if !readJSON(w, r, &t) {
		return
	}
	if message := t.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		INSERT INTO tasks (event_id, title, pic, due_date, status)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING `+taskColumns,
		t.EventID, t.Title, t.PIC, t.DueDate, t.Status,
	).Scan(t.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusCreated, t)
}

// PUT /api/tasks/{id}
func updateTask(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var t Task
	if !readJSON(w, r, &t) {
		return
	}
	if message := t.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		UPDATE tasks
		SET event_id = $1, title = $2, pic = $3, due_date = $4, status = $5
		WHERE id = $6
		RETURNING `+taskColumns,
		t.EventID, t.Title, t.PIC, t.DueDate, t.Status, id,
	).Scan(t.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, t)
}

// DELETE /api/tasks/{id}
func deleteTask(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	result, err := db.Exec(r.Context(), `DELETE FROM tasks WHERE id = $1`, id)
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
