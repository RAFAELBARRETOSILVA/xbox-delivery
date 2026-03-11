/**
 * PROTOCOLO DE ACESSO ADM - BARRETO SA
 */

// 1. Mostrar/Ocultar Senha
function togglePasswordVisibility(inputId, element) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (input.type === "password") {
        input.type = "text";
        element.innerText = "🙈"; 
    } else {
        input.type = "password";
        element.innerText = "👁️"; 
    }
}

// 2. Função para ENTRAR (Login -> Dashboard)
function handleAdmLogin() {
    const emailEl = document.getElementById('adm-email');
    const passEl = document.getElementById('adm-pass');

    const email = emailEl.value.trim();
    const pass = passEl.value.trim();

    const MASTER_USER = "admin@barretosa.com";
    const MASTER_KEY = "master2026";

    if (email === MASTER_USER && pass === MASTER_KEY) {
        // ATUALIZAÇÃO: Salva a sessão para o painel reconhecer o Rafael e carregar os dados
        localStorage.setItem('adm_logado', JSON.stringify({
            user: "Rafael",
            nivel: "Master",
            lastLogin: new Date().toLocaleDateString()
        }));

        alert("Acesso Autorizado. Bem-vindo, Rafael.");
        window.location.href = "../index.html"; 
    } else {
        alert("ACESSO NEGADO: Credenciais Administrativas Incorretas.");
        passEl.value = "";
        passEl.focus();
    }
}

// 3. Função para SAIR (Dashboard -> Login ADM)
function logoutAdmin() {
    localStorage.removeItem('adm_logado'); // Limpa a sessão ao sair
    window.location.href = "adm/adm.html";
}

// 4. Atalho de Teclado
document.addEventListener('keypress', (e) => { 
    if (e.key === 'Enter') {
        const emailField = document.getElementById('adm-email');
        if (emailField) { 
            handleAdmLogin(); 
        }
    }
});