-- 创建users表
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
  project TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建nodes表
CREATE TABLE IF NOT EXISTS nodes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  date TIMESTAMP NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('published', 'hidden')),
  position JSONB NOT NULL,
  label_position JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建assignments表
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id),
  student_name TEXT NOT NULL,
  node_id TEXT NOT NULL REFERENCES nodes(id),
  node_title TEXT NOT NULL,
  submitted_date TIMESTAMP,
  status TEXT NOT NULL CHECK (status IN ('pending', 'submitted', 'graded')),
  file_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建project_settings表
CREATE TABLE IF NOT EXISTS project_settings (
  id TEXT PRIMARY KEY,
  project_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  description TEXT NOT NULL,
  objectives JSONB NOT NULL,
  duration TEXT NOT NULL,
  total_nodes INTEGER NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 创建函数来创建表
CREATE OR REPLACE FUNCTION create_users_table() RETURNS void AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
      project TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_nodes_table() RETURNS void AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'nodes') THEN
    CREATE TABLE nodes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TIMESTAMP NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('published', 'hidden')),
      position JSONB NOT NULL,
      label_position JSONB NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_assignments_table() RETURNS void AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'assignments') THEN
    CREATE TABLE assignments (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES users(id),
      student_name TEXT NOT NULL,
      node_id TEXT NOT NULL REFERENCES nodes(id),
      node_title TEXT NOT NULL,
      submitted_date TIMESTAMP,
      status TEXT NOT NULL CHECK (status IN ('pending', 'submitted', 'graded')),
      file_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_project_settings_table() RETURNS void AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'project_settings') THEN
    CREATE TABLE project_settings (
      id TEXT PRIMARY KEY,
      project_name TEXT NOT NULL,
      company_name TEXT NOT NULL,
      description TEXT NOT NULL,
      objectives JSONB NOT NULL,
      duration TEXT NOT NULL,
      total_nodes INTEGER NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );
  END IF;
END;
$$ LANGUAGE plpgsql;