-- Ottran AI MySQL Schema Definition

CREATE DATABASE IF NOT EXISTS ottran_ai;
USE ottran_ai;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    role_id INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Cameras Table
CREATE TABLE IF NOT EXISTS cameras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(150) NOT NULL,
    url VARCHAR(255) NOT NULL,
    camera_type VARCHAR(50) DEFAULT 'rtsp',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Crowd Logs Table (Historical analytics)
CREATE TABLE IF NOT EXISTS crowd_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    camera_id INT NOT NULL,
    zone_name VARCHAR(100) NOT NULL,
    person_count INT DEFAULT 0,
    density_level VARCHAR(50) DEFAULT 'LOW',
    max_capacity INT DEFAULT 350,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (camera_id) REFERENCES cameras(id) ON DELETE CASCADE
);

-- 4. Risk Logs Table (Historical index)
CREATE TABLE IF NOT EXISTS risk_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    safety_index INT DEFAULT 100,
    risk_level VARCHAR(50) DEFAULT 'LOW',
    crowd_count INT DEFAULT 0,
    active_alerts INT DEFAULT 0,
    behavior_alerts INT DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    camera_id INT NOT NULL,
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'NEW',
    snapshot_url VARCHAR(500) NULL,
    description TEXT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (camera_id) REFERENCES cameras(id) ON DELETE CASCADE
);

-- 6. Missing Persons Table
CREATE TABLE IF NOT EXISTS missing_persons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    age INT NULL,
    gender VARCHAR(50) NULL,
    contact_number VARCHAR(50) NULL,
    photo_url VARCHAR(500) NOT NULL,
    embedding TEXT NULL,
    status VARCHAR(50) DEFAULT 'MISSING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
