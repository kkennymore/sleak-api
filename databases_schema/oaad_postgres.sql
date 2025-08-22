-- ENUM Types
CREATE TYPE user_role AS ENUM ('admin', 'mentor', 'student');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE session_mode AS ENUM ('online', 'offline');
CREATE TYPE file_type AS ENUM ('pdf', 'docx', 'video', 'audio');
CREATE TYPE grade_type AS ENUM ('Excellent', 'Good', 'Pass', 'Ordinary');
CREATE TYPE payment_method AS ENUM ('flutterwave', 'paystack', 'seerbit');
CREATE TYPE upload_type AS ENUM ('essay', 'research', 'story');
CREATE TYPE event_type_enum AS ENUM ('login', 'logout', 'password_reset');
CREATE TYPE application_status AS ENUM ('applied', 'shortlisted', 'approved', 'rejected');

-- USERS
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'student',
    discipline VARCHAR(255),
    profile_picture TEXT,
    status user_status DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MENTORSHIP AREAS
CREATE TABLE mentorship_areas (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

-- TRAINING SESSIONS
CREATE TABLE training_sessions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    area_id INT NOT NULL REFERENCES mentorship_areas(id),
    mentor_id INT REFERENCES users(id),
    scheduled_date TIMESTAMP,
    mode session_mode DEFAULT 'online',
    duration_minutes INT,
    description TEXT
);

-- READING MATERIALS
CREATE TABLE reading_materials (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    file_url TEXT,
    file_type file_type DEFAULT 'pdf',
    area_id INT REFERENCES mentorship_areas(id),
    uploaded_by INT REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- USER ACTIVITIES
CREATE TABLE user_activities (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    session_id INT NOT NULL REFERENCES training_sessions(id),
    completed_at TIMESTAMP,
    attendance BOOLEAN DEFAULT FALSE,
    feedback TEXT
);

-- ASSESSMENTS
CREATE TABLE assessments (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL REFERENCES training_sessions(id),
    question TEXT NOT NULL,
    options JSON,
    correct_option VARCHAR(10),
    marks INT DEFAULT 1
);

-- USER ASSESSMENTS
CREATE TABLE user_assessments (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    assessment_id INT NOT NULL REFERENCES assessments(id),
    selected_option VARCHAR(10),
    is_correct BOOLEAN,
    score INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SCORE SUMMARY
CREATE TABLE score_summary (
    user_id INT PRIMARY KEY REFERENCES users(id),
    total_score INT DEFAULT 0,
    cumulative_score INT DEFAULT 0,
    grade grade_type GENERATED ALWAYS AS (
        CASE 
            WHEN cumulative_score >= 90 THEN 'Excellent'
            WHEN cumulative_score >= 75 THEN 'Good'
            WHEN cumulative_score >= 50 THEN 'Pass'
            ELSE 'Ordinary'
        END
    ) STORED
);

-- PAYMENTS
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    amount DECIMAL(10,2),
    payment_pin VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    payment_method payment_method DEFAULT 'paystack',
    receipt_url TEXT,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- UPLOADS
CREATE TABLE uploads (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    title VARCHAR(255),
    file_url TEXT,
    type upload_type DEFAULT 'essay',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AUTH LOGS
CREATE TABLE auth_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    event_type event_type_enum,
    ip_address VARCHAR(50),
    user_agent TEXT,
    event_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NOTIFICATIONS
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CERTIFICATES
CREATE TABLE certificates (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    session_id INT REFERENCES training_sessions(id),
    certificate_url TEXT,
    awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SCHOLARSHIPS
CREATE TABLE scholarships (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    country VARCHAR(100),
    description TEXT,
    eligibility TEXT,
    deadline DATE
);

-- USER SCHOLARSHIPS
CREATE TABLE user_scholarships (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    scholarship_id INT REFERENCES scholarships(id),
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSWORD RESETS
CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    reset_token VARCHAR(255),
    is_used BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SYSTEM SETTINGS
CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    key_name VARCHAR(100) UNIQUE,
    value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
