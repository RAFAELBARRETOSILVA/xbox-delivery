/**
 * PROTOCOLO DE AUTENTICAÇÃO DE REPRESENTANTES - BARRETO SA
 * Revisão: Validação de Credenciais e Segurança de Sessão
 */

function autenticarRep() {
    const emailEl = document.getElementById('rep-email');
    const passEl = document.getElementById('rep-pass');

    if (!emailEl || !passEl) return;

    const email = emailEl.value.trim();
    const pass = passEl.value.trim();

    if (!email || !pass) {
        alert("PROTOCOLO NEGADO: Preencha e-mail e senha operacional.");
        return;
    }

    // Busca os representantes cadastrados pelo Rafael no Painel Admin
    const representantes = JSON.parse(localStorage.getItem('reps_cadastrados')) || [];

    // Tenta localizar o representante com as credenciais exatas
    const repFound = representantes.find(r => r.email === email && r.pass === pass);

    if (repFound) {
        // ATUALIZAÇÃO: Salva a sessão com timestamp para controle de expiração futuro
        const sessaoData = {
            ...repFound,
            loginTime: new Date().getTime(),
            status: "autenticado"
        };

        localStorage.setItem('rep_sessao', JSON.stringify(sessaoData));
        
        alert(`ACESSO AUTORIZADO: Bem-vindo à rede Barreto SA, ${repFound.nome}!`);
        
        // Redireciona para o painel de trabalho do representante
        window.location.href = "representante.html"; 
    } else {
        alert("ERRO DE PROTOCOLO: Credenciais de representante não localizadas no sistema.");
        passEl.value = "";
        passEl.focus();
    }
}

// Atalho para tecla Enter
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        autenticarRep();
    }
});