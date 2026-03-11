/**
 * LÓGICA DE ACESSO ESTABELECIMENTO - BARRETO SA
 * Integrado com o Painel Administrativo e Controle de Sessão
 * Revisão V8.3: Estabilidade de Redirecionamento e Segurança de Status
 */

document.addEventListener("DOMContentLoaded", () => {
    const emailField = document.getElementById("est-email");
    const passField = document.getElementById("est-pass");

    // 1. Mostrar/Ocultar senha (UX Técnica)
    window.togglePass = function () {
        if (!passField) return;
        passField.type = passField.type === "password" ? "text" : "password";
        // Feedback visual no ícone pode ser adicionado aqui se desejar
    };

    // 2. Login Dinâmico (Busca na "Base de Dados" do Admin)
    window.handleEstLogin = function () {
        if (!emailField || !passField) return;

        const email = emailEl ? emailField.value.trim() : "";
        const pass = passEl ? passField.value.trim() : "";

        if (email === "" || pass === "") {
            alert("ERRO: Preencha todos os campos para autenticação.");
            return;
        }

        // Recupera as lojas cadastradas no Painel Admin via LocalStorage
        const lojasCadastradas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
        
        // Busca o estabelecimento correspondente às credenciais
        const lojaEncontrada = lojasCadastradas.find(l => l.email === email && l.pass === pass);

        if (lojaEncontrada) {
            
            // Verificação de Status: Bloqueio (🚫) - Sincronizado com o Painel Admin
            if (lojaEncontrada.bloqueada) {
                alert("ACESSO NEGADO: Esta unidade foi BLOQUEADA pelo administrador.");
                return;
            }

            // Verificação de Status: Aprovação (✅)
            if (lojaEncontrada.aprovada === false) {
                alert("AGUARDE: Seu acesso ainda não foi aprovado pela Barreto SA.");
                return;
            }

            // Define a loja como "Online" para o monitoramento do Admin
            lojaEncontrada.online = true;
            localStorage.setItem('lojas_cadastradas', JSON.stringify(lojasCadastradas));

            // Salva os dados da sessão atual para uso no estabelecimento.html
            localStorage.setItem('loja_logada', JSON.stringify(lojaEncontrada));

            alert(`SISTEMA: Bem-vindo, ${lojaEncontrada.nome}! Redirecionando...`);
            // Caminho ajustado para garantir que saia da pasta login e abra o painel da loja
            window.location.href = "../estabelecimento.html";

        } else {
            alert("ACESSO NEGADO: Credenciais incorretas ou inexistentes.");
            passField.value = "";
            passField.focus();
        }
    };

    // Atalho tecla Enter para agilizar o login
    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            if (document.activeElement === emailField || document.activeElement === passField) {
                handleEstLogin();
            }
        }
    });
});

/**
 * LOGOUT DO SISTEMA
 * Encerra a sessão e sinaliza offline para o Admin
 */
function logoutLoja() {
    if (confirm("Deseja realmente encerrar a sessão na Barreto SA?")) {
        const lojaLogada = JSON.parse(localStorage.getItem('loja_logada'));
        
        if (lojaLogada) {
            // Sinaliza para o monitoramento que a loja saiu
            let lojas = JSON.parse(localStorage.getItem('lojas_cadastradas')) || [];
            const idx = lojas.findIndex(l => l.email === lojaLogada.email);
            if (idx !== -1) {
                lojas[idx].online = false;
                localStorage.setItem('lojas_cadastradas', JSON.stringify(lojas));
            }
        }

        localStorage.removeItem('loja_logada');
        // Redireciona para a tela de login correta dentro da pasta login/
        window.location.href = "login/loginest.html";
    }
}