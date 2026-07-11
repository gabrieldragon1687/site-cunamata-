/**
 * ==========================================================================
 * CLIPA AI - SISTEMA DE GERENCIAMENTO DE ESTADO E NAVEGAÇÃO SPA (VERSÃO FASE 4)
 * ==========================================================================
 * Este arquivo foi atualizado para gerenciar a conformidade regulatória KYC 
 * (cadastro de CPF e endereço completo), o clube de fidelidade/recompensas, 
 * o feed de alertas de mensagens estilo LivePix, a gaveta de comentários dos 
 * vídeos e o histórico em timeline do Fundo Social.
 * 
 * Contém chamadas de rede simuladas com Promises para persistência mockada.
 */

// ESTADO GLOBAL DO APLICATIVO (Simulação de Banco de Dados)
const AppState = {
    isLoggedIn: false,
    userType: null,

    // Dados do usuário conectado ampliado com campos KYC de endereço e recompensas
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
        twoFactorEnabled: false,
        
        // Dados regulatórios KYC (Fase 4)
        cpf: "000.000.000-00",
        cep: "00000-000",
        address: "Rua de Exemplo, Nº 123",
        neighborhood: "Bairro Central",
        city: "São Paulo",
        uf: "SP",

        // Controle do Clube de Recompensas (Fase 4)
        points: 0,
        level: "Bronze",
        activeNeonFrame: false // Se verdadeiro, aplica borda amarela pulsante no avatar
    },

    // Presets de contas mockadas com dados completos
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
            twoFactorEnabled: false,
            cpf: "123.456.789-00",
            cep: "01310-200",
            address: "Avenida Paulista, Nº 1000",
            neighborhood: "Bela Vista",
            city: "São Paulo",
            uf: "SP",
            points: 1500,
            level: "Prata",
            activeNeonFrame: false,
            livePixKey: "livepix.gg/arthur_clips" // Chave LivePix do streamer cadastrada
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
            twoFactorEnabled: false,
            cpf: "987.654.321-99",
            cep: "22021-001",
            address: "Avenida Atlântica, Nº 500",
            neighborhood: "Copacabana",
            city: "Rio de Janeiro",
            uf: "RJ",
            points: 1200,
            level: "Bronze",
            activeNeonFrame: false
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
            twoFactorEnabled: false,
            cpf: "000.000.000-00",
            cep: "00000-000",
            address: "Sem Endereço",
            neighborhood: "Nenhum",
            city: "Nenhuma",
            uf: "UF",
            points: 0,
            level: "Nenhum",
            activeNeonFrame: false
        }
    },

    streamers: [
        {
            id: "gaules",
            name: "Alexandre Gaules",
            handle: "@gaules",
            avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&q=80",
            game: "Counter-Strike 2",
            followers: "4.1M",
            online: true,
            livePixKey: "livepix.gg/gaules" // Vinculado com LivePix oficial
        },
        {
            id: "alanzoka",
            name: "Alan Ferreira",
            handle: "@alanzoka",
            avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
            game: "Resident Evil 4",
            followers: "6.3M",
            online: true,
            livePixKey: "" // Não tem LivePix - ativará a carteira de garantia Clipa Ai
        },
        {
            id: "casimito",
            name: "Casimiro Miguel",
            handle: "@casimito",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
            game: "Talk Shows / Futebol",
            followers: "3.8M",
            online: false,
            livePixKey: "livepix.gg/casimito"
        },
        {
            id: "coringa",
            name: "Victor Coringa",
            handle: "@loud_coringa",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
            game: "GTA V - RP",
            followers: "3.2M",
            online: true,
            livePixKey: "livepix.gg/loud_coringa"
        },
        {
            id: "nobru",
            name: "Bruno Nobru",
            handle: "@nobrutv",
            avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
            game: "Free Fire",
            followers: "8.5M",
            online: false,
            livePixKey: ""
        }
    ],

    clips: [
        {
            id: 1,
            creatorHandle: "@gaules",
            creatorName: "Gaules",
            creatorAvatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&q=80",
            description: "CLUTCH INCRÍVEL 1v4 NA DUST 2! O Major tá pegando fogo rapaziada! 🔥🎮 #clipa_ai",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-controller-close-up-holding-hands-41474-large.mp4",
            likes: 4820,
            hasLiked: false,
            views: "24.5K",
            tags: ["#CS2", "#Major", "#Gaules", "#Clutch"],
            tiktokUrl: "https://tiktok.com/@gaules/video/12345",
            tiktokVerified: true
        },
        {
            id: 2,
            creatorHandle: "@alanzoka",
            creatorName: "Alanzoka",
            creatorAvatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
            description: "AQUELE SUSTO DE LEI NO RE4 REMAKE! Eu quase tive um treco aqui kkkkk 😭😱 #clipa_ai",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-retro-game-arcade-41857-large.mp4",
            likes: 9340,
            hasLiked: false,
            views: "52.1K",
            tags: ["#RE4", "#Terror", "#Susto", "#Alan"],
            tiktokUrl: "https://tiktok.com/@alanzoka/video/67890",
            tiktokVerified: true
        },
        {
            id: 3,
            creatorHandle: "@loud_coringa",
            creatorName: "Coringa",
            creatorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
            description: "A fuga mais insana da polícia no GTA RP hoje! Os caras não pegam nunca! 🚓🏎️ #clipa_ai",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-gamer-playing-with-a-controller-41484-large.mp4",
            likes: 12890,
            hasLiked: false,
            views: "89.2K",
            tags: ["#GTARP", "#Fuga", "#LOUD", "#Coringa"],
            tiktokUrl: "",
            instagramUrl: "https://instagram.com/p/1234",
            facebookUrl: "",
            tiktokVerified: true
        }
    ],

    charity: {
        totalRaised: 425900.00,
        africa: { raised: 212950.00, target: 300000.00 },
        brazil: { raised: 212950.00, target: 250000.00 }
    },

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

    // Banco de Alertas e Mensagens recebidos no estilo LivePix (Fase 4)
    livePixAlerts: [
        {
            id: "lp-001",
            streamer: "Alexandre Gaules",
            sender: "Lívia Costa",
            value: 50.00,
            message: "Joga muito Gau! Manda um salve para a turma do Clipa Ai!",
            method: "LivePix API",
            date: "2026-07-05 11:30"
        },
        {
            id: "lp-002",
            streamer: "Alan Ferreira",
            sender: "Arthur Pendragon",
            value: 30.00,
            message: "Alan, testa esse clipe que postei aqui, ficou insano!",
            method: "Garantia Clipa Ai", // Fallback
            date: "2026-07-05 12:05"
        }
    ],

    // Histórico de Comentários vinculados por ID de vídeo (Fase 4)
    comments: {
        1: [
            { id: 1, author: "Lívia Costa", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", text: "Esse clutch foi absurdo! Gritei muito na live kkk 😱⚡", date: "2026-06-27 15:45" },
            { id: 2, author: "Arthur Pendragon", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80", text: "Gaules na Dust 2 é outro nível mesmo.", date: "2026-06-27 16:10" }
        ],
        2: [
            { id: 1, author: "Lívia Costa", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", text: "Eu quase caí da cadeira de susto nessa parte kkkk", date: "2026-06-28 09:20" }
        ],
        3: []
    },

    // Timeline de Repasses do Fundo Social (Transparência da destinação) (Fase 4)
    socialTimeline: [
        {
            date: "30 Junho 2026",
            title: "Repasse Solidário - Moçambique",
            desc: "Valor de R$ 15.000,00 repassado para a Cruz Vermelha Internacional para a aquisição de geradores solares destinados à bomba do poço em Tete, Moçambique.",
            value: 15000.00,
            target: "África"
        },
        {
            date: "15 Junho 2026",
            title: "Compra de Alimentos - Cozinhas no Brasil",
            desc: "Valor de R$ 12.800,00 transferido para a Central Única das Favelas (CUFA) para financiar o fornecimento de 3.200 marmitas solidárias em Paraisópolis, São Paulo.",
            value: 12800.00,
            target: "Brasil"
        },
        {
            date: "31 Maio 2026",
            title: "Saneamento e Solares - Moçambique",
            desc: "Primeiro repasse de R$ 20.000,00 da Clipa Ai Ltda destinado ao início das obras de fundação do poço artesiano na província de Sofala.",
            value: 20000.00,
            target: "África"
        }
    ],

    selectedStreamerForDonation: null,
    activeCommentClipId: null // Guard para saber em qual clipe a gaveta está focada
};

// VETOR DE INTERFACE DE API
const ApiInterface = {
    simulateFetch: function(dataToReturn, delay = 300) {
        return new Promise(resolve => setTimeout(() => resolve(dataToReturn), delay));
    },
    login: async function(role) {
        return this.simulateFetch({ success: true, profile: AppState.presets[role] }, 400);
    },
    postTransaction: async function(txData) {
        AppState.transactions.unshift(txData);
        return this.simulateFetch({ success: true }, 200);
    },
    updateProfile: async function(profileData) {
        Object.assign(AppState.currentUser, profileData);
        return this.simulateFetch({ success: true }, 500);
    }
};

// CONTROLE DO CICLO DE VIDA DO APLICATIVO
document.addEventListener("DOMContentLoaded", () => {
    checkLoginStatus();
});

function checkLoginStatus() {
    const loginScreen = document.getElementById("login-screen");
    if (!AppState.isLoggedIn) {
        if (loginScreen) loginScreen.classList.remove("hidden");
    } else {
        if (loginScreen) loginScreen.classList.add("hidden");
        initApp();
    }
}

// LOGIN RÁPIDO DO MODO DEMONSTRAÇÃO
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
        console.error(e);
    }
}

