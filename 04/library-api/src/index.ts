import express from "express";
import authorRoutes from "./routes/authorRoutes";
import bookRoutes from "./routes/bookRoutes";
import { getBooksWithAuthors } from "./controllers/bookController";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Routes
app.use("/authors", authorRoutes);
app.use("/books", bookRoutes);

// Additional endpoint
app.get("/books-with-authors", getBooksWithAuthors);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Library Management API is running 📚" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
