/**
 * ==========================================================================
 * CLIPA AI - SISTEMA DE GERENCIAMENTO DE ESTADO E NAVEGAÇÃO SPA
 * ==========================================================================
 * Este arquivo funciona como o "coração" do front-end da plataforma Clipa Ai.
 * Ele gerencia o estado global (AppState), simula uma camada de serviço de API 
 * para facilitar a futura conexão com o Back-end, controla o roteamento SPA 
 * (Single Page Application) e gerencia a carteira, extratos e autenticação 2FA.
 * 
 * Todos os métodos de persistência e chamadas de dados usam simulações assíncronas 
 * com Promises, deixando a estrutura pronta para chamadas de rede reais (fetch/axios).
 */

// ESTADO GLOBAL DO APLICATIVO (Simulação de Banco de Dados local)
const AppState = {
    // Indica se o usuário está autenticado
    isLoggedIn: false,
    // Tipo de conta conectada: 'creator' (Criador), 'supporter' (Apoiador/Fã), 'guest' (Visitante)
    userType: null,

    // Dados do usuário atualmente conectado (carregados a partir do login)
    currentUser: {
        name: "",
        handle: "",
        email: "",
        password: "",
        avatar: "",
        balance: 0.00,
        views: 0,
        likes: 0,
        followers: 0,
        twoFactorEnabled: false // Controle do Google Authenticator 2FA
    },

    // Presets de contas mockadas para facilitar testes de fluxo e demonstração
    presets: {
        creator: {
            name: "Arthur Pendragon",
            handle: "@arthur_clips",
            email: "arthur@clipa.ai",
            password: "senha123creator",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
            balance: 1240.50,
            views: 89400,
            likes: 12400,
            followers: 4320,
            twoFactorEnabled: false
        },
        supporter: {
            name: "Lívia Costa",
            handle: "@livia_fan",
            email: "livia@clipa.ai",
            password: "senha123supporter",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
            balance: 150.00,
            views: 0,
            likes: 42,
            followers: 0,
            twoFactorEnabled: false
        },
        guest: {
            name: "Visitante",
            handle: "@guest",
            email: "visitante@clipa.ai",
            password: "",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
            balance: 0.00,
            views: 0,
            likes: 0,
            followers: 0,
            twoFactorEnabled: false
        }
    },

    // Lista de Streamers disponíveis para apoiar
    streamers: [
        {
            id: "gaules",
            name: "Alexandre Gaules",
            handle: "@gaules",
            avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&q=80",
            game: "Counter-Strike 2",
            followers: "4.1M",
            online: true
        },
        {
            id: "alanzoka",
            name: "Alan Ferreira",
            handle: "@alanzoka",
            avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
            game: "Resident Evil 4",
            followers: "6.3M",
            online: true
        },
        {
            id: "casimito",
            name: "Casimiro Miguel",
            handle: "@casimito",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
            game: "Talk Shows / Futebol",
            followers: "3.8M",
            online: false
        },
        {
            id: "coringa",
            name: "Victor Coringa",
            handle: "@loud_coringa",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
            game: "GTA V - RP",
            followers: "3.2M",
            online: true
        },
        {
            id: "nobru",
            name: "Bruno Nobru",
            handle: "@nobrutv",
            avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
            game: "Free Fire",
            followers: "8.5M",
            online: false
        }
    ],

    // Clipes iniciais cadastrados no feed
    clips: [
        {
            id: 1,
            creatorHandle: "@gaules",
            creatorName: "Gaules",
            creatorAvatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&q=80",
            description: "CLUTCH INCRÍVEL 1v4 NA DUST 2! O Major tá pegando fogo rapaziada! 🔥🎮",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-controller-close-up-holding-hands-41474-large.mp4",
            likes: 4820,
            hasLiked: false,
            views: "24.5K",
            tags: ["#CS2", "#Major", "#Gaules", "#Clutch"],
            tiktokUrl: "",
            tiktokVerified: false
        },
        {
            id: 2,
            creatorHandle: "@alanzoka",
            creatorName: "Alanzoka",
            creatorAvatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
            description: "AQUELE SUSTO DE LEI NO RE4 REMAKE! Eu quase tive um treco aqui kkkkk 😭😱",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-retro-game-arcade-41857-large.mp4",
            likes: 9340,
            hasLiked: false,
            views: "52.1K",
            tags: ["#RE4", "#Terror", "#Susto", "#Alan"],
            tiktokUrl: "",
            tiktokVerified: false
        },
        {
            id: 3,
            creatorHandle: "@loud_coringa",
            creatorName: "Coringa",
            creatorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
            description: "A fuga mais insana da polícia no GTA RP hoje! Os caras não pegam nunca! 🚓🏎️",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-gamer-playing-with-a-controller-41484-large.mp4",
            likes: 12890,
            hasLiked: false,
            views: "89.2K",
            tags: ["#GTARP", "#Fuga", "#LOUD", "#Coringa"],
            tiktokUrl: "",
            tiktokVerified: false
        }
    ],

    // Métricas consolidadas do Fundo Social (Fase 3)
    charity: {
        totalRaised: 425900.00, // Fundo único
        // Histórico demonstrativo informativo mantido para renderização das metas na aba de Impacto
        africa: {
            raised: 212950.00,
            target: 300000.00,
            title: "Água Potável na África Subsariana",
            description: "Construção de poços artesianos solares."
        },
        brazil: {
            raised: 212950.00,
            target: 250000.00,
            title: "Combate à Fome nas Favelas do Brasil",
            description: "Fornecimento de cestas básicas e cozinhas comunitárias."
        }
    },

    // Banco de Dados de Transações (Extratos - Geral, Streamers, Caridades)
    // Inicializado com dados de exemplo (Mock) para o Modo de Demonstração
    transactions: [
        {
            id: "tx-001",
            date: "2026-06-25 10:30",
            type: "Depósito Pix",
            description: "Recarga de saldo na carteira",
            value: 200.00,
            status: "confirmado",
            streamer: "",
            charityValue: 0.00,
            blockchain: ""
        },
        {
            id: "tx-002",
            date: "2026-06-26 14:15",
            type: "Apoio Enviado",
            description: "Apoio ao streamer @gaules",
            value: 50.00,
            status: "confirmado",
            streamer: "Alexandre Gaules",
            charityValue: 2.50,
            blockchain: "0x7a2f...91bc"
        },
        {
            id: "tx-003",
            date: "2026-06-27 11:05",
            type: "Apoio Enviado",
            description: "Apoio ao streamer @alanzoka",
            value: 100.00,
            status: "confirmado",
            streamer: "Alan Ferreira",
            charityValue: 5.00,
            blockchain: "0x3f9e...2a71"
        }
    ],

    selectedStreamerForDonation: null
};

