/**
 * APP MOTOBOY - BARRETO SA V8.6
 * Foco: Recebimento de Pedidos, Carteira e Trava de Bloqueio
 */

// 1. VERIFICAÇÃO DE SESSÃO E BLOQUEIO
const motaLogado = JSON.parse(localStorage.getItem('mota_sessao'));

if (!motaLogado) {
    window.location.href = "moto.html"; // Volta para o login se não houver sessão
}

// Verifica se o Rafael bloqueou este motoboy no Admin
function verificarStatusBloqueio() {
    const todosMotas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];
    const meuStatus = todosMotas.find(m => m.email === motaLogado.email);

    if (meuStatus && meuStatus.bloqueado) {
        alert("⚠️ ACESSO INTERROMPIDO: Sua conta foi bloqueada pela Barreto SA.");
        efetuarLogout();
    }
}

// 2. CONTROLE DE DISPONIBILIDADE (ONLINE/OFFLINE)
function toggleOnline() {
    const btn = document.getElementById('status-toggle');
    const todosMotas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];
    const idx = todosMotas.findIndex(m => m.email === motaLogado.email);

    if (btn.innerText === "OFF") {
        btn.innerText = "ON";
        btn.classList.replace('off', 'on');
        if (idx !== -1) todosMotas[idx].online = true;
    } else {
        btn.innerText = "OFF";
        btn.classList.replace('on', 'off');
        if (idx !== -1) todosMotas[idx].online = false;
    }
    
    localStorage.setItem('motas_cadastrados', JSON.stringify(todosMotas));
}

// 3. CARREGAMENTO DE ENTREGAS (Sincronizado com o Estabelecimento)
function loadTab(tab) {
    const area = document.getElementById('dash-content');
    if (!area) return;
    
    verificarStatusBloqueio();
    area.innerHTML = `<p style="color:#31f031; padding:20px;">Protocolo: Carregando ${tab}...</p>`;

    const pedidos = JSON.parse(localStorage.getItem('pedidos_xbox')) || [];

    if (tab === 'disponiveis') {
        const disponiveis = pedidos.filter(p => p.status === 'disponivel');
        area.innerHTML = disponiveis.map(p => `
            <div class="order-card">
                <div class="order-header">
                    <strong>${p.loja}</strong>
                    <span class="price-tag">R$ ${parseFloat(p.valor).toFixed(2)}</span>
                </div>
                <p>📍 ${p.endereco}</p>
                <button class="btn-accept" onclick="aceitarPedido(${p.id})">ACEITAR ENTREGA</button>
            </div>
        `).join('') || '<p class="empty">Nenhuma entrega no radar...</p>';
    }
}

// 4. ACEITAR E FINALIZAR ENTREGA
function aceitarPedido(id) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos_xbox')) || [];
    const idx = pedidos.findIndex(p => p.id === id);

    if (idx !== -1) {
        pedidos[idx].status = 'em andamento';
        pedidos[idx].entregador = motaLogado.nome;
        localStorage.setItem('pedidos_xbox', JSON.stringify(pedidos));
        alert("Sucesso! Vá até a loja buscar o pedido.");
        loadTab('disponiveis');
    }
}

// 5. GESTÃO DE CARTEIRA (Saldo do Motoboy)
function atualizarSaldoMota() {
    const saldoEl = document.getElementById('saldo-mota');
    const todosMotas = JSON.parse(localStorage.getItem('motas_cadastrados')) || [];
    const eu = todosMotas.find(m => m.email === motaLogado.email);
    
    if (saldoEl && eu) {
        saldoEl.innerText = `R$ ${parseFloat(eu.saldo || 0).toFixed(2)}`;
    }
}

function efetuarLogout() {
    localStorage.removeItem('mota_sessao');
    window.location.href = "moto.html";
}

// Inicialização
window.onload = () => {
    verificarStatusBloqueio();
    atualizarSaldoMota();
    const nomeExibicao = document.getElementById('nome-exibicao-mota');
    if (nomeExibicao) nomeExibicao.innerText = motaLogado.nome;
    loadTab('disponiveis');
};