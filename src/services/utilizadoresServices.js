import prisma from "../prisma/client.js";

const getAllAccounts = async () => {
  const [cidadaos, funcionarios, estados] = await Promise.all([
    prisma.cidadao.findMany({
      select: {
        id_cidadao: true,
        nome: true,
        email: true,
        data_registo: true,
        id_estado_conta: true,
        estadoConta: true,
      },
      orderBy: { nome: "asc" },
    }),
    prisma.funcionarioMunicipal.findMany({
      where: {
        perfil: {
          tipo_utilizador: {
            not: "SUPER ADMIN",
          },
        },
      },
      select: {
        id_funcionarioMunicipal: true,
        nome: true,
        email: true,
        data_registo: true,
        id_estado_conta: true,
        id_departamento: true,
        estadoConta: true,
        perfil: true,
        departamento: true,
      },
      orderBy: { nome: "asc" },
    }),
    prisma.estadoConta.findMany({ orderBy: { id_estado_conta: "asc" } }),
  ]);

  return { cidadaos, funcionarios, estados };
};

const getCitizenHistory = async (id) => {
  return prisma.historicoEstadoCidadao.findMany({
    where: {
      id_cidadao: id,
    },
    include: {
      estadoConta: true,
      admin: {
        select: {
          nome: true,
        },
      },
    },
    orderBy: {
      data_hora: "desc",
    },
  });
};

const getEmployeeHistory = async (id) => {
  return prisma.historicoEstadoFuncionario.findMany({
    where: {
      id_funcionarioMunicipal: id,
    },
    include: {
      estadoConta: true,
      admin: {
        select: {
          nome: true,
        },
      },
    },
    orderBy: {
      data_hora: "desc",
    },
  });
};

const emailEmUso = async (tx, email, tipo, id) => {
  const [cidadao, funcionario] = await Promise.all([
    tx.cidadao.findUnique({
      where: { email },
      select: { id_cidadao: true },
    }),
    tx.funcionarioMunicipal.findUnique({
      where: { email },
      select: { id_funcionarioMunicipal: true },
    }),
  ]);

  if (cidadao && !(tipo === "cidadao" && cidadao.id_cidadao === id)) {
    return true;
  }
  if (
    funcionario &&
    !(tipo === "funcionario" && funcionario.id_funcionarioMunicipal === id)
  ) {
    return true;
  }
  return false;
};

const updateUserAccount = async (id, tipo, data, idAdmin) => {
  const { nome, email } = data;
  const id_estado_conta = Number(data?.id_estado_conta);

  if (!Number.isInteger(id)) {
    const error = new Error("Identificador inválido");
    error.status = 400;
    throw error;
  }

  if (!nome || !email || !Number.isInteger(id_estado_conta)) {
    const error = new Error("Indica o nome, o email e o estado da conta");
    error.status = 400;
    throw error;
  }

  if (!["cidadao", "funcionario"].includes(tipo)) {
    const error = new Error("Tipo de utilizador inválido");
    error.status = 400;
    throw error;
  }

  return await prisma.$transaction(async (tx) => {
    const estado = await tx.estadoConta.findUnique({
      where: { id_estado_conta },
    });

    if (!estado) {
      const error = new Error("Estado de conta inválido");
      error.status = 400;
      throw error;
    }

    if (await emailEmUso(tx, email, tipo, id)) {
      const error = new Error("Este email já está em uso");
      error.status = 409;
      throw error;
    }

    //CIDADAO
    if (tipo === "cidadao") {
      const atual = await tx.cidadao.findUnique({
        where: { id_cidadao: id },
      });

      if (!atual) {
        const error = new Error("Utilizador não encontrado");
        error.status = 404;
        throw error;
      }

      const atualizado = await tx.cidadao.update({
        where: { id_cidadao: id },
        data: { nome, email, id_estado_conta },
        select: {
          id_cidadao: true,
          nome: true,
          email: true,
          id_estado_conta: true,
        },
      });

      if (atual.id_estado_conta !== id_estado_conta) {
        await tx.historicoEstadoCidadao.create({
          data: { id_cidadao: id, id_estado_conta, id_admin: idAdmin },
        });
      }

      return atualizado;
    }

    //FUNCIONÁRIO
    const atual = await tx.funcionarioMunicipal.findUnique({
      where: { id_funcionarioMunicipal: id },
      include: { perfil: true },
    });

    if (!atual) {
      const error = new Error("Utilizador não encontrado");
      error.status = 404;
      throw error;
    }

    const perfil = atual.perfil.tipo_utilizador.toUpperCase();

    if (perfil === "SUPER ADMIN") {
      const error = new Error("O Super Admin não pode ser alterado");
      error.status = 403;
      throw error;
    }

    if (id === idAdmin && id_estado_conta !== atual.id_estado_conta) {
      const error = new Error(
        "Não podes alterar o estado da tua própria conta",
      );
      error.status = 400;
      throw error;
    }

    let id_departamento = null;

    if (perfil === "FUNCIONARIO MUNICIPAL") {
      id_departamento = Number(data?.id_departamento);

      if (!Number.isInteger(id_departamento) || id_departamento <= 0) {
        const error = new Error("Indica o departamento do funcionário");
        error.status = 400;
        throw error;
      }

      const departamento = await tx.departamento.findUnique({
        where: { id_departamento },
      });

      if (!departamento) {
        const error = new Error("Departamento inválido");
        error.status = 400;
        throw error;
      }
    }

    const atualizado = await tx.funcionarioMunicipal.update({
      where: { id_funcionarioMunicipal: id },
      data: { nome, email, id_estado_conta, id_departamento },
      select: {
        id_funcionarioMunicipal: true,
        nome: true,
        email: true,
        id_estado_conta: true,
        id_departamento: true,
      },
    });

    if (atual.id_estado_conta !== id_estado_conta) {
      await tx.historicoEstadoFuncionario.create({
        data: {
          id_funcionarioMunicipal: id,
          id_estado_conta,
          id_admin: idAdmin,
        },
      });
    }

    return atualizado;
  });
};

export {
  getAllAccounts,
  getEmployeeHistory,
  getCitizenHistory,
  updateUserAccount,
};
