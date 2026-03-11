/**
 * SISTEMA DE PERMISSÕES BARRETO SA - REPRESENTANTE V8.5
 * Revisão: Segurança de Acesso e Renderização Modular
 */

const repLogado = JSON.parse(localStorage.getItem('rep_sessao'));

// Trava de Segurança: Se não houver sessão, bloqueia a página imediatamente
if (!repLogado) {
    window.location.href = "login_rep.html";
}

// 1. MONTAGEM DO MENU DINÂMICO CONFORME PERMISSÕES
function montarMenu() {
    const menu = document.getElementById('rep-menu-dinamico');
    const nomeDisplay = document.getElementById('rep-nome-display');
    
    if (nomeDisplay) nomeDisplay.innerText = repLogado.nome;
    if (!menu) return;

    let itens = '';

    // Verifica as permissões configuradas pelo Rafael no Painel Master
    const p = repLogado.permissoes || {};

    if (p.home) itens += `<div class="nav-item" id="nav-home" onclick="loadTab('home')">📊 Visão Geral</div>`;
    if (p.loja) itens += `<div class="nav-item" id="nav-lojas" onclick="loadTab('lojas')">🏬 Lojas Parceiras</div>`;
    if (p.mota) itens += `<div class="nav-item" id="nav-aprovacoes" onclick="loadTab('aprovacoes')">👤 Frota de Motas</div>`;
    if (p.financeiro) itens += `<div class="nav-item" id="nav-financeiro" onclick="loadTab('financeiro')">💰 Gestão Financeira</div>`;
    if (p.cadastro) itens += `<div class="nav-item" id="nav-cadastro" onclick="loadTab('cadastro')">📝 Central de Cadastro</div>`;

    itens += `<div class="nav-item logout" onclick="sair()">🚪 Sair do Sistema</div>`;
    menu.innerHTML = itens;

    // Carrega a primeira aba disponível por padrão
    const primeiraAba = Object.keys(p).find(key => p[key] === true);
    if (primeiraAba) loadTab(primeiraAba);
}

// 2. LOGOUT SEGURO
function sair() {
    if (confirm("Deseja encerrar sua sessão operacional?")) {
        localStorage.removeItem('rep_sessao');
        window.location.href = "login_rep.html";
    }
}

// 3. CARREGAMENTO DE MÓDULOS (REUTILIZANDO LÓGICA DO ADMIN)
function loadTab(tab) {
    const area = document.getElementById('content-area');
    const title = document.getElementById('page-title');
    
    if (!area) return;

    // Feedback visual de seleção no menu
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const itemAtivo = document.getElementById(`nav-${tab}`);
    if (itemAtivo) itemAtivo.classList.add('active');

    // Limpa a área para nova renderização
    area.innerHTML = `<div class="loading-bar" style="color:#31f031; font-size:10px; padding:20px;">PROTOCOLO: CARREGANDO MÓDULO ${tab.toUpperCase()}...</div>`;

    // IMPORTANTE: Aqui chamamos as funções que já revisamos no script.js do Admin.
    // O representante usará as mesmas tabelas e botões, mas apenas no que for permitido.
    setTimeout(() => {
        switch(tab) {
            case 'home': renderHome(area, title); break;
            case 'lojas': renderLojas(area, title); break;
            case 'aprovacoes': renderAprovacoes(area, title); break;
            case 'financeiro': renderFinanceiro(area, title); break;
            case 'cadastro': renderCadastroGeral(area, title); break;
            default: area.innerHTML = "Módulo não localizado.";
        }
    }, 300);
}

// Inicialização
window.onload = montarMenu;