-- Create authors table
CREATE TABLE IF NOT EXISTS authors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  birth_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  genre VARCHAR(100),
  price NUMERIC(10, 2),
  published_date DATE,
  author_id INT REFERENCES authors(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: seed data
INSERT INTO authors (name, email, birth_date) VALUES
  ('Andrea Hirata', 'andrea@example.com', '1967-10-24'),
  ('Pramoedya Ananta Toer', 'pram@example.com', '1925-02-06')
ON CONFLICT DO NOTHING;

INSERT INTO books (title, genre, price, published_date, author_id) VALUES
  ('Laskar Pelangi', 'Drama', 90000, '2005-01-01', 1),
  ('Sang Pemimpi', 'Drama', 85000, '2006-01-01', 1),
  ('Bumi Manusia', 'Historical Fiction', 95000, '1980-01-01', 2),
  ('Anak Semua Bangsa', 'Historical Fiction', 90000, '1981-01-01', 2)
ON CONFLICT DO NOTHING;
