/**
 * BARRETO SA - SISTEMA DE GESTÃO DE ELITE V8.0
 * Status: TODAS AS FUNÇÕES ORIGINAIS RESTAURADAS + COMANDOS NOVOS
 */

const somNotificacao = new Audio('https://www.soundjay.com/buttons/sounds/button-20.mp3');
function playAlerta() { somNotificacao.play().catch(() => {}); }

// --- 1. ATUALIZAÇÃO DE INDICADORES ---
function atualizarIndicadores() {
    const lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
    const motas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];

    const badgeLojas = document.querySelector('.badge-lojas') || document.getElementById('count-lojas');
    const badgeMotas = document.querySelector('.badge-motas') || document.getElementById('count-motas');

    if (badgeLojas) badgeLojas.innerText = `Lojas: ${lojas.length}`;
    if (badgeMotas) badgeMotas.innerText = `Motas: ${motas.length}`;
}

// --- 2. NAVEGAÇÃO CENTRAL (NÃO MEXER) ---
function loadTab(tab) {
    const area = document.getElementById('content-area');
    const title = document.getElementById('page-title');
    if (!area || !title) return;

    atualizarIndicadores();

    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeNav = document.getElementById(`nav-${tab}`);
    if (activeNav) activeNav.classList.add('active');

    area.innerHTML = ""; 

    switch(tab) {
        case 'home': renderHome(area, title); break;
        case 'cadastro': renderCadastroGeral(area, title); break;
        case 'aprovacoes': renderAprovacoes(area, title); break;
        case 'financeiro': renderFinanceiro(area, title); break;
        case 'lojas': renderLojas(area, title); break;
        case 'chat': renderChatFull(area, title); break;
    }
}

// --- 3. RENDERS ORIGINAIS (RESTAURADOS) ---