// LOGOUT
function handleLogout() {
    AppState.isLoggedIn = false;
    AppState.userType = null;
    checkLoginStatus();
    const videos = document.querySelectorAll(".clip-video-wrapper video");
    videos.forEach(v => v.pause());
    
    // Reseta moldura neon no logout
    const avatar = document.querySelector(".sidebar-footer .user-avatar");
    if (avatar) avatar.classList.remove("neon-profile-avatar");
}

// CADASTRO FINANCEIRO COMPLETO (KYC) - Fase 4
function showSignupForm() {
    document.getElementById("login-card-main").classList.add("hidden");
    document.getElementById("login-card-signup").classList.remove("hidden");
}

function hideSignupForm() {
    document.getElementById("login-card-signup").classList.add("hidden");
    document.getElementById("login-card-main").classList.remove("hidden");
}

// Formatação automática de CPF na digitação
function formatCPF(el) {
    let value = el.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    el.value = value;
}

// Formatação automática de CEP na digitação
function formatCEP(el) {
    let value = el.value.replace(/\D/g, "");
    if (value.length > 8) value = value.slice(0, 8);
    value = value.replace(/(\d{5})(\d)/, "$1-$2");
    el.value = value;
}

// Simulação de consulta CEP (Preenchimento de Endereço Automático)
async function fetchCEPData(cepRaw) {
    const cep = cepRaw.replace(/\D/g, "");
    if (cep.length !== 8) return;

    if (typeof showToast === "function") showToast("Buscando CEP regulamentado...");
    
    // Simula resposta da API ViaCEP com atraso de rede
    setTimeout(() => {
        const addressMap = {
            "01310200": { logradouro: "Avenida Paulista", bairro: "Bela Vista", localidade: "São Paulo", uf: "SP" },
            "22021001": { logradouro: "Avenida Atlântica", bairro: "Copacabana", localidade: "Rio de Janeiro", uf: "RJ" },
            "70040010": { logradouro: "Esplanada dos Ministérios", bairro: "Zona Cívico-Administrativa", localidade: "Brasília", uf: "DF" }
        };

        const found = addressMap[cep] || { 
            logradouro: "Rua das Flores", 
            bairro: "Bairro do Sol", 
            localidade: "Cidade de Amostra", 
            uf: "SP" 
        };

        document.getElementById("signup-address").value = found.logradouro;
        document.getElementById("signup-neighborhood").value = found.bairro;
        document.getElementById("signup-city").value = found.localidade;
        document.getElementById("signup-uf").value = found.uf;
        
        if (typeof showToast === "function") showToast("Endereço preenchido com sucesso!");
    }, 500);
}

