-- PostgreSQL. Run in the analytics database.
CREATE TABLE IF NOT EXISTS after_game_events (
    event_id uuid PRIMARY KEY,
    schema_version smallint NOT NULL CHECK (schema_version > 0),
    session_id uuid NOT NULL,
    occurred_at timestamptz NOT NULL,
    name text NOT NULL,
    round_id uuid,
    game_id text,
    position smallint CHECK (position > 0),
    duration_ms integer CHECK (duration_ms >= 0),
    properties jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(properties) = 'object')
);

CREATE INDEX IF NOT EXISTS after_game_events_name_time
    ON after_game_events (name, occurred_at);

CREATE INDEX IF NOT EXISTS after_game_events_round_time
    ON after_game_events (round_id, occurred_at) WHERE round_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS after_game_events_session_time
    ON after_game_events (session_id, occurred_at);

CREATE INDEX IF NOT EXISTS after_game_events_game_time
    ON after_game_events (game_id, occurred_at) WHERE game_id IS NOT NULL;
