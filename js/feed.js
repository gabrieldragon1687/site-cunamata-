/**
 * ==========================================================================
 * CLIPA AI - MODULO DO FEED DE VÍDEOS (CLIPES CURTOS)
 * ==========================================================================
 * Este script controla o carregamento de clipes no feed vertical, interações 
 * de play/pause do player de vídeo, likes (curtidas), tips rápidos (mimos) e 
 * as barreiras de login de visitantes para curtidas e doações rápidas.
 * 
 * Preparado estruturalmente para carregar dados de vídeos de APIs assíncronas.
 */

// Inicializador executado automaticamente ao carregar a SPA
function initFeed() {
    renderFeed();
}

// RENDERIZADOR DINÂMICO DO FEED DE CLIPES
function renderFeed() {
    const clipsContainer = document.getElementById("clips-list");
    if (!clipsContainer) return;

    // Limpa o contêiner antes de carregar
    clipsContainer.innerHTML = "";

    // Percorre cada clipe do AppState e monta sua estrutura HTML
    AppState.clips.forEach(clip => {
        const card = document.createElement("div");
        card.className = "clip-card";
        card.id = `clip-card-${clip.id}`;

        card.innerHTML = `
            <!-- Player de Vídeo -->
            <div class="clip-video-wrapper">
                <video loop playsinline preload="auto">
                    <source src="${clip.videoUrl}" type="video/mp4">
                    Seu navegador não suporta a tag de vídeo.
                </video>
            </div>
            
            <!-- Overlay visual para sinalizar pause/play -->
            <div class="video-play-overlay">
                <div class="video-play-icon">
                    <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
            </div>

            <!-- Barra lateral de ações flutuantes (Likes, Mimos, Apoio) -->
            <div class="clip-actions-sidebar">
                <!-- Ação de Curtir (Like) -->
                <div class="clip-action-btn action-like ${clip.hasLiked ? 'active' : ''}" onclick="toggleLike(event, ${clip.id})">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    </div>
                    <span class="clip-action-count" id="like-count-${clip.id}">${clip.likes}</span>
                </div>

                <!-- Envio de Tip rápido (Mimos) -->
                <div class="clip-action-btn action-earn" onclick="sendQuickTip(event, ${clip.id})">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M15 9H10.5a2.5 2.5 0 0 0 0 5H13.5a2.5 2.5 0 0 1 0 5H9"/></svg>
                    </div>
                    <span class="clip-action-count">Mimos</span>
                </div>

                <!-- Redirecionamento para a aba de apoio dedicada -->
                <div class="clip-action-btn action-support" onclick="goToSupportCreator(event, '${clip.creatorHandle}')">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <span class="clip-action-count">Apoiar</span>
                </div>
            </div>

            <!-- Detalhes do Criador e da Legenda (Overlay inferior) -->
            <div class="clip-details-overlay">
                <div class="clip-creator-info">
                    <img class="user-avatar" src="${clip.creatorAvatar}" style="width: 32px; height: 32px; border-width: 1px;" alt="${clip.creatorName}">
                    <span class="clip-creator-name">${clip.creatorName}</span>
                    <span class="clip-creator-badge">PRO</span>
                    <!-- Selo de verificação de postagem no TikTok se aplicável -->
                    ${clip.tiktokVerified ? `<span class="tiktok-verified-badge" title="Monetizado via TikTok">🎵 Verificado</span>` : ""}
                </div>
                <p class="clip-description">${clip.description}</p>
                <div class="clip-tags">
                    ${clip.tags.map(tag => `<span class="clip-tag">${tag}</span>`).join("")}
                </div>
            </div>
        `;

        // Associa os controles de Play/Pause ao clicar no elemento de vídeo
        const videoWrapper = card.querySelector(".clip-video-wrapper");
        const video = card.querySelector("video");
        const overlay = card.querySelector(".video-play-overlay");

        const togglePlay = () => {
            if (video.paused) {
                // Pausa outros vídeos para tocar apenas um por vez
                document.querySelectorAll(".clip-video-wrapper video").forEach(v => {
                    if (v !== video) {
                        v.pause();
                        v.closest(".clip-video-wrapper").nextElementSibling.style.opacity = "1";
                    }
                });

                video.play().then(() => {
                    overlay.style.opacity = "0";
                }).catch(err => {
                    console.warn("Autoplay bloqueado pelo navegador", err);
                });
            } else {
                video.pause();
                overlay.style.opacity = "1";
            }
        };

        videoWrapper.addEventListener("click", togglePlay);
        overlay.addEventListener("click", togglePlay);

        clipsContainer.appendChild(card);
    });

    // Registra observador para auto-play ao rolar o feed (Intersection Observer)
    setupIntersectionObserver();
}

