import { Router } from "express";
import {
  createInventory,
  getAllInventory,
  getInventoryById,
  updateInventory,
  deleteInventory,
  hardDeleteInventory,
} from "../controllers/inventory.controllers.ts";

const router = Router();

// =======================
// CREATE
// POST /inventory
// =======================
router.post("/", createInventory);

// =======================
// GET ALL + search + filter
// GET /inventory
// =======================
router.get("/", getAllInventory);

// =======================
// GET BY ID
// GET /inventory/:id
// =======================
router.get("/:id", getInventoryById);

// =======================
// UPDATE
// PUT /inventory/:id
// =======================
router.put("/:id", updateInventory);

// =======================
// SOFT DELETE
// DELETE /inventory/:id
// =======================
router.delete("/:id", deleteInventory);

// =======================
// HARD DELETE (BONUS)
// DELETE /inventory/:id/hard
// =======================
router.delete("/:id/hard", hardDeleteInventory);

export default router;
