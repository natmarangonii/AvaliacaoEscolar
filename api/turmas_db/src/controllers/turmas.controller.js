const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    const data = req.body;
    try {
        const item = await prisma.turmas.create({ data });
        res.status(201).json(item);
    } catch (e) {
        res.status(400).json({ erro: e.message });
    }
};

const listar = async (req, res) => {
    const lista = await prisma.turmas.findMany();
    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const { id } = req.params;
    const item = await prisma.turmas.findUnique({ where: { id: Number(id) } });
    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const dados = req.body;
    const item = await prisma.turmas.update({ where: { id: Number(id) }, data: dados });
    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const { id } = req.params;
    const numId = Number(id);
    
    const qtdAtividades = await prisma.atividades.count({ where: { turmaId: numId } });
    if (qtdAtividades > 0) {
        return res.status(400).json({ erro: "Você não pode excluir uma turma com atividades cadastradas" });
    }
    
    const item = await prisma.turmas.delete({ where: { id: numId } });
    res.status(200).json(item);
};

module.exports = { cadastrar, listar, buscar, atualizar, excluir }