// CONFIGURAÇÃO DO AUTO-PLAY AO ROLAR O FEED (Garante UX premium fluida)
function setupIntersectionObserver() {
    const options = {
        root: null,
        rootMargin: "0px",
        threshold: 0.6 // Vídeo precisa estar pelo menos 60% visível na tela
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target.querySelector("video");
            const overlay = entry.target.querySelector(".video-play-overlay");
            if (!video) return;

            if (entry.isIntersecting) {
                video.play().then(() => {
                    overlay.style.opacity = "0";
                }).catch(() => {
                    overlay.style.opacity = "1"; // Caso bloqueado pelo navegador, exibe ícone play
                });
            } else {
                video.pause();
                overlay.style.opacity = "1";
            }
        });
    }, options);

    document.querySelectorAll(".clip-card").forEach(card => {
        observer.observe(card);
    });
}

// CURTIR VÍDEO (Likes geram micropagamentos fictícios para criadores)
// Bloqueado para visitantes não autenticados
function toggleLike(event, clipId) {
    event.stopPropagation();

    // BARREIRA DE VISITANTE
    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("curtir publicações");
        return;
    }

    const clip = AppState.clips.find(c => c.id === clipId);
    if (!clip) return;

    const likeBtn = document.querySelector(`#clip-card-${clipId} .action-like`);
    const likeCountSpan = document.getElementById(`like-count-${clipId}`);

    if (clip.hasLiked) {
        clip.likes--;
        clip.hasLiked = false;
        likeBtn.classList.remove("active");
    } else {
        clip.likes++;
        clip.hasLiked = true;
        likeBtn.classList.add("active");
        
        // Simula monetização de R$ 0,10 ao criador recebida por like
        simulateCreatorEarning(clip.creatorHandle, 0.10);
    }
    likeCountSpan.innerText = clip.likes;
}

// MIMOS (Tip rápido de R$ 1,00 para o criador descontando de quem doa)
// Bloqueado para visitantes. Caso o saldo seja insuficiente, avisa o usuário.
async function sendQuickTip(event, clipId) {
    event.stopPropagation();

    // BARREIRA DE VISITANTE
    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("enviar mimos a criadores");
        return;
    }

    // Validação de saldo disponível
    if (AppState.currentUser.balance < 1.00) {
        const deposit = confirm("Saldo insuficiente na carteira para enviar mimos.\n\nDeseja realizar um depósito Pix agora?");
        if (deposit && typeof openDepositModal === "function") {
            openDepositModal();
        }
        return;
    }

    const clip = AppState.clips.find(c => c.id === clipId);
    if (!clip) return;

    // Deduz R$ 1.00 da carteira de quem doou
    AppState.currentUser.balance -= 1.00;

    // Gera animação de texto flutuando na tela
    showFloatingText(event.clientX, event.clientY, "+R$ 1,00 Mimos!");

    // Distribuição: 90% criador (R$ 0,90), 5% site (R$ 0,05), 5% Fundo Social único (R$ 0,05)
    simulateCreatorEarning(clip.creatorHandle, 0.90);
    AppState.charity.totalRaised += 0.05;

    // Registra a transação no extrato geral
    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

    // Salva transação no histórico
    if (typeof ApiInterface !== "undefined") {
        await ApiInterface.postTransaction({
            id: "tx-" + Math.floor(Math.random()*10000),
            date: dateStr,
            type: "Apoio Enviado",
            description: `Mimos (R$ 1) enviado para ${clip.creatorName}`,
            value: 1.00,
            status: "confirmado",
            streamer: clip.creatorName,
            charityValue: 0.05,
            blockchain: "0x" + Math.floor(Math.random()*100000000).toString(16) + "...2fa"
        });
    }

    // Atualiza elementos visuais de saldo e extratos
    if (typeof updateWalletDisplay === "function") updateWalletDisplay();
    if (typeof updateDashboardStats === "function") updateDashboardStats();

    showToast(`Obrigado! R$ 0,90 foi enviado para ${clip.creatorName}, R$ 0,05 para o site e R$ 0,05 para o Fundo Social.`);
}

