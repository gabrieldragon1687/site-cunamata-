/**
 * ==========================================================================
 * CLIPA AI - MODULO DA CALCULADORA DE APOIO E DOACOES (VERSÃO FASE 4)
 * ==========================================================================
 * Controla os fluxos de checkout e cálculo de apoio integrado à API LivePix.
 * 
 * Se o streamer não tiver LivePix configurado, ativa o *Sistema de Garantia*
 * da Clipa Ai (repasse extra). O apoiador pode preencher nome e mensagem 
 * personalizada, o que dispara pontos de recompensa multiplicados (peso x2).
 */

let selectedStreamer = null;
let currentAmount = 50.00;

function initDonation() {
    renderStreamers();
    setupDonationCalculator();

    if (AppState.streamers.length > 0) {
        selectStreamer(AppState.streamers[0].id);
    }

    const searchInput = document.getElementById("streamer-search");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderStreamers(e.target.value);
        });
    }
}

// RENDERIZA LISTAGEM DE STREAMERS
function renderStreamers(filter = "") {
    const streamersGrid = document.getElementById("streamers-list");
    if (!streamersGrid) return;

    streamersGrid.innerHTML = "";

    const filtered = AppState.streamers.filter(s => 
        s.name.toLowerCase().includes(filter.toLowerCase()) || 
        s.handle.toLowerCase().includes(filter.toLowerCase())
    );

    if (filtered.length === 0) {
        streamersGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">
                Nenhum streamer encontrado com "${filter}"
            </div>
        `;
        return;
    }

    filtered.forEach(streamer => {
        const card = document.createElement("div");
        const isSelected = selectedStreamer && selectedStreamer.id === streamer.id;
        card.className = `streamer-card ${isSelected ? 'glow-blue' : ''}`;
        if (isSelected) card.style.borderColor = "var(--primary-blue)";
        card.style.cursor = "pointer";
        card.onclick = () => selectStreamer(streamer.id);

        // Ícone indicador se o LivePix está ativo na ficha do streamer
        const livepixIndicator = streamer.livePixKey 
            ? `<span style="font-size: 10px; color: var(--primary-blue); font-weight: bold;">⚡ LivePix Ativo</span>` 
            : `<span style="font-size: 10px; color: var(--primary-yellow); font-weight: bold;">⚠️ Garantia Clipa Ai</span>`;

        card.innerHTML = `
            <div class="streamer-avatar-wrapper">
                <img class="streamer-card-avatar" src="${streamer.avatar}" alt="${streamer.name}">
                <div class="streamer-status-badge ${streamer.online ? 'online' : 'offline'}"></div>
            </div>
            <h3 class="streamer-card-name">${streamer.name}</h3>
            <span class="streamer-card-game">${streamer.game}</span>
            <div style="margin-top: 4px; margin-bottom: 8px;">${livepixIndicator}</div>
            <button class="btn btn-secondary" style="width: 100%; padding: 8px 16px; font-size: 13px;">
                ${isSelected ? 'Selecionado' : 'Selecionar'}
            </button>
        `;

        streamersGrid.appendChild(card);
    });
}

// SELECIONA STREAMER E CONFIGURA LABELS DE CONEXÃO LIVEPIX
function selectStreamer(streamerId) {
    const streamer = AppState.streamers.find(s => s.id === streamerId);
    if (!streamer) return;

    selectedStreamer = streamer;
    AppState.selectedStreamerForDonation = streamer;

    renderStreamers(document.getElementById("streamer-search")?.value || "");

    const calcAvatar = document.getElementById("calc-streamer-avatar");
    const calcName = document.getElementById("calc-streamer-name");
    const calcHandle = document.getElementById("calc-streamer-handle");
    const lpStatus = document.getElementById("calc-livepix-status");

    if (calcAvatar) calcAvatar.src = streamer.avatar;
    if (calcName) calcName.innerText = streamer.name;
    if (calcHandle) calcHandle.innerText = streamer.handle;

    // Atualiza o aviso de vinculação LivePix ou Fallback
    if (lpStatus) {
        if (streamer.livePixKey) {
            lpStatus.innerHTML = `⚡ <strong>LivePix Integrado:</strong> A doação irá diretamente para a chave do streamer: <code>${streamer.livePixKey}</code>`;
            lpStatus.style.borderColor = "var(--primary-blue)";
            lpStatus.style.color = "var(--primary-blue)";
            lpStatus.style.background = "rgba(0, 229, 255, 0.05)";
        } else {
            lpStatus.innerHTML = `⚠️ <strong>LivePix Inativo:</strong> Chave não vinculada pelo criador. O repasse será garantido pela carteira escrow Clipa Ai.`;
            lpStatus.style.borderColor = "var(--primary-yellow)";
            lpStatus.style.color = "var(--primary-yellow)";
            lpStatus.style.background = "rgba(255, 215, 0, 0.05)";
        }
    }

    // Reseta/preenche o apelido no checkout baseado no usuário atual conectado
    const nickInput = document.getElementById("donation-nickname");
    if (nickInput) {
        nickInput.value = AppState.currentUser.name || "";
    }

    calculateBreakdown();
}

function setupDonationCalculator() {
    const amountInput = document.getElementById("donation-amount");
    if (!amountInput) return;

    amountInput.addEventListener("input", (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val) || val < 0) val = 0;
        currentAmount = val;
        calculateBreakdown();
    });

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

    const submitBtn = document.getElementById("btn-donate-submit");
    if (submitBtn) {
        const newBtn = submitBtn.cloneNode(true);
        submitBtn.parentNode.replaceChild(newBtn, submitBtn);
        newBtn.addEventListener("click", () => {
            processDonation();
        });
    }
}

function calculateBreakdown() {
    const streamerShare = currentAmount * 0.90;
    const siteShare = currentAmount * 0.05;
    const charityShare = currentAmount * 0.05;

    const valStreamer = document.getElementById("calc-val-streamer");
    const valSite = document.getElementById("calc-val-site");
    const valCharity = document.getElementById("calc-val-charity");
    const valTotal = document.getElementById("calc-val-total");

    if (valStreamer) valStreamer.innerText = `R$ ${streamerShare.toFixed(2)}`;
    if (valSite) valSite.innerText = `R$ ${siteShare.toFixed(2)}`;
    if (valCharity) valCharity.innerText = `R$ ${charityShare.toFixed(2)}`;
    if (valTotal) valTotal.innerText = `R$ ${currentAmount.toFixed(2)}`;
}

// EFETUA O PAGAMENTO E ENVIOS COM ALERTA LIVEPIX
async function processDonation() {
    if (!selectedStreamer) {
        alert("Selecione um streamer.");
        return;
    }
    if (currentAmount <= 0) {
        alert("Insira um valor válido de apoio.");
        return;
    }

    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("apoiar streamers");
        return;
    }

    if (AppState.currentUser.balance < currentAmount) {
        const deposit = confirm(`Saldo insuficiente (Saldo atual: R$ ${AppState.currentUser.balance.toFixed(2)}). Deseja fazer um depósito Pix?`);
        if (deposit && typeof openDepositModal === "function") openDepositModal();
        return;
    }

    // Captura os dados do formulário de checkout LivePix (Fase 4)
    const nickname = document.getElementById("donation-nickname").value.trim() || AppState.currentUser.name;
    const message = document.getElementById("donation-message").value.trim() || "Apoio enviado via Clipa Ai!";
    const methodUsed = selectedStreamer.livePixKey ? "LivePix API" : "Garantia Clipa Ai";

    // Deduz do saldo
    AppState.currentUser.balance -= currentAmount;

    // Calcula os pontos (2 pontos de fidelidade para cada R$ 1,00 apoiado)
    const pointsEarned = Math.floor(currentAmount * 2);
    addRewardsPoints(pointsEarned);

    const streamerShare = currentAmount * 0.90;
    const siteShare = currentAmount * 0.05;
    const charityShare = currentAmount * 0.05;

    AppState.charity.totalRaised += charityShare;
    AppState.charity.africa.raised += charityShare / 2;
    AppState.charity.brazil.raised += charityShare / 2;

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');
    const hashHex = "0x" + Math.floor(Math.random()*100000000).toString(16) + "...a8b";

    // Salva transação financeira no histórico geral
    if (typeof ApiInterface !== "undefined") {
        await ApiInterface.postTransaction({
            id: "tx-" + Math.floor(Math.random()*10000),
            date: dateStr,
            type: "Apoio Enviado",
            description: `Apoio (${methodUsed}) para ${selectedStreamer.name}`,
            value: currentAmount,
            status: "confirmado",
            streamer: selectedStreamer.name,
            charityValue: charityShare,
            blockchain: hashHex
        });
    }

    // Registra o Alerta de Mensagem na Live (LivePix Feed)
    triggerLivePixAlert(nickname, currentAmount, message, methodUsed);

    if (typeof updateWalletDisplay === "function") updateWalletDisplay();
    if (typeof updateDashboardStats === "function") updateDashboardStats();
    if (typeof renderExtratos === "function") renderExtratos();

    // Limpa campos
    document.getElementById("donation-message").value = "";

    openSuccessModal(streamerShare, siteShare, charityShare, pointsEarned, voucherDetails(nickname, message, methodUsed));
}

// Retorna detalhes de metadados para auditoria LivePix
function voucherDetails(name, msg, method) {
    return `Nome do Apoiador: ${name}\nMensagem: ${msg}\nOrigem: Clipa Ai\nMétodo: ${method}`;
}

// ABRE MODAL DE SUCESSO EXPINDO OS PONTOS E LIVEPIX
function openSuccessModal(streamerShare, siteShare, charityShare, pointsEarned, metadataText) {
    const modal = document.getElementById("success-modal");
    if (!modal) return;

    document.getElementById("modal-streamer-name").innerText = selectedStreamer.name;
    document.getElementById("modal-val-streamer").innerText = `R$ ${streamerShare.toFixed(2)}`;
    document.getElementById("modal-val-site").innerText = `R$ ${siteShare.toFixed(2)}`;
    document.getElementById("modal-val-charity").innerText = `R$ ${charityShare.toFixed(2)}`;
    document.getElementById("modal-charity-destiny").innerText = "Fundo Social Clipa Ai";
    document.getElementById("modal-val-total").innerText = `R$ ${currentAmount.toFixed(2)}`;

    // Exibe notificação de pontos ganhos na própria janela de forma simples
    const content = modal.querySelector(".modal-content");
    let pointsNotice = document.getElementById("modal-points-notice");
    if (!pointsNotice) {
        pointsNotice = document.createElement("div");
        pointsNotice.id = "modal-points-notice";
        pointsNotice.style.margin = "16px 0";
        pointsNotice.style.padding = "10px";
        pointsNotice.style.background = "rgba(255, 215, 0, 0.08)";
        pointsNotice.style.border = "1px dashed var(--glass-border-yellow)";
        pointsNotice.style.borderRadius = "8px";
        pointsNotice.style.fontSize = "13px";
        pointsNotice.style.color = "var(--primary-yellow)";
        pointsNotice.style.textAlign = "center";
        content.insertBefore(pointsNotice, content.querySelector(".btn"));
    }
    
    pointsNotice.innerHTML = `⭐ <strong>Parabéns!</strong> Você acumulou <strong>+${pointsEarned} pontos</strong> de fidelidade por apoiar este criador.`;

    // Exibe metadados LivePix
    let metaNotice = document.getElementById("modal-livepix-metadata");
    if (!metaNotice) {
        metaNotice = document.createElement("div");
        metaNotice.id = "modal-livepix-metadata";
        metaNotice.style.margin = "12px 0";
        metaNotice.style.padding = "10px";
        metaNotice.style.background = "var(--bg-dark-tertiary)";
        metaNotice.style.borderRadius = "8px";
        metaNotice.style.fontSize = "11px";
        metaNotice.style.color = "var(--text-secondary)";
        metaNotice.style.textAlign = "left";
        metaNotice.style.fontFamily = "monospace";
        metaNotice.style.whiteSpace = "pre-line";
        metaNotice.style.lineHeight = "1.4";
        content.insertBefore(metaNotice, pointsNotice);
    }
    metaNotice.innerText = `[LivePix API Metadata]\n${metadataText}`;

    modal.classList.add("active");
}

function closeSuccessModal() {
    const modal = document.getElementById("success-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}
