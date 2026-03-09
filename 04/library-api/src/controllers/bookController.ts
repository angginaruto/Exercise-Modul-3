import { Request, Response } from "express";
import pool from "../config/db";

// GET /books?search=...&genre=...
export const getAllBooks = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { search, genre } = req.query;

    let query = "SELECT * FROM books WHERE 1=1";
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND title ILIKE $${params.length}`;
    }

    if (genre) {
      params.push(genre);
      query += ` AND genre ILIKE $${params.length}`;
    }

    query += " ORDER BY id ASC";

    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /books/:id
export const getBookById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM books WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// POST /books
export const createBook = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { title, genre, price, published_date, author_id } = req.body;

    if (!title) {
      res.status(400).json({ message: "title is required" });
      return;
    }

    if (author_id) {
      const author = await pool.query("SELECT id FROM authors WHERE id = $1", [
        author_id,
      ]);
      if (author.rows.length === 0) {
        res.status(404).json({ message: "Author not found" });
        return;
      }
    }

    const result = await pool.query(
      `INSERT INTO books (title, genre, price, published_date, author_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        title,
        genre || null,
        price || null,
        published_date || null,
        author_id || null,
      ],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// PATCH /books/:id
export const updateBook = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, genre, price, published_date, author_id } = req.body;

    const existing = await pool.query("SELECT * FROM books WHERE id = $1", [
      id,
    ]);
    if (existing.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    const current = existing.rows[0];

    if (author_id) {
      const author = await pool.query("SELECT id FROM authors WHERE id = $1", [
        author_id,
      ]);
      if (author.rows.length === 0) {
        res.status(404).json({ message: "Author not found" });
        return;
      }
    }

    const result = await pool.query(
      `UPDATE books
       SET title = $1, genre = $2, price = $3, published_date = $4, author_id = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 RETURNING *`,
      [
        title ?? current.title,
        genre ?? current.genre,
        price ?? current.price,
        published_date ?? current.published_date,
        author_id ?? current.author_id,
        id,
      ],
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// DELETE /books/:id
export const deleteBook = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM books WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res
      .status(200)
      .json({ message: "Book deleted successfully", book: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /books-with-authors
export const getBooksWithAuthors = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT b.title, b.genre, a.name AS author_name
      FROM books b
      LEFT JOIN authors a ON a.id = b.author_id
      ORDER BY b.id ASC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /books/average-price
export const getAveragePricePerGenre = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT genre, ROUND(AVG(price), 2) AS average_price
      FROM books
      WHERE genre IS NOT NULL
      GROUP BY genre
      ORDER BY genre ASC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /books/most-expensive
export const getMostExpensivePerAuthor = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT ON (b.author_id)
        a.name AS author_name,
        b.title,
        b.price
      FROM books b
      LEFT JOIN authors a ON a.id = b.author_id
      ORDER BY b.author_id, b.price DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /books/ranking
export const getBookPriceRanking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        title,
        price,
        RANK() OVER (ORDER BY price DESC) AS ranking
      FROM books
      WHERE price IS NOT NULL
      ORDER BY ranking ASC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};
