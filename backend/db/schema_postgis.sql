-- ==============================================================================
-- Project WhaleLink — PostGIS 3.4 Spatial Database Schema
-- Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD)
-- ==============================================================================
-- Implements TODO-201 to TODO-204:
--   1. Extensions: postgis, postgis_topology, uuid-ossp
--   2. vessel_positions (with EPSG:4326 Point geometry and GIST index)
--   3. whale_sightings (with Point geometry, buffer polygon, and confidence metrics)
--   4. risk_sectors (spatial grid sectors with collision scores)
--   5. collision_alerts_log (audit log for real-time proximity alerts)
--   6. speed_directives (vessel speed advisory and compliance log)
-- ==============================================================================

-- 1. Spatial Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 2. AIS Vessel Positions
CREATE TABLE IF NOT EXISTS vessel_positions (
    id SERIAL PRIMARY KEY,
    mmsi VARCHAR(20) NOT NULL,
    vessel_name VARCHAR(100) NOT NULL,
    vessel_type VARCHAR(50) NOT NULL,
    call_sign VARCHAR(20),
    flag VARCHAR(10),
    length_m NUMERIC(6, 2),
    beam_m NUMERIC(6, 2),
    lat DOUBLE PRECISION NOT NULL,
    lon DOUBLE PRECISION NOT NULL,
    geom GEOMETRY(Point, 4326),
    sog_knots NUMERIC(5, 2) NOT NULL,
    cog_deg NUMERIC(5, 2) NOT NULL,
    heading_deg NUMERIC(5, 2),
    nav_status VARCHAR(50),
    destination VARCHAR(100),
    eta_utc VARCHAR(30),
    draught_m NUMERIC(5, 2),
    is_in_whale_zone BOOLEAN DEFAULT FALSE,
    distance_to_nearest_whale_m NUMERIC(10, 2),
    timestamp_utc TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Auto-update geometry from lat/lon
CREATE OR REPLACE FUNCTION update_vessel_geom() RETURNS TRIGGER AS $$
BEGIN
    NEW.geom = ST_SetSRID(ST_MakePoint(NEW.lon, NEW.lat), 4326);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_vessel_geom ON vessel_positions;
CREATE TRIGGER trg_vessel_geom
BEFORE INSERT OR UPDATE OF lat, lon ON vessel_positions
FOR EACH ROW EXECUTE FUNCTION update_vessel_geom();

CREATE INDEX IF NOT EXISTS idx_vessel_mmsi ON vessel_positions(mmsi);
CREATE INDEX IF NOT EXISTS idx_vessel_time ON vessel_positions(timestamp_utc DESC);
CREATE INDEX IF NOT EXISTS idx_vessel_geom ON vessel_positions USING GIST (geom);

-- 3. SBBWD Blue Whale Detections / Sightings
CREATE TABLE IF NOT EXISTS whale_sightings (
    id SERIAL PRIMARY KEY,
    detection_id VARCHAR(50) UNIQUE NOT NULL,
    scene_id VARCHAR(100) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lon DOUBLE PRECISION NOT NULL,
    geom GEOMETRY(Point, 4326),
    buffer_geom GEOMETRY(Polygon, 4326), -- 1,000m precautionary buffer
    confidence DOUBLE PRECISION NOT NULL CHECK (confidence >= 0.0 AND confidence <= 1.0),
    aspect_ratio NUMERIC(5, 2) NOT NULL,
    estimated_length_m NUMERIC(5, 2),
    collision_risk_tier VARCHAR(20) NOT NULL DEFAULT 'MODERATE', -- CRITICAL, HIGH, MODERATE, LOW
    morphology_status VARCHAR(30) DEFAULT 'VERIFIED',
    acquisition_date DATE NOT NULL,
    timestamp_utc TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Auto-update point & precautionary buffer geometry
CREATE OR REPLACE FUNCTION update_whale_geom() RETURNS TRIGGER AS $$
BEGIN
    NEW.geom = ST_SetSRID(ST_MakePoint(NEW.lon, NEW.lat), 4326);
    -- 1000m buffer cast via geography
    NEW.buffer_geom = ST_Buffer(ST_SetSRID(ST_MakePoint(NEW.lon, NEW.lat), 4326)::geography, 1000)::geometry;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_whale_geom ON whale_sightings;
CREATE TRIGGER trg_whale_geom
BEFORE INSERT OR UPDATE OF lat, lon ON whale_sightings
FOR EACH ROW EXECUTE FUNCTION update_whale_geom();

CREATE INDEX IF NOT EXISTS idx_whale_det_id ON whale_sightings(detection_id);
CREATE INDEX IF NOT EXISTS idx_whale_geom ON whale_sightings USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_whale_buffer ON whale_sightings USING GIST (buffer_geom);
CREATE INDEX IF NOT EXISTS idx_whale_time ON whale_sightings(timestamp_utc DESC);

-- 4. Spatial Collision Risk Sectors
CREATE TABLE IF NOT EXISTS risk_sectors (
    id SERIAL PRIMARY KEY,
    sector_id VARCHAR(30) UNIQUE NOT NULL,
    lon_min DOUBLE PRECISION NOT NULL,
    lat_min DOUBLE PRECISION NOT NULL,
    lon_max DOUBLE PRECISION NOT NULL,
    lat_max DOUBLE PRECISION NOT NULL,
    geom GEOMETRY(Polygon, 4326),
    risk_score NUMERIC(5, 4) NOT NULL,
    tier VARCHAR(20) NOT NULL,
    vessel_density NUMERIC(8, 4) DEFAULT 0.0,
    whale_probability NUMERIC(8, 4) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_sector_geom() RETURNS TRIGGER AS $$
BEGIN
    NEW.geom = ST_MakeEnvelope(NEW.lon_min, NEW.lat_min, NEW.lon_max, NEW.lat_max, 4326);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sector_geom ON risk_sectors;
CREATE TRIGGER trg_sector_geom
BEFORE INSERT OR UPDATE OF lon_min, lat_min, lon_max, lat_max ON risk_sectors
FOR EACH ROW EXECUTE FUNCTION update_sector_geom();

CREATE INDEX IF NOT EXISTS idx_sector_geom ON risk_sectors USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_sector_tier ON risk_sectors(tier);

-- 5. Collision Risk Alerts Log
CREATE TABLE IF NOT EXISTS collision_alerts_log (
    id SERIAL PRIMARY KEY,
    alert_id VARCHAR(50) UNIQUE NOT NULL,
    severity VARCHAR(20) NOT NULL, -- CRITICAL, HIGH, MODERATE, LOW
    vessel_mmsi VARCHAR(20) NOT NULL,
    vessel_name VARCHAR(100) NOT NULL,
    whale_detection_id VARCHAR(50) NOT NULL,
    cpa_m NUMERIC(8, 2) NOT NULL,
    tcpa_min NUMERIC(6, 2) NOT NULL,
    advisory_action TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'ACTIVE', -- ACTIVE, ACKNOWLEDGED, RESOLVED, DISMISSED
    acknowledged_by VARCHAR(50),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    timestamp_utc TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alert_id ON collision_alerts_log(alert_id);
CREATE INDEX IF NOT EXISTS idx_alert_severity ON collision_alerts_log(severity);
CREATE INDEX IF NOT EXISTS idx_alert_mmsi ON collision_alerts_log(vessel_mmsi);
CREATE INDEX IF NOT EXISTS idx_alert_time ON collision_alerts_log(timestamp_utc DESC);

-- 6. Vessel Speed Directives
CREATE TABLE IF NOT EXISTS speed_directives (
    id SERIAL PRIMARY KEY,
    directive_id VARCHAR(50) UNIQUE NOT NULL,
    vessel_mmsi VARCHAR(20) NOT NULL,
    vessel_name VARCHAR(100) NOT NULL,
    target_speed_knots NUMERIC(4, 1) DEFAULT 10.0,
    current_speed_knots NUMERIC(4, 1) NOT NULL,
    status VARCHAR(30) DEFAULT 'ISSUED', -- ISSUED, COMPLIED, VIOLATED, CANCELLED
    issued_via VARCHAR(50) DEFAULT 'AIS_SAFETY_BROADCAST',
    issued_at_utc TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    complied_at_utc TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_directive_vessel ON speed_directives(vessel_mmsi);
CREATE INDEX IF NOT EXISTS idx_directive_status ON speed_directives(status);