// Submissão do cadastro completo KYC
async function handleSignupSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    const cpf = document.getElementById("signup-cpf").value;
    const cep = document.getElementById("signup-cep").value;
    const address = document.getElementById("signup-address").value + ", Nº " + document.getElementById("signup-number").value;
    const neighborhood = document.getElementById("signup-neighborhood").value;
    const city = document.getElementById("signup-city").value;
    const uf = document.getElementById("signup-uf").value;
    const role = document.getElementById("signup-role").value;

    if (cpf.length < 14 || cep.length < 9) {
        alert("Por favor, preencha corretamente o CPF e o CEP.");
        return;
    }

    // Vincula dados ao perfil do usuário no AppState
    AppState.currentUser = {
        name: name,
        handle: `@${name.toLowerCase().replace(/\s+/g, "_")}`,
        email: email,
        password: password,
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        balance: 100.00, // Dá R$ 100 de bônus regulatório para começar
        views: 0,
        likes: 0,
        followers: 0,
        twoFactorEnabled: false,
        cpf: cpf,
        cep: cep,
        address: address,
        neighborhood: neighborhood,
        city: city,
        uf: uf,
        points: 200, // Bônus de boas-vindas do Clube de Recompensas!
        level: "Bronze",
        activeNeonFrame: false
    };

    AppState.isLoggedIn = true;
    AppState.userType = role;

    // Fecha as telas de barreira e inicializa a SPA
    hideSignupForm();
    checkLoginStatus();

    if (typeof showToast === "function") {
        showToast("Conta ativada com conformidade KYC! Ganhos liberados.");
    }
}