// VETOR DE INTERFACE DE API (Simulação de requisições AJAX/Fetch assíncronas)
// Isso deixa o código pronto para ser substituído por conexões reais com o back-end.
const ApiInterface = {
    // Simula uma requisição GET com atraso de rede
    simulateFetch: function(dataToReturn, delay = 300) {
        return new Promise(resolve => setTimeout(() => resolve(dataToReturn), delay));
    },

    // Atualiza os dados de login no servidor fictício
    login: async function(role) {
        return this.simulateFetch({ success: true, profile: AppState.presets[role] }, 400);
    },

    // Registra uma transação no histórico
    postTransaction: async function(txData) {
        AppState.transactions.unshift(txData);
        return this.simulateFetch({ success: true }, 200);
    },

    // Atualiza os dados de perfil
    updateProfile: async function(profileData) {
        Object.assign(AppState.currentUser, profileData);
        return this.simulateFetch({ success: true }, 500);
    }
};

// CONTROLE DO CICLO DE VIDA DO APLICATIVO
document.addEventListener("DOMContentLoaded", () => {
    checkLoginStatus();
});

// Verifica se o usuário precisa logar ou se o Login Screen deve ser exibido
function checkLoginStatus() {
    const loginScreen = document.getElementById("login-screen");
    if (!AppState.isLoggedIn) {
        if (loginScreen) loginScreen.classList.remove("hidden");
    } else {
        if (loginScreen) loginScreen.classList.add("hidden");
        initApp();
    }
}

