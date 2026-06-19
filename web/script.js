const API = 'http://localhost:3000';

if (document.getElementById('formLogin')) {
    document.getElementById('formLogin').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const senha = document.getElementById('senha').value;
        try {
            const res = await fetch(`${API}/professores/listar`);
            const professores = await res.json();
            const prof = professores.find(p => p.email === email && p.senha === senha);
            if (prof) {
                localStorage.setItem('profId', prof.id);
                window.location.href = 'telaprofessor.html';
            } else {
                mostrarMsg('msgLogin', 'E-mail ou senha incorretos', 'erro');
            }
        } catch {
            mostrarMsg('msgLogin', 'Erro de conexão', 'erro');
        }
    });
}

if (document.getElementById('formCadastro')) {
    document.getElementById('formCadastro').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            email: document.getElementById('email').value,
            senha: document.getElementById('senha').value
        };
        try {
            const res = await fetch(`${API}/professores/cadastrar`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            if (res.status === 201) {
                mostrarMsg('msgCadastro', 'Conta criada! Redirecionando...', 'ok');
                setTimeout(() => window.location.href = 'index.html', 1500);
            } else {
                const erro = await res.json();
                mostrarMsg('msgCadastro', erro.erro || 'E-mail já existe', 'erro');
            }
        } catch {
            mostrarMsg('msgCadastro', 'Erro ao registrar', 'erro');
        }
    });
}

if (document.getElementById('listaTurmas')) {
    const profId = localStorage.getItem('profId');
    if (!profId) window.location.href = 'index.html';
    document.getElementById('professorId').value = profId;
    carregarTurmas(profId);
    document.getElementById('formTurma').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            nome: document.getElementById('nome').value,
            professorId: Number(profId)
        };
        const res = await fetch(`${API}/turmas/cadastrar`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        if (res.status === 201) {
            alert('Turma salva!');
            document.getElementById('janelaTurma').classList.add('escondido');
            document.getElementById('formTurma').reset();
            carregarTurmas(profId);
        }
    });
}

async function carregarTurmas(profId) {
    const res = await fetch(`${API}/turmas/listar`);
    const turmas = await res.json();
    const minhas = turmas.filter(t => t.professorId === Number(profId));
    const container = document.getElementById('listaTurmas');
    container.innerHTML = minhas.length ? '' : '<p>Nenhuma turma ainda.</p>';
    minhas.forEach(t => {
        container.innerHTML += `
            <div class="card-item">
                <h4>${t.nome}</h4>
                <p>Código: ${t.id}</p>
                <div class="acoes-card">
                    <button onclick="abrirAtividades(${t.id}, '${t.nome}')">Abrir</button>
                    <button onclick="removerTurma(${t.id})">Excluir</button>
                </div>
            </div>
        `;
    });
}

function abrirAtividades(id, nome) {
    localStorage.setItem('turmaId', id);
    localStorage.setItem('turmaNome', nome);
    window.location.href = 'telaatividades.html';
}

function abrirUltimaTurma() {
    const turmaId = localStorage.getItem('turmaId');
    const turmaNome = localStorage.getItem('turmaNome');
    if (turmaId && turmaNome) {
        window.location.href = 'telaatividades.html';
    } else {
        alert('Selecione uma turma primeiro!');
    }
}

async function removerTurma(id) {
    if (!confirm('Excluir esta turma?')) return;
    const res = await fetch(`${API}/turmas/excluir/${id}`, {method: 'DELETE'});
    const data = await res.json();
    if (!res.ok) alert(data.erro);
    else {
        alert('Turma removida!');
        carregarTurmas(localStorage.getItem('profId'));
    }
}

if (document.getElementById('listaAtividades')) {
    const turmaId = localStorage.getItem('turmaId');
    const turmaNome = localStorage.getItem('turmaNome');
    if (!turmaId) window.location.href = 'telaprofessor.html';
    document.getElementById('nomeTurma').textContent = turmaNome;
    document.getElementById('turmaId').value = turmaId;
    carregarAtividades(turmaId);
    document.getElementById('formAtividade').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            descricao: document.getElementById('descricao').value,
            turmaId: Number(turmaId)
        };
        const res = await fetch(`${API}/atividades/cadastrar`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        if (res.status === 201) {
            alert('Atividade salva!');
            document.getElementById('janelaAtividade').classList.add('escondido');
            document.getElementById('formAtividade').reset();
            carregarAtividades(turmaId);
        }
    });
}

async function carregarAtividades(turmaId) {
    const res = await fetch(`${API}/atividades/listar`);
    const atividades = await res.json();
    const daTurma = atividades.filter(a => a.turmaId === Number(turmaId));
    const container = document.getElementById('listaAtividades');
    container.innerHTML = daTurma.length ? '' : '<p>Nenhuma atividade cadastrada.</p>';
    daTurma.forEach(a => {
        container.innerHTML += `
            <div class="card-item">
                <h4>Atividade #${a.id}</h4>
                <p>${a.descricao}</p>
            </div>
        `;
    });
}

function sair() {
    localStorage.clear();
    window.location.href = 'index.html';
}

function mostrarMsg(id, texto, tipo) {
    const el = document.getElementById(id);
    el.textContent = texto;
    el.className = `msg ${tipo}`;
}