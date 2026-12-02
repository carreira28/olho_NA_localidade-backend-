import { Router } from "express";

import {
  getAllDepartments,
  getDepartment,
  createDepartments,
  updateDepartments,
} from "../controllers/departamentosController.js";

import {
  authenticateToken,
  requirePerfil,
} from "../middlewares/authenticate.js";

const router = Router();

router.get(
  "/departamentos",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  getAllDepartments,
);

router.get(
  "/departamentos/:id",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  getDepartment,
);

router.post(
  "/departamento",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  createDepartments,
);

router.patch(
  "/departamento/:id",
  authenticateToken,
  requirePerfil("ADMINISTRADOR", "SUPER ADMIN"),
  updateDepartments,
);

export default router;
