import { Router } from "express";

import {
  getAllAccounts,
  getEmployeeHistory,
  getCitizenHistory,
  updateUserAccount,
} from "../controllers/utilizadoresController.js";

import {
  authenticateToken,
  requirePerfil,
} from "../middlewares/authenticate.js";

const router = Router();

router.get(
  "/utilizadores",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  getAllAccounts,
);
router.get(
  "/utilizadores/funcionario/:id/historico",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  getEmployeeHistory,
);
router.get(
  "/utilizadores/cidadao/:id/historico",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  getCitizenHistory,
);

router.patch(
  "/utilizadores/:tipo/:id",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  updateUserAccount,
);

export default router;