// Handler executado ao clicar nos botões de login rápido da tela de login
async function handleLogin(role) {
    try {
        const response = await ApiInterface.login(role);
        if (response.success) {
            AppState.isLoggedIn = true;
            AppState.userType = role;
            AppState.currentUser = response.profile;
            
            checkLoginStatus();
            
            if (typeof showToast === "function") {
                const roleLabels = { creator: 'Criador', supporter: 'Apoiador', guest: 'Visitante (Demonstração)' };
                showToast(`Bem-vindo ao Clipa Ai como ${roleLabels[role]}!`);
            }
        }
    } catch (e) {
        console.error("Falha no login simulado", e);
    }
}

// Efetua logout limpando a sessão e retornando à tela de barreira
function handleLogout() {
    AppState.isLoggedIn = false;
    AppState.userType = null;
    checkLoginStatus();
    
    // Pausa quaisquer players de vídeo ativos no feed
    const videos = document.querySelectorAll(".clip-video-wrapper video");
    videos.forEach(v => v.pause());
}

// Inicialização principal do front-end SPA e preenchimento de variáveis
function initApp() {
    // Gerencia a visibilidade de elementos de acordo com a função do usuário
    const creatorNavs = document.querySelectorAll("#nav-btn-dashboard, #mob-btn-dashboard");
    const sidebarWallet = document.getElementById("sidebar-wallet-card");
    const dashWithdrawBtn = document.getElementById("dash-withdraw-btn");
    const dashDepositBtn = document.getElementById("dash-deposit-btn");
    const walletTitle = document.getElementById("wallet-card-title");
    const demoBanner = document.getElementById("demo-banner-strip");

    // Configura a visualização para a conta de Apoiador
    if (AppState.userType === "supporter") {
        creatorNavs.forEach(nav => nav.style.display = "none");
        if (sidebarWallet) sidebarWallet.style.display = "flex";
        if (demoBanner) demoBanner.style.display = "none";
        updateWalletDisplay();
    } 
    // Configura a visualização para a conta de Criador de Conteúdo
    else if (AppState.userType === "creator") {
        creatorNavs.forEach(nav => nav.style.display = "flex");
        if (sidebarWallet) sidebarWallet.style.display = "none";
        if (demoBanner) demoBanner.style.display = "none";
        
        if (dashWithdrawBtn) dashWithdrawBtn.classList.remove("hidden");
        if (dashDepositBtn) dashDepositBtn.classList.add("hidden");
        if (walletTitle) walletTitle.innerText = "Meu Saldo Acumulado (Criador)";
    } 
    // Configura a visualização de demonstração para Visitantes
    else {
        creatorNavs.forEach(nav => nav.style.display = "none");
        if (sidebarWallet) sidebarWallet.style.display = "none";
        if (demoBanner) demoBanner.style.display = "flex"; // Alerta do modo demonstração
    }

    // Preenche as informações do perfil do usuário no rodapé do menu lateral
    const profileSummary = document.querySelector(".user-profile-summary");
    if (profileSummary) {
        profileSummary.innerHTML = `
            <img class="user-avatar" src="${AppState.currentUser.avatar}" alt="${AppState.currentUser.name}">
            <div class="user-info" style="flex-grow: 1;">
                <span class="user-name">${AppState.currentUser.name}</span>
                <span class="user-handle">${AppState.currentUser.handle}</span>
            </div>
            <button onclick="handleLogout()" style="color: var(--error); font-size: 18px; padding: 4px;" title="Sair da conta">
                🚪
            </button>
        `;
    }

    // Preenche as informações do formulário de perfil nas configurações
    const settingsNick = document.getElementById("settings-nick");
    const settingsEmail = document.getElementById("settings-email");
    const settingsAvatar = document.getElementById("profile-settings-avatar");
    const settingsName = document.getElementById("profile-settings-name");
    const settingsHandle = document.getElementById("profile-settings-handle");
    const settings2FA = document.getElementById("settings-2fa-toggle");

    if (settingsNick) settingsNick.value = AppState.currentUser.name;
    if (settingsEmail) settingsEmail.value = AppState.currentUser.email;
    if (settingsAvatar) settingsAvatar.src = AppState.currentUser.avatar;
    if (settingsName) settingsName.innerText = AppState.currentUser.name;
    if (settingsHandle) settingsHandle.innerText = AppState.currentUser.handle;
    if (settings2FA) settings2FA.checked = AppState.currentUser.twoFactorEnabled;

    // Vincula eventos de navegação SPA clonando elementos para limpar escutas antigas
    const navItems = document.querySelectorAll(".nav-item, .mobile-nav-item");
    navItems.forEach(item => {
        const newEl = item.cloneNode(true);
        item.parentNode.replaceChild(newEl, item);
        
        newEl.addEventListener("click", (e) => {
            e.preventDefault();
            const targetView = newEl.getAttribute("data-view");
            navigateToView(targetView);
        });
    });

    // Inicializa os sub-arquivos modulares (feed, calculadora de apoio, dashboard, impacto)
    if (typeof initFeed === "function") initFeed();
    if (typeof initDonation === "function") initDonation();
    if (typeof initDashboard === "function") initDashboard();
    if (typeof initImpact === "function") initImpact();

    // Renderiza a tabela de extratos com os dados mockados
    renderExtratos();

    // Entra inicialmente no Feed
    navigateToView("feed");
}

