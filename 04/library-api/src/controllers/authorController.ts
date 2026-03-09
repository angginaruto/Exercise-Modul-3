import { Request, Response } from "express";
import pool from "../config/db";

// GET /authors
export const getAllAuthors = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query("SELECT * FROM authors ORDER BY id ASC");
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /authors/:id
export const getAuthorById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM authors WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Author not found" });
      return;
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// POST /authors
export const createAuthor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, birth_date } = req.body;

    if (!name || !email) {
      res.status(400).json({ message: "name and email are required" });
      return;
    }

    const result = await pool.query(
      "INSERT INTO authors (name, email, birth_date) VALUES ($1, $2, $3) RETURNING *",
      [name, email, birth_date || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      res.status(409).json({ message: "Email already exists" });
      return;
    }
    res.status(500).json({ message: "Internal server error", error });
  }
};

// PATCH /authors/:id
export const updateAuthor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, email, birth_date } = req.body;

    const existing = await pool.query("SELECT * FROM authors WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      res.status(404).json({ message: "Author not found" });
      return;
    }

    const current = existing.rows[0];

    const result = await pool.query(
      `UPDATE authors 
       SET name = $1, email = $2, birth_date = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 RETURNING *`,
      [
        name ?? current.name,
        email ?? current.email,
        birth_date ?? current.birth_date,
        id,
      ]
    );

    res.status(200).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      res.status(409).json({ message: "Email already exists" });
      return;
    }
    res.status(500).json({ message: "Internal server error", error });
  }
};

// DELETE /authors/:id
export const deleteAuthor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query("DELETE FROM authors WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Author not found" });
      return;
    }

    res.status(200).json({ message: "Author deleted successfully", author: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

// GET /authors/book-count
export const getAuthorsWithBookCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT a.name AS author_name, COUNT(b.id) AS total_books
      FROM authors a
      LEFT JOIN books b ON b.author_id = a.id
      GROUP BY a.id, a.name
      ORDER BY total_books DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};