// Redireciona o fluxo de apoio rápido para a calculadora de doações dedicada
// Bloqueado para visitantes
function goToSupportCreator(event, creatorHandle) {
    event.stopPropagation();

    // BARREIRA DE VISITANTE
    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("apoiar streamers");
        return;
    }

    const streamer = AppState.streamers.find(s => s.handle === creatorHandle);
    if (streamer) {
        AppState.selectedStreamerForDonation = streamer;
        if (typeof navigateToView === "function") {
            navigateToView("support");
            if (typeof selectStreamer === "function") {
                selectStreamer(streamer.id);
            }
        }
    }
}

// Adiciona saldo aos ganhos do criador se ele for o usuário conectado
function simulateCreatorEarning(handle, amount) {
    if (handle === AppState.currentUser.handle) {
        AppState.currentUser.balance += amount;
    }
}

// AUXILIARES VISUAIS: gera texto flutuante ao clicar (feedback visual premium)
function showFloatingText(x, y, text) {
    const element = document.createElement("div");
    element.innerText = text;
    element.style.position = "fixed";
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    element.style.color = "var(--primary-yellow)";
    element.style.fontWeight = "bold";
    element.style.fontSize = "16px";
    element.style.textShadow = "0 0 10px rgba(0,0,0,0.8)";
    element.style.pointerEvents = "none";
    element.style.zIndex = "9999";
    element.style.transform = "translate(-50%, -50%)";
    element.style.animation = "floatUp 1s ease-out forwards";
    
    if (!document.getElementById("float-anim-style")) {
        const style = document.createElement("style");
        style.id = "float-anim-style";
        style.innerHTML = `
            @keyframes floatUp {
                0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -150%) scale(1.2); }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(element);
    setTimeout(() => element.remove(), 1000);
}

// AUXILIARES VISUAIS: Exibe mensagens rápidas estilo Toast
function showToast(message) {
    let toast = document.getElementById("toast-notification");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast-notification";
        toast.style.position = "fixed";
        toast.style.bottom = "80px";
        toast.style.left = "50%";
        toast.style.transform = "translateX(-50%) translateY(20px)";
        toast.style.background = "var(--bg-dark-secondary)";
        toast.style.border = "1px solid var(--glass-border-blue)";
        toast.style.color = "var(--text-primary)";
        toast.style.padding = "16px 24px";
        toast.style.borderRadius = "var(--border-radius-md)";
        toast.style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
        toast.style.zIndex = "9999";
        toast.style.width = "90%";
        toast.style.maxWidth = "450px";
        toast.style.fontSize = "13px";
        toast.style.lineHeight = "1.4";
        toast.style.opacity = "0";
        toast.style.pointerEvents = "none";
        toast.style.transition = "all var(--transition-normal)";
        document.body.appendChild(toast);
    }

    toast.innerText = message;
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(-50%) translateY(20px)";
    }, 4500);
}