// Atualiza o saldo exibido no painel lateral
function updateWalletDisplay() {
    const sidebarWalletBalance = document.getElementById("sidebar-wallet-balance");
    if (sidebarWalletBalance) {
        sidebarWalletBalance.innerText = `R$ ${AppState.currentUser.balance.toFixed(2)}`;
    }
    const hubBalance = document.getElementById("wallet-hub-balance");
    if (hubBalance) {
        hubBalance.innerText = `R$ ${AppState.currentUser.balance.toFixed(2)}`;
    }
}

// ROTEAMENTO SPA (Alterna entre abas ocultando/exibindo seções)
// Contém barreira que bloqueia visitantes de acessarem páginas financeiras
function navigateToView(viewId) {
    // BARREIRA DE VISITANTE: impede acesso a abas protegidas sem login
    const viewsBloqueadasVisitante = ["support", "statements", "dashboard", "profile"];
    if (AppState.userType === "guest" && viewsBloqueadasVisitante.includes(viewId)) {
        requireLogin(`acessar a aba ${viewId === 'support' ? 'Apoiar Streamer' : (viewId === 'statements' ? 'Carteira' : 'Meu Perfil')}`);
        return;
    }

    // Oculta todas as views de seções
    const views = document.querySelectorAll(".view-container");
    views.forEach(view => {
        view.classList.add("hidden");
    });

    // Exibe a view selecionada
    const targetView = document.getElementById(`${viewId}-view`);
    if (targetView) {
        targetView.classList.remove("hidden");
    }

    // Pausa a reprodução dos vídeos caso saia do Feed
    if (viewId !== "feed") {
        const videos = document.querySelectorAll(".clip-video-wrapper video");
        videos.forEach(video => {
            video.pause();
            const playOverlay = video.closest(".clip-video-wrapper").nextElementSibling;
            if (playOverlay) playOverlay.style.opacity = "1";
        });
    }

    // Atualiza a classe 'active' de destaque nos botões de navegação
    const navItems = document.querySelectorAll(".nav-item, .mobile-nav-item");
    navItems.forEach(item => {
        const itemTarget = item.getAttribute("data-view");
        if (itemTarget === viewId) {
            item.classList.add("active");
            if (viewId === "feed" || viewId === "dashboard" || viewId === "about") {
                item.classList.remove("active-blue");
            } else {
                item.classList.add("active-blue");
            }
        } else {
            item.classList.remove("active");
            item.classList.remove("active-blue");
        }
    });

    // Gatilhos para atualizar dados dinâmicos ao abrir seções específicas
    if (viewId === "dashboard" && typeof updateDashboardStats === "function") {
        updateDashboardStats();
    }
    if (viewId === "impact" && typeof updateImpactStats === "function") {
        updateImpactStats();
    }
    if (viewId === "statements") {
        renderExtratos();
        updateWalletDisplay();
    }
}

// Exibe popup forçando login de visitantes que tentam interagir com o site
function requireLogin(acao) {
    const login = confirm(`Oops! Você precisa fazer login para ${acao}.\n\nDeseja ir para a tela de identificação agora?`);
    if (login) {
        handleLogout();
    }
}

// ALTERNADOR DE TABS DE EXTRATO (Geral, Streamers, Caridades)
function switchExtratoTab(event, tabId) {
    // Desativa botões e esconde tabelas
    const buttons = document.querySelectorAll(".tabs-nav .tab-btn");
    buttons.forEach(btn => btn.classList.remove("active"));
    
    const tableContainers = document.querySelectorAll(".extrato-table-container");
    tableContainers.forEach(container => container.classList.add("hidden"));

    // Ativa botão e exibe tabela alvo
    event.target.classList.add("active");
    const targetTable = document.getElementById(`extrato-tab-${tabId}`);
    if (targetTable) targetTable.classList.remove("hidden");
}

