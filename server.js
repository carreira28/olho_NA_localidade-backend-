import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./src/routes/authRoutes.js";
import ocorrenciasRoutes from "./src/routes/ocorrenciasRoutes.js";
import categoriaRoutes from "./src/routes/categoriaRoutes.js";
import departamentoRoutes from "./src/routes/departamentoRoutes.js";
import utilizadoresRoutes from "./src/routes/utilizadoresRoutes.js";
import { notFound, errorHandler } from "./src/middlewares/errorHandler.js";

const app = express();

const origensPermitidas = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(express.json());
app.use(cors({ origin: origensPermitidas }));
app.use(morgan("dev"));

const PORT = process.env.SERVER_PORT || 3000;

app.use("/auth", authRoutes);
app.use("/api", ocorrenciasRoutes);
app.use("/gestaoCategoria", categoriaRoutes);
app.use("/gestaoDepartamento", departamentoRoutes);
app.use("/gestaoUtilizadores", utilizadoresRoutes);
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor a correr em http://localhost:${PORT}`);
});
