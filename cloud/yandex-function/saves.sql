-- Выполнить один раз в консоли YDB (Query / SQL).
CREATE TABLE saves (
    user_id Utf8 NOT NULL,
    save_rev Uint64,
    state_json Utf8,
    updated_at Timestamp,
    PRIMARY KEY (user_id)
);
