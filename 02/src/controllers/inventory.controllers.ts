// src/controllers/inventory.controllers.ts
import fs from "fs/promises";
import path from "path";
import pkg from "express";
import type { Request, Response } from "express";
import { fileURLToPath } from "url";

const express = pkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataPath = path.join(__dirname, "../data/inventory.json");

type Inventory = {
  id: number;
  name: string;
  description: string;
  category: string;
  stock: number;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
};

const readData = async (): Promise<Inventory[]> => {
  const data = await fs.readFile(dataPath, "utf-8");
  return JSON.parse(data);
};

const writeData = async (data: Inventory[]) => {
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2));
};

// ====================== CONTROLLERS ======================

export const createInventory = async (req: Request, res: Response) => {
  try {
    const { name, description, category, stock } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Name is required" });
    }
    if (stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    const inventories = await readData();
    const newId =
      inventories.length > 0
        ? Math.max(...inventories.map((item) => item.id)) + 1
        : 1;

    const newInventory: Inventory = {
      id: newId,
      name,
      description,
      category,
      stock,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      deletedAt: null,
    };

    inventories.push(newInventory);
    await writeData(inventories);

    return res.status(201).json({
      message: "Inventory created successfully",
      data: newInventory,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllInventory = async (req: Request, res: Response) => {
  try {
    const { search, category } = req.query;

    let inventories = await readData();
    inventories = inventories.filter((item) => item.deletedAt === null);

    if (search) {
      const keyword = String(search).toLowerCase();
      inventories = inventories.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword),
      );
    }

    if (category) {
      inventories = inventories.filter((item) => item.category === category);
    }

    return res.status(200).json({ message: "Success", data: inventories });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getInventoryById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const inventories = await readData();

    const item = inventories.find(
      (inv) => inv.id === id && inv.deletedAt === null,
    );

    if (!item) {
      return res.status(404).json({ message: "Inventory not found" });
    }

    return res.status(200).json({ message: "Success", data: item });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateInventory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name, description, category, stock } = req.body;

    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    const inventories = await readData();
    const index = inventories.findIndex(
      (inv) => inv.id === id && inv.deletedAt === null,
    );

    if (index === -1) {
      return res.status(404).json({ message: "Inventory not found" });
    }

    const current = inventories[index];

    inventories[index] = {
      ...current,
      name: name ?? current.name,
      description: description ?? current.description,
      category: category ?? current.category,
      stock: stock ?? current.stock,
      updatedAt: new Date().toISOString(),
    };

    await writeData(inventories);

    return res.status(200).json({
      message: "Inventory updated successfully",
      data: inventories[index],
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteInventory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const inventories = await readData();

    const index = inventories.findIndex(
      (inv) => inv.id === id && inv.deletedAt === null,
    );

    if (index === -1) {
      return res.status(404).json({ message: "Inventory not found" });
    }

    inventories[index].deletedAt = new Date().toISOString();
    await writeData(inventories);

    return res.status(200).json({ message: "Inventory deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const hardDeleteInventory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    let inventories = await readData();

    const exists = inventories.some((inv) => inv.id === id);
    if (!exists) {
      return res.status(404).json({ message: "Inventory not found" });
    }

    inventories = inventories.filter((inv) => inv.id !== id);
    await writeData(inventories);

    return res.status(200).json({ message: "Inventory permanently deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
