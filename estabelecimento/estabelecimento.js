/**
 * SISTEMA OPERACIONAL DE LOGÍSTICA - BARRETO SA V8.4
 * Revisão: Integridade de Saldo, Trava de Segurança e Fluxo de Frota
 */

// --- 1. CONTROLE DE OPERAÇÃO E INICIALIZAÇÃO ---
function toggleOperacao() {
    const isOnline = document.getElementById('toggle-online').checked;
    const labelStatus = document.getElementById('label-status');
    const actionArea = document.querySelector('.action-area');
    const painelChamada = document.getElementById('painel-chamada');

    if (isOnline) {
        labelStatus.innerText = "Online";
        labelStatus.style.color = "#31f031"; 
        actionArea.style.opacity = "1";
        actionArea.style.pointerEvents = "all";
    } else {
        labelStatus.innerText = "Offline";
        labelStatus.style.color = "#444";
        actionArea.style.opacity = "0.3";
        actionArea.style.pointerEvents = "none";
        if (painelChamada) painelChamada.classList.add('hidden');
    }
}

// Inicializa os dados da loja (Nome e Saldo Real)
function inicializarPainelLoja() {
    const lojaLogada = JSON.parse(localStorage.getItem('loja_logada'));
    const lojasBase = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];

    if (!lojaLogada) {
        window.location.href = "login/loginest.html";
        return;
    }

    // Busca o saldo atualizado no "banco" central do Admin
    const dadosReais = lojasBase.find(l => l.email === lojaLogada.email);
    const saldoFinal = dadosReais ? dadosReais.saldo : 0;

    document.getElementById('nome-fantasia').innerText = lojaLogada.nome;
    document.getElementById('saldo-loja').innerText = `R$ ${parseFloat(saldoFinal).toFixed(2).replace('.', ',')}`;
    
    toggleOperacao();
}

// --- 2. ABRIR CHAMADA COM TRAVA DE SEGURANÇA ---
function abrirChamada() {
    const lojaLogada = JSON.parse(localStorage.getItem('loja_logada'));
    const lojasBase = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
    const statusReal = lojasBase.find(l => l.email === lojaLogada.email);

    // Trava 1: Verificação de Bloqueio Admin
    if (statusReal && statusReal.bloqueada) {
        alert("PROTOCOLO NEGADO: Seu estabelecimento está BLOQUEADO. Entre em contato com a Barreto SA.");
        return;
    }

    const painel = document.getElementById('painel-chamada');
    painel.classList.remove('hidden');
    painel.scrollIntoView({ behavior: 'smooth' });
}

// --- 3. ENVIAR PEDIDO E DEBITAR SALDO ---
function enviarPedido() {
    const cliente = document.getElementById('ent-cliente').value;
    const endereco = document.getElementById('ent-end').value;
    const valorEntrega = parseFloat(document.getElementById('ent-valor').value);
    const saldoEl = document.getElementById('saldo-loja');

    const saldoAtual = parseFloat(saldoEl.innerText.replace('R$ ', '').replace(',', '.'));

    // Validação de Saldo
    if (saldoAtual < valorEntrega) {
        alert("PROTOCOLO NEGADO: Saldo insuficiente. Recarregue no Painel Admin.");
        return;
    }

    if (cliente && endereco && valorEntrega > 0) {
        const lojaLogada = JSON.parse(localStorage.getItem('loja_logada'));

        const novoPedidoData = {
            id: Date.now(),
            loja: lojaLogada.nome,
            cliente: cliente,
            endereco: endereco,
            valor: valorEntrega,
            status: 'disponivel',
            timestamp: new Date().toISOString()
        };

        // A) Salva no Banco de Pedidos (Para o Motoboy ver)
        let pedidos = JSON.parse(localStorage.getItem('pedidos_xbox')) || [];
        pedidos.push(novoPedidoData);
        localStorage.setItem('pedidos_xbox', JSON.stringify(pedidos));

        // B) ATUALIZAÇÃO CRÍTICA: Debita o saldo no Banco de Lojas (Admin)
        let lojasBase = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
        const idx = lojasBase.findIndex(l => l.email === lojaLogada.email);
        if (idx !== -1) {
            lojasBase[idx].saldo -= valorEntrega;
            localStorage.setItem('lojas_cadastradas', JSON.stringify(lojasBase));
        }

        // C) Atualiza Visual
        document.getElementById('saldo-loja').innerText = `R$ ${lojasBase[idx].saldo.toFixed(2).replace('.', ',')}`;
        alert("SISTEMA: Chamada enviada para a frota Barreto SA!");

        renderizarHistoricoLocal(novoPedidoData);
        limparCampos();
        document.getElementById('painel-chamada').classList.add('hidden');
        
    } else {
        alert("ERRO: Dados incompletos.");
    }
}

// --- 4. FUNÇÕES DE APOIO ---
function renderizarHistoricoLocal(p) {
    const statusPedidos = document.getElementById('status-pedidos');
    const emptyMsg = statusPedidos.querySelector('.empty-msg');
    if (emptyMsg) emptyMsg.remove();

    const div = document.createElement('div');
    div.className = 'order-item'; 
    div.innerHTML = `
        <div style="border-left: 2px solid #31f031; padding: 10px; margin-bottom: 10px; background: #0a0a0a;">
            <p><strong>${p.cliente.toUpperCase()}</strong></p>
            <p style="font-size: 12px; color: #888;">${p.endereco}</p>
            <p style="font-size: 11px; color: #31f031; font-weight: 800; margin-top: 5px;">● AGUARDANDO ACEITE</p>
        </div>
    `;
    statusPedidos.prepend(div);
}

function limparCampos() {
    ['ent-cliente', 'ent-cep', 'ent-bairro', 'ent-end', 'ent-cidade', 'ent-valor'].forEach(id => {
        document.getElementById(id).value = "";
    });
}

function logoutLoja() {
    localStorage.removeItem('loja_logada');
    window.location.href = "login/loginest.html";
}

// Inicialização
window.onload = inicializarPainelLoja;