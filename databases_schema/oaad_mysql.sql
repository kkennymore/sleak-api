-- OAAD Subsidiary Website Database Schema (Expanded)

-- 1. USERS
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'mentor', 'student') DEFAULT 'student',
    discipline VARCHAR(255),
    profile_picture TEXT,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. MENTORSHIP AREAS
CREATE TABLE mentorship_areas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

-- 3. TRAINING SESSIONS
CREATE TABLE training_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    area_id INT NOT NULL,
    mentor_id INT,
    scheduled_date DATETIME,
    mode ENUM('online', 'offline') DEFAULT 'online',
    duration_minutes INT,
    description TEXT,
    FOREIGN KEY (area_id) REFERENCES mentorship_areas(id),
    FOREIGN KEY (mentor_id) REFERENCES users(id)
);

-- 4. READING MATERIALS
CREATE TABLE reading_materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    file_url TEXT,
    file_type ENUM('pdf', 'docx', 'video', 'audio') DEFAULT 'pdf',
    area_id INT,
    uploaded_by INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES mentorship_areas(id),
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- 5. USER ACTIVITIES
CREATE TABLE user_activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_id INT NOT NULL,
    completed_at DATETIME,
    attendance BOOLEAN DEFAULT FALSE,
    feedback TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (session_id) REFERENCES training_sessions(id)
);

-- 6. ASSESSMENTS
CREATE TABLE assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    question TEXT NOT NULL,
    options JSON,
    correct_option VARCHAR(10),
    marks INT DEFAULT 1,
    FOREIGN KEY (session_id) REFERENCES training_sessions(id)
);

-- 7. USER ASSESSMENTS
CREATE TABLE user_assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    assessment_id INT NOT NULL,
    selected_option VARCHAR(10),
    is_correct BOOLEAN,
    score INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (assessment_id) REFERENCES assessments(id)
);

-- 8. SCORE SUMMARY
CREATE TABLE score_summary (
    user_id INT PRIMARY KEY,
    total_score INT DEFAULT 0,
    cumulative_score INT DEFAULT 0,
    grade ENUM('Excellent', 'Good', 'Pass', 'Ordinary') GENERATED ALWAYS AS (
        CASE 
            WHEN cumulative_score >= 90 THEN 'Excellent'
            WHEN cumulative_score >= 75 THEN 'Good'
            WHEN cumulative_score >= 50 THEN 'Pass'
            ELSE 'Ordinary'
        END
    ) STORED,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 9. PAYMENTS
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    amount DECIMAL(10,2),
    payment_pin VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    payment_method ENUM('flutterwave', 'paystack', 'seerbit') DEFAULT 'paystack',
    receipt_url TEXT,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 10. UPLOADS (e.g. Essays/Projects)
CREATE TABLE uploads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    title VARCHAR(255),
    file_url TEXT,
    type ENUM('essay', 'research', 'story') DEFAULT 'essay',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 11. AUTH LOGS
CREATE TABLE auth_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    event_type ENUM('login', 'logout', 'password_reset'),
    ip_address VARCHAR(50),
    user_agent TEXT,
    event_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 12. NOTIFICATIONS
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 13. CERTIFICATES
CREATE TABLE certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_id INT,
    certificate_url TEXT,
    awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (session_id) REFERENCES training_sessions(id)
);

-- 14. SCHOLARSHIPS
CREATE TABLE scholarships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    country VARCHAR(100),
    description TEXT,
    eligibility TEXT,
    deadline DATE
);

-- 15. USER SCHOLARSHIP APPLICATIONS
CREATE TABLE user_scholarships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    scholarship_id INT,
    status ENUM('applied', 'shortlisted', 'approved', 'rejected') DEFAULT 'applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (scholarship_id) REFERENCES scholarships(id)
);

-- 16. PASSWORD RESETS
CREATE TABLE password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    reset_token VARCHAR(255),
    is_used BOOLEAN DEFAULT FALSE,
    expires_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 17. SYSTEM SETTINGS (config)
CREATE TABLE system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    key_name VARCHAR(100) UNIQUE,
    value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