// RENDERIZADOR DINÂMICO DAS TABELAS DE EXTRATO
function renderExtratos() {
    const tbodyGeral = document.getElementById("table-body-geral");
    const tbodyStreamers = document.getElementById("table-body-streamers");
    const tbodyCharities = document.getElementById("table-body-charities");

    if (!tbodyGeral) return;

    // Limpa registros anteriores
    tbodyGeral.innerHTML = "";
    tbodyStreamers.innerHTML = "";
    tbodyCharities.innerHTML = "";

    // Filtra transações se for visitante (exibe histórico de demonstração) ou usuário logado
    const displayList = AppState.transactions;

    if (displayList.length === 0) {
        const noDataRow = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Nenhuma transação encontrada.</td></tr>`;
        tbodyGeral.innerHTML = noDataRow;
        tbodyStreamers.innerHTML = noDataRow;
        tbodyCharities.innerHTML = noDataRow;
        return;
    }

    displayList.forEach(tx => {
        // 1. Preenche Tabela Geral
        const rowGeral = document.createElement("tr");
        rowGeral.innerHTML = `
            <td style="color: var(--text-secondary);">${tx.date}</td>
            <td style="font-weight: 600; color: #FFF;">${tx.type}</td>
            <td>${tx.description}</td>
            <td style="font-weight: 700; color: ${tx.type.includes("Depósito") || tx.type.includes("Ganhos") ? 'var(--success)' : 'var(--primary-yellow)'}">
                ${tx.type.includes("Depósito") || tx.type.includes("Ganhos") ? '+' : '-'}R$ ${tx.value.toFixed(2)}
            </td>
            <td><span class="status-badge ${tx.status}">${tx.status}</span></td>
        `;
        tbodyGeral.appendChild(rowGeral);

        // 2. Preenche Tabela de Streamers (somente transações de apoios)
        if (tx.type === "Apoio Enviado" && tx.streamer) {
            const rowStreamer = document.createElement("tr");
            const streamerShare = tx.value * 0.90; // 90% para o criador
            rowStreamer.innerHTML = `
                <td style="color: var(--text-secondary);">${tx.date}</td>
                <td style="font-weight: 600; color: #FFF;">${tx.streamer}</td>
                <td style="font-weight: 700; color: var(--text-primary);">R$ ${tx.value.toFixed(2)}</td>
                <td style="font-weight: 700; color: var(--primary-yellow);">R$ ${streamerShare.toFixed(2)}</td>
                <td><span class="status-badge confirmado">repassado</span></td>
            `;
            tbodyStreamers.appendChild(rowStreamer);
        }

        // 3. Preenche Tabela de Doações Sociais (onde houver valor repassado)
        if (tx.charityValue > 0) {
            const rowCharity = document.createElement("tr");
            rowCharity.innerHTML = `
                <td style="color: var(--text-secondary);">${tx.date}</td>
                <td>Global</td>
                <td style="font-weight: 600; color: #FFF;">Fundo Social Clipa Ai</td>
                <td style="font-weight: 700; color: var(--primary-blue);">R$ ${tx.charityValue.toFixed(2)}</td>
                <td><a href="#" class="blockchain-link" onclick="event.preventDefault(); alert('Recibo na Blockchain verificado: ID ${tx.blockchain}');">${tx.blockchain}</a></td>
            `;
            tbodyCharities.appendChild(rowCharity);
        }
    });
}

// LOGICA DOS MODAIS DE DEPOSITO PIX
function openDepositModal() {
    if (AppState.userType === 'guest') {
        requireLogin("depositar saldo");
        return;
    }
    const modal = document.getElementById("deposit-modal");
    if (modal) modal.classList.add("active");
}

function closeDepositModal() {
    const modal = document.getElementById("deposit-modal");
    if (modal) modal.classList.remove("active");
}

// LOGICA DOS MODAIS DE SAQUE PIX
function openWithdrawModal() {
    if (AppState.userType === 'guest') {
        requireLogin("sacar rendimentos");
        return;
    }
    const modal = document.getElementById("withdraw-modal");
    if (modal) {
        const withdrawAmountInput = document.getElementById("withdraw-amount");
        if (withdrawAmountInput) {
            withdrawAmountInput.value = AppState.currentUser.balance.toFixed(2);
            withdrawAmountInput.max = AppState.currentUser.balance;
        }
        modal.classList.add("active");
    }
}

function closeWithdrawModal() {
    const modal = document.getElementById("withdraw-modal");
    if (modal) modal.classList.remove("active");
}

// Copia o código Pix copia e cola fictício
function copyPixKey() {
    navigator.clipboard.writeText("00020101021226820014br.gov.bcb.pix2560pix.clipa.ai/doacoes5204000053039865802BR5915ClipaAiLtda6009SaoPaulo62070503***63041A2D");
    if (typeof showToast === "function") {
        showToast("Copiado! Chave Pix Copia e Cola copiada.");
    }
}

// Simula com sucesso o recebimento do depósito Pix
async function simulateDepositSuccess() {
    const depositAmountInput = document.getElementById("deposit-amount");
    const amount = parseFloat(depositAmountInput?.value || 50.00);
    
    if (isNaN(amount) || amount <= 0) {
        alert("Por favor, insira um valor válido de depósito.");
        return;
    }

    // Efetua crédito assíncrono no servidor fictício
    AppState.currentUser.balance += amount;
    
    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

    // Registra na API/Extrato
    await ApiInterface.postTransaction({
        id: "tx-" + Math.floor(Math.random()*10000),
        date: dateStr,
        type: "Depósito Pix",
        description: "Recarga de saldo na carteira",
        value: amount,
        status: "confirmado",
        streamer: "",
        charityValue: 0.00,
        blockchain: ""
    });

    updateWalletDisplay();
    if (typeof updateDashboardStats === "function") updateDashboardStats();
    renderExtratos();
    closeDepositModal();

    if (typeof showToast === "function") {
        showToast(`Pix recebido! R$ ${amount.toFixed(2)} foi creditado na carteira.`);
    }
}

// Processa o saque da conta de criadores via Pix
async function handleWithdrawSubmit(event) {
    event.preventDefault();
    const pixKey = document.getElementById("withdraw-pix-key")?.value;
    const amountInput = document.getElementById("withdraw-amount");
    const amount = parseFloat(amountInput?.value || 0);

    if (!pixKey) {
        alert("Por favor, informe a chave Pix de destino.");
        return;
    }

    if (isNaN(amount) || amount < 10) {
        alert("O valor mínimo para saque é de R$ 10,00.");
        return;
    }

    if (amount > AppState.currentUser.balance) {
        alert("Saldo insuficiente para realizar este saque.");
        return;
    }

    // Deduz do saldo local
    AppState.currentUser.balance -= amount;

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

    // Registra débito
    await ApiInterface.postTransaction({
        id: "tx-" + Math.floor(Math.random()*10000),
        date: dateStr,
        type: "Saque Pix",
        description: "Saque solicitado para conta bancária",
        value: amount,
        status: "pendente",
        streamer: "",
        charityValue: 0.00,
        blockchain: ""
    });

    if (typeof updateDashboardStats === "function") updateDashboardStats();
    updateWalletDisplay();
    renderExtratos();
    closeWithdrawModal();

    if (typeof showToast === "function") {
        showToast(`Saque solicitado! R$ ${amount.toFixed(2)} está em análise.`);
    }
    
    const pixKeyField = document.getElementById("withdraw-pix-key");
    if (pixKeyField) pixKeyField.value = "";
}

/* ==========================================================================
   FASE 3: PROFILE UPDATE & GOOGLE AUTHENTICATOR 2FA LOGIC
   ========================================================================== */

// Salva as atualizações do formulário de perfil de usuário
async function handleProfileUpdate(event) {
    event.preventDefault();
    const nick = document.getElementById("settings-nick").value;
    const email = document.getElementById("settings-email").value;
    const pass = document.getElementById("settings-password").value;
    const confirmPass = document.getElementById("settings-confirm-password").value;

    if (pass && pass !== confirmPass) {
        alert("As senhas inseridas não coincidem.");
        return;
    }

    const payload = { name: nick, email: email };
    if (pass) payload.password = pass;

    // Envia dados ao servidor assíncrono
    await ApiInterface.updateProfile(payload);

    // Atualiza elementos visuais do menu e cabeçalhos
    const profileSummary = document.querySelector(".user-profile-summary");
    if (profileSummary) {
        profileSummary.innerHTML = `
            <img class="user-avatar" src="${AppState.currentUser.avatar}" alt="${AppState.currentUser.name}">
            <div class="user-info" style="flex-grow: 1;">
                <span class="user-name">${AppState.currentUser.name}</span>
                <span class="user-handle">${AppState.currentUser.handle}</span>
            </div>
            <button onclick="handleLogout()" style="color: var(--error); font-size: 18px; padding: 4px;" title="Sair da conta">
                🚪
            </button>
        `;
    }

    const settingsName = document.getElementById("profile-settings-name");
    if (settingsName) settingsName.innerText = AppState.currentUser.name;

    // Limpa campos de senha por segurança
    document.getElementById("settings-password").value = "";
    document.getElementById("settings-confirm-password").value = "";

    if (typeof showToast === "function") {
        showToast("Perfil atualizado com sucesso!");
    }
}

// Controla a ativação/desativação do interruptor 2FA
function handle2FAToggle(event) {
    const toggle = event.target;
    if (toggle.checked) {
        // Força abertura do modal para sincronizar com Google Authenticator
        openOTPModal();
    } else {
        AppState.currentUser.twoFactorEnabled = false;
        if (typeof showToast === "function") {
            showToast("Autenticação 2FA desativada.");
        }
    }
}

// Abre o modal de verificação OTP do 2FA
function openOTPModal() {
    // Configura o link do QRCode simulado com o email do usuário
    const qrImg = document.getElementById("otp-qrcode-img");
    if (qrImg) {
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=otpauth://totp/ClipaAi:${AppState.currentUser.email}?secret=CLIPA_AI_SECRET_2FA_KEY_2026&issuer=ClipaAi`;
    }

    const modal = document.getElementById("otp-modal");
    if (modal) modal.classList.add("active");
    
    // Foca o primeiro campo de digito
    setTimeout(() => {
        document.getElementById("otp-digit-1")?.focus();
    }, 300);
}