function renderHome(area, title) {
    title.innerText = "Painel de Controle Central";
    const pedidos = JSON.parse(localStorage.getItem('pedidos_xbox')) || [];
    const lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
    const motas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];

    area.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><h3>LOJAS ATIVAS</h3><p>${lojas.length}</p></div>
            <div class="stat-card"><h3>FROTA ONLINE</h3><p>${motas.filter(m => m.online).length}</p></div>
            <div class="stat-card"><h3>TOTAL PEDIDOS</h3><p>${pedidos.length}</p></div>
            <div class="stat-card"><h3>PENDENTES PIX</h3><p>${(JSON.parse(localStorage.getItem('solicitacoes_saque')) || []).length}</p></div>
        </div>
        <div class="table-container">
            <h3 style="padding:20px; font-size:11px; color:var(--primary)">LOGÍSTICA EM TEMPO REAL</h3>
            <table>
                <thead><tr><th>LOJA</th><th>BAIRRO</th><th>VALOR</th><th>STATUS</th><th>ENTREGADOR</th></tr></thead>
                <tbody>
                    ${pedidos.slice(-8).reverse().map(p => `
                        <tr>
                            <td><b>${p.loja}</b></td>
                            <td>${p.bairro}</td>
                            <td style="color:var(--primary)">R$ ${parseFloat(p.valor).toFixed(2)}</td>
                            <td><span class="dot online"></span> ${p.status.toUpperCase()}</td>
                            <td>${p.entregador || '---'}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="5" style="text-align:center; padding:20px;">Sem atividade.</td></tr>'}
                </tbody>
            </table>
        </div>`;
}

function renderCadastroGeral(area, title) {
    title.innerText = "Central de Cadastros";
    area.innerHTML = `
        <div class="cadastro-tabs-menu">
            <button class="btn-action btn-approve" onclick="showForm('mota')">MOTOBOY</button>
            <button class="btn-action btn-approve" onclick="showForm('loja')">LOJA / UNIDADE</button>
            <button class="btn-action btn-approve" onclick="showForm('rep')">REPRESENTANTE</button>
        </div>
        <div id="form-container-cadastro"></div>`;
    showForm('mota');
}

function showForm(tipo) {
    const container = document.getElementById('form-container-cadastro');
    if (!container) return;
    if (tipo === 'mota') {
        container.innerHTML = `<div class="card-comando form-grid-admin"><h3>DADOS PESSOAIS E VEÍCULO</h3><input type="text" id="m-nome" placeholder="Nome Completo"><input type="text" id="m-veiculo" placeholder="Modelo Veículo"><input type="email" id="m-email" placeholder="E-mail Login"><input type="password" id="m-pass" placeholder="Senha"><button class="btn-action btn-approve" onclick="salvarCadastro('mota')">CADASTRAR ENTREGADOR</button></div>`;
    } else if (tipo === 'loja') {
        container.innerHTML = `<div class="card-comando form-grid-admin"><h3>DADOS DO ESTABELECIMENTO</h3><input type="text" id="l-nome" placeholder="Nome Fantasia"><input type="email" id="l-email" placeholder="E-mail de Login"><input type="password" id="l-pass" placeholder="Senha"><button class="btn-action btn-approve" onclick="salvarCadastro('loja')">CADASTRAR UNIDADE</button></div>`;
    } else if (tipo === 'rep') {
        container.innerHTML = `<div class="card-comando form-grid-admin"><h3>DADOS E PERMISSÕES</h3><input type="text" id="r-nome" placeholder="Nome do Representante"><input type="email" id="r-email" placeholder="E-mail de Login"><input type="password" id="r-pass" placeholder="Senha"><button class="btn-action btn-approve" onclick="salvarCadastro('rep')">CADASTRAR REPRESENTANTE</button></div>`;
    }
}

function renderFinanceiro(area, title) {
    title.innerText = "Central de Saques (PIX)";
    const saques = JSON.parse(localStorage.getItem('solicitacoes_saque')) || [];
    area.innerHTML = `
        <div class="table-container">
            <table>
                <thead><tr><th>BENEFICIÁRIO</th><th>BANCO</th><th>VALOR</th><th>AÇÃO</th></tr></thead>
                <tbody>
                    ${saques.map(s => `
                        <tr><td><b>${s.nome}</b></td><td>${s.banco || '---'}</td><td style="color:var(--primary)">R$ ${parseFloat(s.valor).toFixed(2)}</td><td><button class="btn-action btn-approve" onclick="confirmarPix('${s.id}')">PAGO</button></td></tr>
                    `).join('') || '<tr><td colspan="4" style="text-align:center; padding:30px;">Sem saques pendentes.</td></tr>'}
                </tbody>
            </table>
        </div>`;
}

function renderChatFull(area, title) {
    title.innerText = "Linha Direta Barreto SA";
    area.innerHTML = `
        <div class="card-comando" style="margin-bottom:20px;">
            <h3>📢 BROADCAST (AVISO GERAL)</h3>
            <input type="text" id="msg-broad" placeholder="Digite o aviso importante..." style="width:100%; padding:15px; background:#000; border:1px solid #222; color:#fff; margin:10px 0;">
            <button class="btn-action btn-approve" onclick="enviarBroadcast()">ENVIAR AVISO</button>
        </div>
        <div id="chat-messages-full" class="chat-messages-box" style="height:450px; background:#030303; border:1px solid #1a1a1a; overflow-y:auto; padding:20px;"></div>`;
    renderizarChatFull();
}

function renderizarChatFull() {
    const box = document.getElementById('chat-messages-full');
    if (!box) return;
    const history = JSON.parse(localStorage.getItem('chat_barreto_sa')) || [];
    box.innerHTML = history.map(m => `
        <div style="margin-bottom:15px; padding:15px; background:${m.isBroad ? '#1a1a00' : '#0a0a0a'}; border-left:4px solid ${m.isBroad ? '#f1c40f' : '#31f031'};">
            <small style="color:#666">${m.hora} - ${m.user}</small>
            <p style="color:#fff; margin-top:5px; font-weight:600;">${m.texto}</p>
        </div>`).join('');
    box.scrollTop = box.scrollHeight;
}

// --- 4. LOJAS (COM FUNÇÃO EXCLUIR E SALDO) ---

function renderLojas(area, title) {
    title.innerText = "Unidades Parceiras";
    const lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
    area.innerHTML = `
        <div class="table-container">
            <table>
                <thead><tr><th>LOJA</th><th>STATUS</th><th>SALDO</th><th>AÇÕES</th></tr></thead>
                <tbody>
                    ${lojas.map(l => `
                        <tr>
                            <td><b>${l.nome}</b><br><small>${l.email}</small></td>
                            <td>${l.bloqueado ? '⛔' : '✅'}</td>
                            <td style="color:#31f031">R$ ${parseFloat(l.saldo || 0).toFixed(2)}</td>
                            <td style="display:flex; gap:8px;">
                                <button class="btn-action" onclick="ajustarSaldo('${l.email}')">💳 SALDO</button>
                                <button class="btn-action" style="background:#ff4444; color:#000" onclick="toggleBloqueio('loja','${l.email}')">${l.bloqueado ? 'LIBERAR' : 'BLOCK'}</button>
                                <button class="btn-action btn-reject" onclick="excluirLoja('${l.email}')">DEL</button>
                            </td>
                        </tr>`).join('') || '<tr><td colspan="4">Nenhuma loja.</td></tr>'}
                </tbody>
            </table>
        </div>`;
}

function excluirLoja(email) {
    if (confirm("REMOVER permanentemente este estabelecimento?")) {
        let lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
        const novaLista = lojas.filter(l => l.email !== email);
        localStorage.setItem('lojas_cadastradas', JSON.stringify(novaLista));
        loadTab('lojas');
    }
}

// --- 5. FROTA (COM STATUS ONLINE E BLOQUEIO) ---

function renderAprovacoes(area, title) {
    title.innerText = "Controle de Frota";
    const motas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];
    area.innerHTML = `
        <div class="table-container">
            <table>
                <thead><tr><th>ENTREGADOR</th><th>VEÍCULO</th><th>STATUS</th><th>AÇÃO</th></tr></thead>
                <tbody>
                    ${motas.map(m => `
                        <tr>
                            <td><span class="dot ${m.online ? 'online':'offline'}"></span><b>${m.nome}</b><br><small>${m.email}</small></td>
                            <td>${m.veiculo || 'N/A'}</td>
                            <td>${m.bloqueado ? '⛔' : (m.aprovado ? '✅':'⏳')}</td>
                            <td style="display:flex; gap:8px;">
                                ${!m.aprovado ? `<button class="btn-action" onclick="decisaoMota('${m.email}',true)">APROVAR</button>` : ''}
                                <button class="btn-action" style="background:${m.bloqueado ? 'var(--primary)' : '#ff4444'}; color:#000;" onclick="toggleBloqueio('mota','${m.email}')">${m.bloqueado ? 'LIBERAR' : 'BLOCK'}</button>
                                <button class="btn-action btn-reject" onclick="decisaoMota('${m.email}',false)">EXCLUIR</button>
                            </td>
                        </tr>`).join('') || '<tr><td colspan="4">Nenhum motoboy.</td></tr>'}
                </tbody>
            </table>
        </div>`;
}

