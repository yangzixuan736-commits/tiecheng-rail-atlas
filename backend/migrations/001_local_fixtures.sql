-- Isolated development fixtures. This table cannot confer identity, ownership or access.
CREATE TABLE tc_b01.local_fixtures (
    code text PRIMARY KEY CHECK (code LIKE 'demo-%'),
    label text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
