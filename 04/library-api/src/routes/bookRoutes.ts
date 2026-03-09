import { Router } from "express";
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getBooksWithAuthors,
  getAveragePricePerGenre,
  getMostExpensivePerAuthor,
  getBookPriceRanking,
} from "../controllers/bookController";

const router = Router();

router.get("/average-price", getAveragePricePerGenre);
router.get("/most-expensive", getMostExpensivePerAuthor);
router.get("/ranking", getBookPriceRanking);

router.get("/", getAllBooks);
router.get("/:id", getBookById);
router.post("/", createBook);
router.patch("/:id", updateBook);
router.delete("/:id", deleteBook);

export default router;
