/**
 * ==========================================================================
 * CLIPA AI - MODULO DA CALCULADORA DE APOIO E DOACOES
 * ==========================================================================
 * Este script controla a aba de busca e seleção de streamers, a inserção 
 * de valores de apoio com divisão dinâmica (90% Streamer, 5% Site, 5% Fundo Social) 
 * e o fluxo de fechamento e registro financeiro no banco de dados simulado.
 * 
 * A seleção de destino regional (Brasil/África) foi removida a pedido do admin,
 * acumulando o repasse de forma consolidada no Fundo Social unificado.
 */

// Variáveis locais de controle do fluxo de cálculo
let selectedStreamer = null;
let currentAmount = 50.00; // Valor padrão de apoio

// Inicialização da aba de apoios
function initDonation() {
    renderStreamers();
    setupDonationCalculator();

    // Seleciona o primeiro streamer da lista por padrão para preencher a tela
    if (AppState.streamers.length > 0) {
        selectStreamer(AppState.streamers[0].id);
    }

    // Vincula a barra de busca dinâmica de streamers
    const searchInput = document.getElementById("streamer-search");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderStreamers(e.target.value);
        });
    }
}

// RENDERIZA A LISTA DE STREAMERS NA GRADE ESQUERDA
function renderStreamers(filter = "") {
    const streamersGrid = document.getElementById("streamers-list");
    if (!streamersGrid) return;

    streamersGrid.innerHTML = "";

    // Filtra pelo nome ou handle digitado
    const filtered = AppState.streamers.filter(s => 
        s.name.toLowerCase().includes(filter.toLowerCase()) || 
        s.handle.toLowerCase().includes(filter.toLowerCase())
    );

    // Tratamento para resultado vazio
    if (filtered.length === 0) {
        streamersGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">
                Nenhum streamer encontrado com "${filter}"
            </div>
        `;
        return;
    }

    // Cria os cards interativos dos streamers na grade
    filtered.forEach(streamer => {
        const card = document.createElement("div");
        
        // Aplica classe de contorno ativo se o streamer estiver selecionado
        const isSelected = selectedStreamer && selectedStreamer.id === streamer.id;
        card.className = `streamer-card ${isSelected ? 'glow-blue' : ''}`;
        if (isSelected) card.style.borderColor = "var(--primary-blue)";
        card.style.cursor = "pointer";
        card.onclick = () => selectStreamer(streamer.id);

        card.innerHTML = `
            <div class="streamer-avatar-wrapper">
                <img class="streamer-card-avatar" src="${streamer.avatar}" alt="${streamer.name}">
                <div class="streamer-status-badge ${streamer.online ? 'online' : 'offline'}"></div>
            </div>
            <h3 class="streamer-card-name">${streamer.name}</h3>
            <span class="streamer-card-game">${streamer.game}</span>
            <span class="streamer-card-followers">${streamer.followers} seguidores</span>
            <button class="btn btn-secondary" style="width: 100%; padding: 8px 16px; margin-top: auto; font-size: 13px;">
                ${isSelected ? 'Selecionado' : 'Selecionar'}
            </button>
        `;

        streamersGrid.appendChild(card);
    });
}

// SELECIONA UM STREAMER E ATUALIZA A FICHA DO CALCULADOR
function selectStreamer(streamerId) {
    const streamer = AppState.streamers.find(s => s.id === streamerId);
    if (!streamer) return;

    selectedStreamer = streamer;
    AppState.selectedStreamerForDonation = streamer;

    // Atualiza a listagem visual para mover o destaque de seleção
    renderStreamers(document.getElementById("streamer-search")?.value || "");

    // Preenche as informações na calculadora à direita
    const calcAvatar = document.getElementById("calc-streamer-avatar");
    const calcName = document.getElementById("calc-streamer-name");
    const calcHandle = document.getElementById("calc-streamer-handle");

    if (calcAvatar) calcAvatar.src = streamer.avatar;
    if (calcName) calcName.innerText = streamer.name;
    if (calcHandle) calcHandle.innerText = streamer.handle;

    // Recalcula a divisão
    calculateBreakdown();
}

// INICIALIZA O FORMULÁRIO E CLIQUES DA CALCULADORA
function setupDonationCalculator() {
    const amountInput = document.getElementById("donation-amount");
    if (!amountInput) return;

    // Escuta digitação no input do valor
    amountInput.addEventListener("input", (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val) || val < 0) val = 0;
        currentAmount = val;
        calculateBreakdown();
    });

    // Vincula cliques nos botões rápidos de valor (Presets)
    const presetBtns = document.querySelectorAll(".preset-btn");
    presetBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            presetBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const val = parseFloat(btn.getAttribute("data-amount"));
            amountInput.value = val.toFixed(2);
            currentAmount = val;
            calculateBreakdown();
        });
    });

    // Vincula clique de submissão do apoio
    const submitBtn = document.getElementById("btn-donate-submit");
    if (submitBtn) {
        // Remove event listener antigo substituindo elemento
        const newBtn = submitBtn.cloneNode(true);
        submitBtn.parentNode.replaceChild(newBtn, submitBtn);
        
        newBtn.addEventListener("click", () => {
            processDonation();
        });
    }
}

// EFETUA O CÁLCULO DINÂMICO E ATUALIZA TEXTOS NA TELA
function calculateBreakdown() {
    // 90% para o streamer
    const streamerShare = currentAmount * 0.90;
    // 5% de taxa operacional do site
    const siteShare = currentAmount * 0.05;
    // 5% destinados ao Fundo Social unificado
    const charityShare = currentAmount * 0.05;

    // Atualiza elementos de texto correspondentes na calculadora
    const valStreamer = document.getElementById("calc-val-streamer");
    const valSite = document.getElementById("calc-val-site");
    const valCharity = document.getElementById("calc-val-charity");
    const valTotal = document.getElementById("calc-val-total");

    if (valStreamer) valStreamer.innerText = `R$ ${streamerShare.toFixed(2)}`;
    if (valSite) valSite.innerText = `R$ ${siteShare.toFixed(2)}`;
    if (valCharity) valCharity.innerText = `R$ ${charityShare.toFixed(2)}`;
    if (valTotal) valTotal.innerText = `R$ ${currentAmount.toFixed(2)}`;
}

// PROCESSA O DEBÍTO FINANCEIRO E ATUALIZA AS CAUSAS E EXTRATOS (PREPARADO PARA BACK-END)
async function processDonation() {
    if (!selectedStreamer) {
        alert("Por favor, selecione um streamer primeiro.");
        return;
    }
    if (currentAmount <= 0) {
        alert("Por favor, insira um valor válido de apoio.");
        return;
    }

    // Impede transações de visitantes
    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("apoiar streamers");
        return;
    }

    // Validação de saldo da carteira
    if (AppState.currentUser.balance < currentAmount) {
        const deposit = confirm(`Saldo insuficiente na carteira (Saldo atual: R$ ${AppState.currentUser.balance.toFixed(2)}).\n\nDeseja realizar um depósito Pix agora?`);
        if (deposit && typeof openDepositModal === "function") {
            openDepositModal();
        }
        return;
    }

    // Deduz o saldo do usuário logado
    AppState.currentUser.balance -= currentAmount;

    // Divisão matemática dos valores
    const streamerShare = currentAmount * 0.90;
    const siteShare = currentAmount * 0.05;
    const charityShare = currentAmount * 0.05;

    // Soma os 5% ao acumulado do Fundo Social Clipa Ai
    AppState.charity.totalRaised += charityShare;
    
    // Distribui de forma informativa e equilibrada nas metas internas das causas do site
    AppState.charity.africa.raised += charityShare / 2;
    AppState.charity.brazil.raised += charityShare / 2;

    // Gera o código do comprovante Blockchain e a data da transação
    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');
    const hashHex = "0x" + Math.floor(Math.random()*100000000).toString(16) + "...a8b";

    // Registra a transação através da ApiInterface assíncrona
    if (typeof ApiInterface !== "undefined") {
        await ApiInterface.postTransaction({
            id: "tx-" + Math.floor(Math.random()*10000),
            date: dateStr,
            type: "Apoio Enviado",
            description: `Apoio ao streamer ${selectedStreamer.name}`,
            value: currentAmount,
            status: "confirmado",
            streamer: selectedStreamer.name,
            charityValue: charityShare,
            blockchain: hashHex
        });
    }

    // Atualiza as interfaces visuais de saldos, painéis e extratos
    if (typeof updateWalletDisplay === "function") updateWalletDisplay();
    if (typeof updateDashboardStats === "function") updateDashboardStats();
    if (typeof renderExtratos === "function") renderExtratos();

    // Abre o modal de sucesso detalhando os valores
    openSuccessModal(streamerShare, siteShare, charityShare);
}

// ABRE O MODAL COM RECIBO DETALHADO DO APOIO CONCLUÍDO
function openSuccessModal(streamerShare, siteShare, charityShare) {
    const modal = document.getElementById("success-modal");
    if (!modal) return;

    // Preenche spans do recibo
    document.getElementById("modal-streamer-name").innerText = selectedStreamer.name;
    document.getElementById("modal-val-streamer").innerText = `R$ ${streamerShare.toFixed(2)}`;
    document.getElementById("modal-val-site").innerText = `R$ ${siteShare.toFixed(2)}`;
    document.getElementById("modal-val-charity").innerText = `R$ ${charityShare.toFixed(2)}`;
    document.getElementById("modal-charity-destiny").innerText = "Fundo Social Clipa Ai"; // Destinatário unificado
    document.getElementById("modal-val-total").innerText = `R$ ${currentAmount.toFixed(2)}`;

    modal.classList.add("active");
}

// FECHA O MODAL DE RECIBO E RETORNA AO FEED
function closeSuccessModal() {
    const modal = document.getElementById("success-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}