// INICIALIZADOR DA SPA
function initApp() {
    const creatorNavs = document.querySelectorAll("#nav-btn-dashboard, #mob-btn-dashboard, #nav-btn-livepix-alerts, #mob-btn-livepix-alerts");
    const sidebarWallet = document.getElementById("sidebar-wallet-card");
    const dashWithdrawBtn = document.getElementById("dash-withdraw-btn");
    const dashDepositBtn = document.getElementById("dash-deposit-btn");
    const walletTitle = document.getElementById("wallet-card-title");
    const demoBanner = document.getElementById("demo-banner-strip");

    // Configura layout de Apoiador
    if (AppState.userType === "supporter") {
        creatorNavs.forEach(nav => nav.style.display = "none");
        if (sidebarWallet) sidebarWallet.style.display = "flex";
        if (demoBanner) demoBanner.style.display = "none";
        updateWalletDisplay();
    } 
    // Configura layout de Criador (Streamer)
    else if (AppState.userType === "creator") {
        creatorNavs.forEach(nav => nav.style.display = "flex");
        if (sidebarWallet) sidebarWallet.style.display = "none";
        if (demoBanner) demoBanner.style.display = "none";
        
        if (dashWithdrawBtn) dashWithdrawBtn.classList.remove("hidden");
        if (dashDepositBtn) dashDepositBtn.classList.add("hidden");
        if (walletTitle) walletTitle.innerText = "Pontos de Criador Acumulados";
    } 
    // Configura layout de Visitante (Demo)
    else {
        creatorNavs.forEach(nav => nav.style.display = "none");
        if (sidebarWallet) sidebarWallet.style.display = "none";
        if (demoBanner) demoBanner.style.display = "flex";
    }

    // Atualiza o display das configurações com os dados KYC
    updateKYCDisplay();

    // Vincula a ficha lateral inferior
    const profileSummary = document.querySelector(".user-profile-summary");
    if (profileSummary) {
        profileSummary.innerHTML = `
            <img class="user-avatar ${AppState.currentUser.activeNeonFrame ? 'neon-profile-avatar' : ''}" src="${AppState.currentUser.avatar}" alt="${AppState.currentUser.name}">
            <div class="user-info" style="flex-grow: 1;">
                <span class="user-name">${AppState.currentUser.name}</span>
                <span class="user-handle">${AppState.currentUser.handle}</span>
            </div>
            <button onclick="handleLogout()" style="color: var(--error); font-size: 18px; padding: 4px;" title="Sair da conta">
                🚪
            </button>
        `;
    }

    // Configura formulários do painel perfil
    const settingsNick = document.getElementById("settings-nick");
    const settingsEmail = document.getElementById("settings-email");
    const settingsAvatar = document.getElementById("profile-settings-avatar");
    const settingsName = document.getElementById("profile-settings-name");
    const settingsHandle = document.getElementById("profile-settings-handle");
    const settings2FA = document.getElementById("settings-2fa-toggle");

    if (settingsNick) settingsNick.value = AppState.currentUser.name;
    if (settingsEmail) settingsEmail.value = AppState.currentUser.email;
    if (settingsAvatar) {
        settingsAvatar.src = AppState.currentUser.avatar;
        if (AppState.currentUser.activeNeonFrame) settingsAvatar.classList.add("neon-profile-avatar");
    }
    if (settingsName) settingsName.innerText = AppState.currentUser.name;
    if (settingsHandle) settingsHandle.innerText = AppState.currentUser.handle;
    if (settings2FA) settings2FA.checked = AppState.currentUser.twoFactorEnabled;

    // Vincula eventos SPA nos botões nav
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

    // Inicia sub-scripts
    if (typeof initFeed === "function") initFeed();
    if (typeof initDonation === "function") initDonation();
    if (typeof initDashboard === "function") initDashboard();
    if (typeof initImpact === "function") initImpact();

    renderExtratos();
    updateRewardsDisplay();
    renderLivePixAlerts();
    renderImpactTimeline();

    navigateToView("feed");
}

// Atualiza o bloco visual das configurações de KYC
function updateKYCDisplay() {
    const displayCPF = document.getElementById("kyc-display-cpf");
    const displayCEP = document.getElementById("kyc-display-cep");
    const displayAddress = document.getElementById("kyc-display-address");
    const displayNeighborhood = document.getElementById("kyc-display-neighborhood");
    const displayCity = document.getElementById("kyc-display-city");
    const displayUF = document.getElementById("kyc-display-uf");

    if (displayCPF) displayCPF.innerText = AppState.currentUser.cpf;
    if (displayCEP) displayCEP.innerText = AppState.currentUser.cep;
    if (displayAddress) displayAddress.innerText = AppState.currentUser.address;
    if (displayNeighborhood) displayNeighborhood.innerText = AppState.currentUser.neighborhood;
    if (displayCity) displayCity.innerText = AppState.currentUser.city;
    if (displayUF) displayUF.innerText = AppState.currentUser.uf;
}

// Atualiza o display financeiro de saldo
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

// NAVEGAÇÃO SPA
function navigateToView(viewId) {
    const viewsBloqueadasVisitante = ["support", "statements", "dashboard", "profile", "rewards", "livepix-alerts"];
    if (AppState.userType === "guest" && viewsBloqueadasVisitante.includes(viewId)) {
        requireLogin(`acessar a aba ${viewId}`);
        return;
    }

    const views = document.querySelectorAll(".view-container");
    views.forEach(view => view.classList.add("hidden"));

    const targetView = document.getElementById(`${viewId}-view`);
    if (targetView) targetView.classList.remove("hidden");

    if (viewId !== "feed") {
        const videos = document.querySelectorAll(".clip-video-wrapper video");
        videos.forEach(video => {
            video.pause();
            const playOverlay = video.closest(".clip-video-wrapper").nextElementSibling;
            if (playOverlay) playOverlay.style.opacity = "1";
        });
    }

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

    if (viewId === "dashboard" && typeof updateDashboardStats === "function") {
        updateDashboardStats();
    }
    if (viewId === "impact" && typeof updateImpactStats === "function") {
        updateImpactStats();
        renderImpactTimeline();
    }
    if (viewId === "statements") {
        renderExtratos();
        updateWalletDisplay();
    }
    if (viewId === "rewards") {
        updateRewardsDisplay();
    }
    if (viewId === "livepix-alerts") {
        renderLivePixAlerts();
    }
}

