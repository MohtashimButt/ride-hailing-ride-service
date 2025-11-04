-- Ride-Service schema
-- Separate DB per service (microservice architecture)

CREATE TABLE IF NOT EXISTS rides (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    customer_first_name VARCHAR(100) NOT NULL,
    customer_last_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    src_longitude NUMERIC(10,6) NOT NULL,
    src_latitude NUMERIC(10,6) NOT NULL,
    dest_longitude NUMERIC(10,6) NOT NULL,
    dest_latitude NUMERIC(10,6) NOT NULL,
    distance_km NUMERIC(10,3) NOT NULL,
    duration_min NUMERIC(10,2) NOT NULL,
    fare_estimate NUMERIC(10,2) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'requested',
    accepted_by_captain_id INTEGER NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS rides_status_idx ON rides(status);
CREATE INDEX IF NOT EXISTS rides_customer_id_idx ON rides(customer_id);

-- Create (or replace) the update function (top-level DDL)
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if present, then create trigger to call function before update
DROP TRIGGER IF EXISTS rides_set_updated_at ON rides;

CREATE TRIGGER rides_set_updated_at
BEFORE UPDATE ON rides
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
