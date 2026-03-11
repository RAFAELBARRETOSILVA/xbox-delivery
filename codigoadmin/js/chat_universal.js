/**
 * SISTEMA BARRETO SA - ADMIN CORE V9
 * Revisão: Correção de Undefined, Contadores e Chat Dinâmico
 */

// --- 1. GESTÃO DE INTERFACE E CONTADORES ---
function atualizarIndicadores() {
    const lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
    const motas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];

    // Atualiza as bolinhas no topo do painel
    const badgeLojas = document.querySelector('.badge-lojas');
    const badgeMotas = document.querySelector('.badge-motas');

    if (badgeLojas) badgeLojas.innerText = `Lojas: ${lojas.length}`;
    if (badgeMotas) badgeMotas.innerText = `Motas: ${motas.length}`;
}

function loadTab(tab) {
    const area = document.getElementById('content-area');
    const title = document.getElementById('page-title');
    if (!area || !title) return;

    atualizarIndicadores(); // Garante que os números atualizem ao mudar de aba

    switch(tab) {
        case 'aprovacoes': renderAprovacoes(area, title); break;
        case 'lojas': renderLojas(area, title); break;
        case 'chat': renderChatFull(area, title); break;
        // ... outras abas
    }
}

// --- 2. CORREÇÃO DO ERRO 'UNDEFINED' NO VEÍCULO ---
function renderAprovacoes(area, title) {
    title.innerText = "Controle de Frota";
    const motas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];

    area.innerHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>ENTREGADOR</th><th>VEÍCULO</th><th>STATUS</th><th>AÇÃO</th></tr>
                </thead>
                <tbody>
                    ${motas.map(m => `
                        <tr>
                            <td><b>${m.nome}</b><br><small>${m.email}</small></td>
                            <td>${m.veiculo || '<span style="color:#666">Não informado</span>'}</td>
                            <td>${m.bloqueado ? '⛔ BLOQUEADO' : '✅ ATIVO'}</td>
                            <td><button onclick="excluirMota('${m.email}')">EXCLUIR</button></td>
                        </tr>
                    `).join('') || '<tr><td colspan="4">Nenhum motoboy cadastrado.</td></tr>'}
                </tbody>
            </table>
        </div>`;
}

// --- 3. RENDERIZAÇÃO DE LOJAS PARCEIRAS ---
function renderLojas(area, title) {
    title.innerText = "Unidades Parceiras";
    const lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];

    area.innerHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>LOJA</th><th>CNPJ</th><th>SALDO</th><th>AÇÃO</th></tr>
                </thead>
                <tbody>
                    ${lojas.map(l => `
                        <tr>
                            <td><b>${l.nome}</b></td>
                            <td>${l.cnpj || '---'}</td>
                            <td style="color:#31f031">R$ ${parseFloat(l.saldo || 0).toFixed(2)}</td>
                            <td><button class="btn-saldo" onclick="gestaoSaldo('${l.email}')">SALDO</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>`;
}

// --- 4. SISTEMA DE CHAT REVISADO ---
function renderizarChat() {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    const history = JSON.parse(localStorage.getItem('chat_barreto_sa')) || [];
    
    // Identificação do Usuário conforme revisamos no adm.js
    let eu = "ADMIN (Rafael)";
    const admSessao = JSON.parse(localStorage.getItem('adm_logado'));
    if (admSessao) eu = `ADMIN (${admSessao.user})`;

    box.innerHTML = history.map(m => {
        const isMine = m.user === eu;
        let userClass = m.user.includes("ADMIN") ? "msg-user-admin" : "msg-user-mota";

        return `
            <div class="msg-bubble ${isMine ? 'msg-right' : 'msg-left'}">
                <small class="${userClass}">${m.user} • ${m.hora}</small>
                <p>${m.texto}</p>
            </div>
        `;
    }).join('');
    box.scrollTop = box.scrollHeight;
}

// Inicialização
window.onload = () => {
    atualizarIndicadores();
    const admSessao = JSON.parse(localStorage.getItem('adm_logado'));
    if (admSessao) {
        const nomeTopo = document.querySelector('.user-name');
        if (nomeTopo) nomeTopo.innerText = admSessao.user;
    }
};