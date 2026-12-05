import * as authServices from "../services/authServices.js";

const signup = async (req, res, next) => {
  try {
    const resultado = await authServices.signup(req.body);
    return res.status(201).json(resultado);
  } catch (err) {
    next(err);
  }
};

const signin = async (req, res, next) => {
  try {
    const resultado = await authServices.signin(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const funcionario = await authServices.createEmployee(
      req.body,
      req.user.id,
    );
    return res.status(201).json(funcionario);
  } catch (err) {
    next(err);
  }
};

//quem sou eu (cidadão , admin, funcionario)
const me = (req, res) => res.status(200).json(req.user);

export { signup, signin, createEmployee, me };
