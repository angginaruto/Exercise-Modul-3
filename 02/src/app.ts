import express from "express";
import inventoryRouter from "./routes/inventory.router.ts";

const app = express();

app.use(express.json());
app.use("/inventory", inventoryRouter);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