// --- 6. LOGICA DE DADOS (COM BOAS-VINDAS) ---

function salvarCadastro(tipo) {
    let key = tipo === 'mota' ? 'motas_cadastrados' : (tipo === 'loja' ? 'lojas_cadastradas' : 'reps_cadastrados');
    let lista = JSON.parse(localStorage.getItem(key)) || [];
    let nome = document.querySelector(`[id$="-nome"]`).value;
    
    let novo = { 
        nome: nome, email: document.querySelector(`[id$="-email"]`).value, 
        pass: document.querySelector(`[id$="-pass"]`).value, 
        aprovado: (tipo === 'loja'), bloqueado: false, online: false, saldo: 0 
    };

    if (tipo === 'mota') novo.veiculo = document.getElementById('m-veiculo').value;
    lista.push(novo);
    localStorage.setItem(key, JSON.stringify(lista));
    
    let hist = JSON.parse(localStorage.getItem('chat_barreto_sa')) || [];
    hist.push({ user: "📢 SISTEMA", texto: `BEM-VINDO: ${nome.toUpperCase()} CADASTRADO!`, hora: new Date().toLocaleTimeString().slice(0,5), isBroad: true });
    localStorage.setItem('chat_barreto_sa', JSON.stringify(hist));

    alert("CADASTRO REALIZADO!");
    loadTab('home');
}

function toggleBloqueio(tipo, email) {
    let key = tipo === 'mota' ? 'motas_cadastrados' : 'lojas_cadastradas';
    let lista = JSON.parse(localStorage.getItem(key));
    const i = lista.findIndex(x => x.email === email);
    lista[i].bloqueado = !lista[i].bloqueado;
    localStorage.setItem(key, JSON.stringify(lista));
    loadTab(tipo === 'mota' ? 'aprovacoes' : 'lojas');
}

function ajustarSaldo(email) {
    let valor = parseFloat(prompt("Valor:"));
    if (isNaN(valor)) return;
    let lojas = JSON.parse(localStorage.getItem('lojas_cadastradas'));
    const i = lojas.findIndex(x => x.email === email);
    lojas[i].saldo = (parseFloat(lojas[i].saldo) || 0) + valor;
    localStorage.setItem('lojas_cadastradas', JSON.stringify(lojas));
    loadTab('lojas');
}

function decisaoMota(email, ok) {
    let m = JSON.parse(localStorage.getItem('motas_cadastrados'));
    const i = m.findIndex(x => x.email === email);
    if (ok) m[i].aprovado = true; else m.splice(i, 1);
    localStorage.setItem('motas_cadastrados', JSON.stringify(m));
    loadTab('aprovacoes');
}

function enviarBroadcast() {
    const input = document.getElementById('msg-broad');
    if (!input.value) return;
    let hist = JSON.parse(localStorage.getItem('chat_barreto_sa')) || [];
    hist.push({ user: "📢 ADMIN", texto: input.value.toUpperCase(), hora: new Date().toLocaleTimeString().slice(0, 5), isBroad: true });
    localStorage.setItem('chat_barreto_sa', JSON.stringify(hist));
    input.value = "";
    renderizarChatFull();
}

// INICIALIZAÇÃO
window.onload = () => {
    atualizarIndicadores();
    const admSessao = JSON.parse(localStorage.getItem('adm_logado'));
    if (admSessao && document.querySelector('.user-name')) {
        document.querySelector('.user-name').innerText = `Olá, ${admSessao.user}`;
    }
    loadTab('home');
};