function requireLogin(acao) {
    const login = confirm(`Oops! Você precisa preencher o cadastro regulamentado para ${acao}.\n\nDeseja abrir a tela de cadastro agora?`);
    if (login) {
        handleLogout();
    }
}

// ALTERNADOR DE ABAS DE EXTRATO
function switchExtratoTab(event, tabId) {
    const buttons = document.querySelectorAll(".tabs-nav .tab-btn");
    buttons.forEach(btn => btn.classList.remove("active"));
    const tableContainers = document.querySelectorAll(".extrato-table-container");
    tableContainers.forEach(container => container.classList.add("hidden"));
    event.target.classList.add("active");
    const targetTable = document.getElementById(`extrato-tab-${tabId}`);
    if (targetTable) targetTable.classList.remove("hidden");
}

// RENDERIZADOR DAS TABELAS DE EXTRATO
function renderExtratos() {
    const tbodyGeral = document.getElementById("table-body-geral");
    const tbodyStreamers = document.getElementById("table-body-streamers");
    const tbodyCharities = document.getElementById("table-body-charities");

    if (!tbodyGeral) return;

    tbodyGeral.innerHTML = "";
    tbodyStreamers.innerHTML = "";
    tbodyCharities.innerHTML = "";

    const displayList = AppState.transactions;

    if (displayList.length === 0) {
        const noDataRow = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Nenhuma transação encontrada.</td></tr>`;
        tbodyGeral.innerHTML = noDataRow;
        tbodyStreamers.innerHTML = noDataRow;
        tbodyCharities.innerHTML = noDataRow;
        return;
    }

    displayList.forEach(tx => {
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

        if (tx.type === "Apoio Enviado" && tx.streamer) {
            const rowStreamer = document.createElement("tr");
            const streamerShare = tx.value * 0.90;
            rowStreamer.innerHTML = `
                <td style="color: var(--text-secondary);">${tx.date}</td>
                <td style="font-weight: 600; color: #FFF;">${tx.streamer}</td>
                <td style="font-weight: 700; color: var(--text-primary);">R$ ${tx.value.toFixed(2)}</td>
                <td style="font-weight: 700; color: var(--primary-yellow);">R$ ${streamerShare.toFixed(2)}</td>
                <td><span class="status-badge confirmado">repassado</span></td>
            `;
            tbodyStreamers.appendChild(rowStreamer);
        }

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

// DEPOSITOS E SAQUES PIX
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

function copyPixKey() {
    navigator.clipboard.writeText("00020101021226820014br.gov.bcb.pix2560pix.clipa.ai/doacoes5204000053039865802BR5915ClipaAiLtda6009SaoPaulo62070503***63041A2D");
    if (typeof showToast === "function") showToast("Copiado! Chave Pix Copia e Cola copiada.");
}

async function simulateDepositSuccess() {
    const depositAmountInput = document.getElementById("deposit-amount");
    const amount = parseFloat(depositAmountInput?.value || 50.00);
    
    if (isNaN(amount) || amount <= 0) {
        alert("Por favor, insira um valor válido de depósito.");
        return;
    }

    AppState.currentUser.balance += amount;
    
    // Adiciona pontos de fidelidade (1 ponto por R$ 1,00 depositado) (Fase 4)
    addRewardsPoints(Math.floor(amount));

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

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
        showToast(`Pix recebido! R$ ${amount.toFixed(2)} foi creditado e você ganhou ${Math.floor(amount)} pontos!`);
    }
}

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
        alert("Saldo insuficiente.");
        return;
    }

    AppState.currentUser.balance -= amount;

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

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
        showToast(`Saque regulado! R$ ${amount.toFixed(2)} está em processamento de compensação.`);
    }
}

// PERFIL & 2FA
async function handleProfileUpdate(event) {
    event.preventDefault();
    const nick = document.getElementById("settings-nick").value;
    const email = document.getElementById("settings-email").value;
    const pass = document.getElementById("settings-password").value;
    const confirmPass = document.getElementById("settings-confirm-password").value;

    if (pass && pass !== confirmPass) {
        alert("As senhas não coincidem.");
        return;
    }

    const payload = { name: nick, email: email };
    if (pass) payload.password = pass;

    await ApiInterface.updateProfile(payload);

    const profileSummary = document.querySelector(".user-profile-summary");
    if (profileSummary) {
        profileSummary.innerHTML = `
            <img class="user-avatar ${AppState.currentUser.activeNeonFrame ? 'neon-profile-avatar' : ''}" src="${AppState.currentUser.avatar}" alt="${AppState.currentUser.name}">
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

    document.getElementById("settings-password").value = "";
    document.getElementById("settings-confirm-password").value = "";

    if (typeof showToast === "function") showToast("Perfil atualizado!");
}

function handle2FAToggle(event) {
    const toggle = event.target;
    if (toggle.checked) {
        openOTPModal();
    } else {
        AppState.currentUser.twoFactorEnabled = false;
        if (typeof showToast === "function") showToast("Autenticação 2FA desativada.");
    }
}

function openOTPModal() {
    const qrImg = document.getElementById("otp-qrcode-img");
    if (qrImg) {
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=otpauth://totp/ClipaAi:${AppState.currentUser.email}?secret=CLIPA_AI_SECRET_2FA_KEY_2026&issuer=ClipaAi`;
    }
    const modal = document.getElementById("otp-modal");
    if (modal) modal.classList.add("active");
    setTimeout(() => {
        document.getElementById("otp-digit-1")?.focus();
    }, 300);
}

function closeOTPModal() {
    const modal = document.getElementById("otp-modal");
    if (modal) modal.classList.remove("active");
    const toggle = document.getElementById("settings-2fa-toggle");
    if (toggle) toggle.checked = AppState.currentUser.twoFactorEnabled;
}

function moveToNextOTPField(el, index) {
    el.value = el.value.replace(/[^0-9]/g, '');
    if (el.value.length === 1 && index < 6) {
        document.getElementById(`otp-digit-${index + 1}`).focus();
    }
}

function handleOTPBackspace(event, index) {
    if (event.key === "Backspace" && event.target.value.length === 0 && index > 1) {
        const prevField = document.getElementById(`otp-digit-${index - 1}`);
        if (prevField) {
            prevField.focus();
            prevField.value = "";
        }
    }
}

function handleOTPVerify(event) {
    event.preventDefault();
    let code = "";
    for (let i = 1; i <= 6; i++) {
        code += document.getElementById(`otp-digit-${i}`).value;
    }
    if (code.length < 6) {
        alert("Digite todos os dígitos.");
        return;
    }
    AppState.currentUser.twoFactorEnabled = true;
    const toggle = document.getElementById("settings-2fa-toggle");
    if (toggle) toggle.checked = true;
    closeOTPModal();
    if (typeof showToast === "function") showToast("2FA ativado!");
}

/* ==========================================================================
   FASE 4: SISTEMA DE RECOMPENSAS (REWARDS)
   ========================================================================== */

function addRewardsPoints(pointsToAdd) {
    if (AppState.userType === 'guest') return;
    
    AppState.currentUser.points += pointsToAdd;
    
    // Atualiza o nível do usuário baseado nos pontos
    if (AppState.currentUser.points >= 5000) {
        AppState.currentUser.level = "Platina 💎";
    } else if (AppState.currentUser.points >= 2500) {
        AppState.currentUser.level = "Ouro 🥇";
    } else if (AppState.currentUser.points >= 1000) {
        AppState.currentUser.level = "Prata 🥈";
    } else {
        AppState.currentUser.level = "Bronze 🥉";
    }
    
    updateRewardsDisplay();
}

function updateRewardsDisplay() {
    const pointsSpan = document.getElementById("rewards-user-points");
    const levelSpan = document.getElementById("rewards-user-level");
    
    if (pointsSpan) pointsSpan.innerText = `${AppState.currentUser.points} pts`;
    if (levelSpan) levelSpan.innerText = AppState.currentUser.level;
}

// Resgatar itens do Clube
function redeemReward(rewardId, pointsCost) {
    if (AppState.userType === 'guest') {
        requireLogin("resgatar prêmios");
        return;
    }

    if (AppState.currentUser.points < pointsCost) {
        alert(`Pontos insuficientes! Você precisa de ${pointsCost} pts (Você tem ${AppState.currentUser.points} pts).`);
        return;
    }

    // Deduz pontos
    AppState.currentUser.points -= pointsCost;
    updateRewardsDisplay();

    // Aplica efeito na SPA se for a Moldura Neon
    if (rewardId === "neon_frame") {
        AppState.currentUser.activeNeonFrame = true;
        
        // Aplica classe neon no avatar do menu lateral inferior e das configurações
        const sidebarAvatar = document.querySelector(".sidebar-footer .user-avatar");
        const settingsAvatar = document.getElementById("profile-settings-avatar");
        
        if (sidebarAvatar) sidebarAvatar.classList.add("neon-profile-avatar");
        if (settingsAvatar) settingsAvatar.classList.add("neon-profile-avatar");
        
        alert("Sucesso! Moldura Neon de perfil ativada na sua conta! Veja o destaque em volta do seu avatar.");
    } else {
        // Gera um código mockado de resgate para itens físicos/Steam
        const voucherCode = "CLIPA-" + Math.random().toString(36).substring(2, 8).toUpperCase() + "-" + pointsCost;
        
        let confirmText = `Resgate Efetuado com Sucesso! 🎉\n\n`;
        if (rewardId === 'shirt') {
            confirmText += `Produto: Camisa Oficial Clipa Ai\nEntregue em: ${AppState.currentUser.address}, ${AppState.currentUser.city} - ${AppState.currentUser.uf}\nCódigo do Rastreio: ${voucherCode}`;
        } else if (rewardId === 'steam') {
            confirmText += `Produto: Chave de Jogo/Item Steam\nCódigo do Card: ${voucherCode}\n(Insira na aba 'Ativar Produto' da Steam).`;
        } else {
            confirmText += `Produto: Vale-Presente R$ 50\nCódigo de Resgate: ${voucherCode}`;
        }
        
        alert(confirmText);
    }
}

/* ==========================================================================
   FASE 4: COMUTAÇÃO DE ALERTAS MOCK DO LIVEPIX
   ========================================================================== */

// Salva a chave LivePix do criador a partir do Dashboard
function saveLivePixKey() {
    const keyInput = document.getElementById("creator-livepix-key");
    if (!keyInput) return;

    const newKey = keyInput.value.trim();
    if (!newKey) {
        alert("Por favor, preencha uma chave LivePix válida.");
        return;
    }

    // Associa a chave
    AppState.currentUser.livePixKey = newKey;
    
    // Atualiza na listagem de streamers
    const streamerData = AppState.streamers.find(s => s.handle === AppState.currentUser.handle);
    if (streamerData) {
        streamerData.livePixKey = newKey;
    }

    if (typeof showToast === "function") {
        showToast("LivePix configurado com sucesso! Widget integrado.");
    }
}

// Dispara um alerta visual de doação recebida no estilo LivePix
function triggerLivePixAlert(senderName, value, message, method) {
    const alertId = "lp-" + Math.floor(Math.random()*10000);
    const date = new Date().toLocaleString("pt-BR", { hour12: false }).substring(0, 16);

    const newAlert = {
        id: alertId,
        streamer: AppState.currentUser.name,
        sender: senderName,
        value: value,
        message: message,
        method: method,
        date: date
    };

    AppState.livePixAlerts.unshift(newAlert);
    renderLivePixAlerts();

    // Toca alerta sonoro simulado (Visual popup que some)
    showLivePixVisualAlert(newAlert);
}

// Renderiza a listagem de alertas na aba "Alertas LivePix"
function renderLivePixAlerts() {
    const feedContainer = document.getElementById("livepix-alerts-feed");
    if (!feedContainer) return;

    feedContainer.innerHTML = "";

    // Filtra os alertas que pertencem ao streamer atual conectado
    const myAlerts = AppState.livePixAlerts.filter(a => a.streamer === AppState.currentUser.name);

    if (myAlerts.length === 0) {
        feedContainer.innerHTML = `
            <div style="padding: 32px; text-align: center; color: var(--text-muted);">
                Nenhum alerta recebido ainda nesta conta. Faça doações para testar!
            </div>
        `;
        return;
    }

    myAlerts.forEach(alert => {
        const card = document.createElement("div");
        card.style.background = "var(--bg-dark-tertiary)";
        card.style.border = alert.method.includes("Garantia") ? "1px dashed var(--glass-border-yellow)" : "1px solid var(--glass-border-blue)";
        card.style.borderRadius = "var(--border-radius-md)";
        card.style.padding = "16px";
        card.style.display = "flex";
        card.style.flexDirection = "column";
        card.style.gap = "8px";

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: var(--text-muted);">${alert.date}</span>
                <span style="font-size: 11px; font-weight: 700; color: ${alert.method.includes("Garantia") ? 'var(--primary-yellow)' : 'var(--primary-blue)'};">
                    ${alert.method}
                </span>
            </div>
            <div style="font-size: 15px; color: #FFF;">
                <strong>${alert.sender}</strong> apoiou com <strong style="color: var(--primary-yellow);">R$ ${alert.value.toFixed(2)}</strong>
            </div>
            <div style="background: rgba(255,255,255,0.03); padding: 10px; border-radius: 6px; font-style: italic; font-size: 13px; color: var(--text-secondary);">
                "${alert.message || 'Sem mensagem.'}"
            </div>
        `;
        feedContainer.appendChild(card);
    });
}

// Cria o PopUp visual flutuante simulando alerta no meio da live (Widget de OBS)
function showLivePixVisualAlert(alertData) {
    const alertBox = document.createElement("div");
    alertBox.style.position = "fixed";
    alertBox.style.top = "100px";
    alertBox.style.left = "50%";
    alertBox.style.transform = "translateX(-50%) translateY(-20px)";
    alertBox.style.background = "linear-gradient(135deg, #1A1C23 0%, #0D0F13 100%)";
    alertBox.style.border = "3px solid var(--primary-yellow)";
    alertBox.style.boxShadow = "0 0 30px var(--primary-yellow-glow)";
    alertBox.style.padding = "24px";
    alertBox.style.borderRadius = "var(--border-radius-lg)";
    alertBox.style.zIndex = "99999";
    alertBox.style.textAlign = "center";
    alertBox.style.minWidth = "320px";
    alertBox.style.maxWidth = "450px";
    alertBox.style.opacity = "0";
    alertBox.style.transition = "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)";

    alertBox.innerHTML = `
        <div style="font-size: 40px; margin-bottom: 8px; animation: bounce 0.6s infinite alternate;">🔔</div>
        <h3 style="color: var(--primary-blue); font-size: 18px; text-transform: uppercase; font-weight: 800; letter-spacing: 1px;">NOVO APOIO LIVEPIX</h3>
        <div style="font-size: 20px; color: #FFF; font-weight: 700; margin: 12px 0;">
            ${alertData.sender} <span style="font-size: 14px; font-weight: normal; color: var(--text-secondary);">doou</span> R$ ${alertData.value.toFixed(2)}
        </div>
        <div style="color: var(--primary-yellow); font-size: 15px; font-style: italic; background-color: rgba(255,215,0,0.05); padding: 12px; border-radius: 8px; border: 1px solid rgba(255,215,0,0.1);">
            "${alertData.message || 'Joga muito!'}"
        </div>
        <span style="font-size: 10px; color: var(--text-muted); display: block; margin-top: 8px;">via Clipa Ai</span>
    `;

    document.body.appendChild(alertBox);

    // Efeito sonoro simulado simples usando Web Audio API (Sino de Live!)
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        const playTone = (freq, type, start, duration) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(start);
            osc.stop(start + duration);
        };
        
        playTone(523.25, "sine", audioCtx.currentTime, 0.4); // Dó
        playTone(659.25, "sine", audioCtx.currentTime + 0.15, 0.4); // Mi
        playTone(783.99, "sine", audioCtx.currentTime + 0.3, 0.6); // Sol
    } catch(e) {
        console.warn("AudioContext bloqueado pelo navegador", e);
    }

    // Anima a entrada do popup
    setTimeout(() => {
        alertBox.style.opacity = "1";
        alertBox.style.transform = "translateX(-50%) translateY(0)";
    }, 100);

    // Remove após 6 segundos
    setTimeout(() => {
        alertBox.style.opacity = "0";
        alertBox.style.transform = "translateX(-50%) translateY(-20px)";
        setTimeout(() => alertBox.remove(), 500);
    }, 6000);
}

/* ==========================================================================
   FASE 4: AREA DE COMENTARIOS DOS VÍDEOS
   ========================================================================== */

function openCommentsDrawer(clipId) {
    AppState.activeCommentClipId = clipId;
    
    const drawer = document.getElementById("comments-drawer");
    if (drawer) drawer.classList.add("active");

    renderComments(clipId);
}

function closeCommentsDrawer() {
    const drawer = document.getElementById("comments-drawer");
    if (drawer) drawer.classList.remove("active");
    AppState.activeCommentClipId = null;
}

// Renderiza a gaveta de comentários em tempo real
function renderComments(clipId) {
    const commentsContainer = document.getElementById("comments-list");
    if (!commentsContainer) return;

    commentsContainer.innerHTML = "";

    const list = AppState.comments[clipId] || [];

    if (list.length === 0) {
        commentsContainer.innerHTML = `
            <div style="padding: 40px 10px; text-align: center; color: var(--text-muted); font-size: 13px;">
                Nenhum comentário por enquanto. Seja o primeiro a comentar!
            </div>
        `;
        return;
    }

    list.forEach(c => {
        const item = document.createElement("div");
        item.className = "comment-card";
        item.innerHTML = `
            <img class="comment-avatar" src="${c.avatar}" alt="${c.author}">
            <div class="comment-body">
                <span class="comment-author">${c.author}</span>
                <span class="comment-text">${c.text}</span>
                <span class="comment-date">${c.date}</span>
            </div>
        `;
        commentsContainer.appendChild(item);
    });
}

// Envio de novo comentário
function handleCommentSubmit(event) {
    event.preventDefault();
    const clipId = AppState.activeCommentClipId;
    if (!clipId) return;

    // BARREIRA DE VISITANTE
    if (AppState.userType === 'guest') {
        requireLogin("comentar nos clipes");
        closeCommentsDrawer();
        return;
    }

    const inputField = document.getElementById("new-comment-text");
    const text = inputField.value.trim();
    if (!text) return;

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

    const newComment = {
        id: (AppState.comments[clipId]?.length || 0) + 1,
        author: AppState.currentUser.name,
        avatar: AppState.currentUser.avatar,
        text: text,
        date: dateStr
    };

    if (!AppState.comments[clipId]) {
        AppState.comments[clipId] = [];
    }
    
    AppState.comments[clipId].push(newComment);
    
    // Atualiza contadores de comentário na sidebar do clipe no feed
    const commentCountText = document.querySelector(`#clip-card-${clipId} .comment-btn-count`);
    if (commentCountText) {
        commentCountText.innerText = AppState.comments[clipId].length;
    }

    // Limpa campo e renderiza novamente
    inputField.value = "";
    renderComments(clipId);
    
    if (typeof showToast === "function") showToast("Comentário publicado!");
}

/* ==========================================================================
   FASE 4: TIMELINE DE IMPACTO SOCIAL
   ========================================================================== */

function renderImpactTimeline() {
    const timelineContainer = document.getElementById("impact-timeline-list");
    if (!timelineContainer) return;

    timelineContainer.innerHTML = "";

    AppState.socialTimeline.forEach(item => {
        const row = document.createElement("div");
        row.className = "timeline-item";
        row.innerHTML = `
            <div class="timeline-card">
                <span class="timeline-date">${item.date} • para causa ${item.target}</span>
                <h4 class="timeline-title">${item.title}</h4>
                <p class="timeline-desc">${item.desc}</p>
                <div style="margin-top: 10px; font-weight: 700; color: var(--primary-blue); font-size: 13px;">
                    Valor do repasse: R$ ${item.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
            </div>
        `;
        timelineContainer.appendChild(row);
    });
}
