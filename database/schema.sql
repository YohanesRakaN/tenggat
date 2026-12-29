-- Jalankan sekali di SQL Editor Neon.

CREATE TABLE events (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT   NOT NULL,
  period      TEXT   NOT NULL,             -- contoh: 2026/2027
  start_date  DATE   NOT NULL,
  end_date    DATE   NOT NULL,
  location    TEXT   NOT NULL DEFAULT '',
  pic         TEXT   NOT NULL DEFAULT '',  -- penanggung jawab
  status      TEXT   NOT NULL DEFAULT 'planned'
              CHECK (status IN ('planned', 'ongoing', 'done', 'cancelled')),
  budget      BIGINT NOT NULL DEFAULT 0 CHECK (budget >= 0),  -- rupiah
  CHECK (end_date >= start_date)
);

-- Jika event dihapus, tugasnya ikut terhapus.
CREATE TABLE tasks (
  id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id  BIGINT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  title     TEXT   NOT NULL,
  pic       TEXT   NOT NULL DEFAULT '',
  due_date  DATE   NOT NULL,
  status    TEXT   NOT NULL DEFAULT 'todo'
            CHECK (status IN ('todo', 'doing', 'done'))
);

-- Event yang masih punya pengeluaran tidak bisa dihapus.
CREATE TABLE expenses (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id     BIGINT NOT NULL REFERENCES events (id),
  description  TEXT   NOT NULL,
  amount       BIGINT NOT NULL CHECK (amount > 0),  -- rupiah
  spent_on     DATE   NOT NULL,
  paid_by      TEXT   NOT NULL DEFAULT ''
);
