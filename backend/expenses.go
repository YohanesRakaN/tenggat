package main

import "net/http"

type Expense struct {
	ID          int64  `json:"id"`
	EventID     int64  `json:"event_id"`
	Description string `json:"description"`
	Amount      int64  `json:"amount"` // rupiah
	SpentOn     string `json:"spent_on"`
	PaidBy      string `json:"paid_by"`
}

// Kolom yang dibaca. Urutannya harus sama dengan fields().
const expenseColumns = `id, event_id, description, amount, spent_on::text, paid_by`

func (x *Expense) fields() []any {
	return []any{&x.ID, &x.EventID, &x.Description, &x.Amount, &x.SpentOn, &x.PaidBy}
}

// validate mengembalikan pesan kesalahan, atau "" jika data benar.
func (x *Expense) validate() string {
	if x.EventID == 0 || x.Description == "" {
		return "event_id dan description wajib diisi"
	}
	if x.Amount <= 0 {
		return "amount harus lebih dari 0"
	}
	if !validDate(x.SpentOn) {
		return "spent_on harus berformat YYYY-MM-DD"
	}
	return ""
}

// GET /api/expenses atau /api/expenses?event_id=1
func listExpenses(w http.ResponseWriter, r *http.Request) {
	eventID, ok := readEventFilter(w, r)
	if !ok {
		return
	}
	rows, err := db.Query(r.Context(), `
		SELECT `+expenseColumns+` FROM expenses
		WHERE $1::bigint = 0 OR event_id = $1
		ORDER BY spent_on, id`, eventID)
	if err != nil {
		sendDBError(w, err)
		return
	}
	defer rows.Close()

	expenses := []Expense{}
	for rows.Next() {
		var x Expense
		if err := rows.Scan(x.fields()...); err != nil {
			sendDBError(w, err)
			return
		}
		expenses = append(expenses, x)
	}
	if err := rows.Err(); err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, expenses)
}

// GET /api/expenses/{id}
func getExpense(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var x Expense
	err := db.QueryRow(r.Context(), `SELECT `+expenseColumns+` FROM expenses WHERE id = $1`, id).Scan(x.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, x)
}

// POST /api/expenses
func createExpense(w http.ResponseWriter, r *http.Request) {
	var x Expense
	if !readJSON(w, r, &x) {
		return
	}
	if message := x.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		INSERT INTO expenses (event_id, description, amount, spent_on, paid_by)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING `+expenseColumns,
		x.EventID, x.Description, x.Amount, x.SpentOn, x.PaidBy,
	).Scan(x.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusCreated, x)
}

// PUT /api/expenses/{id}
func updateExpense(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var x Expense
	if !readJSON(w, r, &x) {
		return
	}
	if message := x.validate(); message != "" {
		sendError(w, http.StatusBadRequest, message)
		return
	}
	err := db.QueryRow(r.Context(), `
		UPDATE expenses
		SET event_id = $1, description = $2, amount = $3, spent_on = $4, paid_by = $5
		WHERE id = $6
		RETURNING `+expenseColumns,
		x.EventID, x.Description, x.Amount, x.SpentOn, x.PaidBy, id,
	).Scan(x.fields()...)
	if err != nil {
		sendDBError(w, err)
		return
	}
	sendJSON(w, http.StatusOK, x)
}

// DELETE /api/expenses/{id}
func deleteExpense(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	result, err := db.Exec(r.Context(), `DELETE FROM expenses WHERE id = $1`, id)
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
