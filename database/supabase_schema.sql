-- Departments Table
CREATE TABLE departments (
  dept_id SERIAL PRIMARY KEY,
  dept_name VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert Default Departments
INSERT INTO departments (dept_name) VALUES
  ('Electrical Department'),
  ('Water Department'),
  ('Sanitation Department'),
  ('Maintenance Department'),
  ('Security Department'),
  ('IT Support');

-- Complaints Table
CREATE TABLE complaints (
  complaint_id SERIAL PRIMARY KEY,
  user_email VARCHAR,
  department_id INTEGER REFERENCES departments(dept_id),
  complaint_text TEXT,
  priority VARCHAR,
  status VARCHAR DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  category VARCHAR,
  confidence_score FLOAT,
  email TEXT
);