// Fecha o modal limpando os campos
function closeOTPModal() {
    const modal = document.getElementById("otp-modal");
    if (modal) modal.classList.remove("active");

    // Reseta o interruptor nas configurações caso tenha fechado sem validar
    const toggle = document.getElementById("settings-2fa-toggle");
    if (toggle) toggle.checked = AppState.currentUser.twoFactorEnabled;

    // Limpa campos do modal 2FA
    for (let i = 1; i <= 6; i++) {
        const field = document.getElementById(`otp-digit-${i}`);
        if (field) field.value = "";
    }
}

// Avança o foco do cursor automaticamente ao digitar nos inputs do OTP
function moveToNextOTPField(el, index) {
    // Permite apenas números nos campos
    el.value = el.value.replace(/[^0-9]/g, '');
    
    if (el.value.length === 1 && index < 6) {
        document.getElementById(`otp-digit-${index + 1}`).focus();
    }
}

// Retrocede o foco ao apagar dígitos no formulário do OTP (Backspace)
function handleOTPBackspace(event, index) {
    if (event.key === "Backspace" && event.target.value.length === 0 && index > 1) {
        const prevField = document.getElementById(`otp-digit-${index - 1}`);
        if (prevField) {
            prevField.focus();
            prevField.value = "";
        }
    }
}

// Confirma a autenticação OTP simulada
function handleOTPVerify(event) {
    event.preventDefault();
    
    // Coleta os valores digitados nos 6 campos do OTP
    let code = "";
    for (let i = 1; i <= 6; i++) {
        code += document.getElementById(`otp-digit-${i}`).value;
    }

    if (code.length < 6) {
        alert("Por favor, preencha todos os 6 dígitos.");
        return;
    }

    // Simula validação bem-sucedida de qualquer código digitado com 6 caracteres numéricos
    AppState.currentUser.twoFactorEnabled = true;
    
    const toggle = document.getElementById("settings-2fa-toggle");
    if (toggle) toggle.checked = true;

    closeOTPModal();

    if (typeof showToast === "function") {
        showToast("Segurança 2FA ativada via Google Authenticator com sucesso!");
    }
}
