/**
 * ==========================================================================
 * CLIPA AI - MODULO DO FEED DE VÍDEOS (VERSÃO FASE 4)
 * ==========================================================================
 * Este script controla a renderização de clipes no feed vertical, curtidas,
 * mimos, o botão para abrir a gaveta lateral de comentários, e a exibição
 * de selos dinâmicos multiplataforma (TikTok, Instagram, Facebook).
 * 
 * Contém comentários didáticos e suporte a animações visuais premium.
 */

// Inicialização da aba de feed
function initFeed() {
    renderFeed();
}

// RENDERIZA A LISTA DE CLIPES NO FEED VERTICAL
function renderFeed() {
    const clipsContainer = document.getElementById("clips-list");
    if (!clipsContainer) return;

    clipsContainer.innerHTML = "";

    AppState.clips.forEach(clip => {
        const card = document.createElement("div");
        card.className = "clip-card";
        card.id = `clip-card-${clip.id}`;

        // Contagem de comentários para o clipe
        const commentCount = AppState.comments[clip.id]?.length || 0;

        // Montagem das badges multiplataforma com base nos links vinculados
        let badgesHtml = "";
        if (clip.tiktokUrl) {
            badgesHtml += `<span class="tiktok-verified-badge" style="background-color: #000; border-color: rgba(255,255,255,0.2);" title="Verificado e Monetizado no TikTok">🎵 TikTok</span>`;
        }
        if (clip.instagramUrl) {
            badgesHtml += `<span class="tiktok-verified-badge" style="background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); border-color: rgba(255,255,255,0.2);" title="Verificado e Monetizado no Instagram Reels">📸 Reels</span>`;
        }
        if (clip.facebookUrl) {
            badgesHtml += `<span class="tiktok-verified-badge" style="background-color: #1877F2; border-color: rgba(255,255,255,0.2);" title="Verificado e Monetizado no Facebook Watch">📘 Facebook</span>`;
        }

        // Layout HTML do clipe
        card.innerHTML = `
            <!-- Player do clipe -->
            <div class="clip-video-wrapper">
                <video loop playsinline preload="auto">
                    <source src="${clip.videoUrl}" type="video/mp4">
                    Seu navegador não suporta tags de vídeo.
                </video>
            </div>
            
            <!-- Indicador visual de pause/play -->
            <div class="video-play-overlay">
                <div class="video-play-icon">
                    <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
            </div>

            <!-- Painel vertical flutuante de interações -->
            <div class="clip-actions-sidebar">
                <!-- Likes -->
                <div class="clip-action-btn action-like ${clip.hasLiked ? 'active' : ''}" onclick="toggleLike(event, ${clip.id})">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    </div>
                    <span class="clip-action-count" id="like-count-${clip.id}">${clip.likes}</span>
                </div>

                <!-- Mimos rápidos (R$ 1,00) -->
                <div class="clip-action-btn action-earn" onclick="sendQuickTip(event, ${clip.id})">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M15 9H10.5a2.5 2.5 0 0 0 0 5H13.5a2.5 2.5 0 0 1 0 5H9"/></svg>
                    </div>
                    <span class="clip-action-count">Mimos</span>
                </div>

                <!-- Botão de Comentários (Fase 4) -->
                <div class="clip-action-btn action-comment" onclick="event.stopPropagation(); openCommentsDrawer(${clip.id})">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    </div>
                    <span class="clip-action-count comment-btn-count">${commentCount}</span>
                </div>

                <!-- Apoiar Streamer (Redirecionamento para a Calculadora) -->
                <div class="clip-action-btn action-support" onclick="goToSupportCreator(event, '${clip.creatorHandle}')">
                    <div class="clip-action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <span class="clip-action-count">Apoiar</span>
                </div>
            </div>

            <!-- Textos e legendas do criador no overlay inferior -->
            <div class="clip-details-overlay">
                <div class="clip-creator-info">
                    <img class="user-avatar" src="${clip.creatorAvatar}" style="width: 32px; height: 32px; border-width: 1px;" alt="${clip.creatorName}">
                    <span class="clip-creator-name">${clip.creatorName}</span>
                    <span class="clip-creator-badge">PRO</span>
                    
                    <!-- Renderiza badges dinâmicas das plataformas -->
                    ${badgesHtml}
                </div>
                <p class="clip-description">${clip.description}</p>
                <div class="clip-tags">
                    ${clip.tags.map(tag => `<span class="clip-tag">${tag}</span>`).join("")}
                </div>
            </div>
        `;

        // Vincula controles de Play/Pause ao vídeo
        const videoWrapper = card.querySelector(".clip-video-wrapper");
        const video = card.querySelector("video");
        const overlay = card.querySelector(".video-play-overlay");

        const togglePlay = () => {
            if (video.paused) {
                document.querySelectorAll(".clip-video-wrapper video").forEach(v => {
                    if (v !== video) {
                        v.pause();
                        v.closest(".clip-video-wrapper").nextElementSibling.style.opacity = "1";
                    }
                });
                video.play().then(() => {
                    overlay.style.opacity = "0";
                }).catch(err => console.warn(err));
            } else {
                video.pause();
                overlay.style.opacity = "1";
            }
        };

        videoWrapper.addEventListener("click", togglePlay);
        overlay.addEventListener("click", togglePlay);

        clipsContainer.appendChild(card);
    });

    setupIntersectionObserver();
}

// AUTO-PLAY AO ROLAR
function setupIntersectionObserver() {
    const options = {
        root: null,
        rootMargin: "0px",
        threshold: 0.6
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
                    overlay.style.opacity = "1";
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

// CURTIR CLIPE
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
        simulateCreatorEarning(clip.creatorHandle, 1, true);
    }
    likeCountSpan.innerText = clip.likes;
}

// MANDAR MIMOS (Tip rápido de R$ 1,00)
async function sendQuickTip(event, clipId) {
    event.stopPropagation();

    // BARREIRA GUEST
    if (AppState.userType === 'guest') {
        if (typeof requireLogin === "function") requireLogin("enviar mimos a criadores");
        return;
    }

    if (AppState.currentUser.balance < 1.00) {
        const deposit = confirm("Saldo insuficiente. Deseja realizar um depósito Pix?");
        if (deposit && typeof openDepositModal === "function") openDepositModal();
        return;
    }

    const clip = AppState.clips.find(c => c.id === clipId);
    if (!clip) return;

    // Deduz R$ 1,00 do saldo
    AppState.currentUser.balance -= 1.00;

    // Dá 5 pontos de recompensas (Fase 4)
    addRewardsPoints(5);

    // Efeito visual flutuante
    showFloatingText(event.clientX, event.clientY, "+5 Pontos!");

    simulateCreatorEarning(clip.creatorHandle, 10, true);
    AppState.charity.totalRaised += 0.05;

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + 
                    String(now.getMonth()+1).padStart(2, '0') + "-" + 
                    String(now.getDate()).padStart(2, '0') + " " + 
                    String(now.getHours()).padStart(2, '0') + ":" + 
                    String(now.getMinutes()).padStart(2, '0');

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

    // Se o criador estiver logado, ele recebe o alerta sonoro e visual LivePix
    if (clip.creatorHandle === AppState.currentUser.handle) {
        triggerLivePixAlert(AppState.currentUser.name, 1.00, "Mimos rápidos de feed! 💥", "Garantia Clipa Ai");
    }

    if (typeof updateWalletDisplay === "function") updateWalletDisplay();
    if (typeof updateDashboardStats === "function") updateDashboardStats();

    showToast(`Mimos enviados! R$ 0,90 para ${clip.creatorName}, R$ 0,05 de taxas e R$ 0,05 para Fundo Social. (+5 pts fidelidade)`);
}

// REDIRECIONAR PARA APOIAR STREAMER DEDICADO
function goToSupportCreator(event, creatorHandle) {
    event.stopPropagation();

    // BARREIRA GUEST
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

function simulateCreatorEarning(handle, amount, isPoints = false) {
    if (handle === AppState.currentUser.handle) {
        if (isPoints) {
            addRewardsPoints(amount);
        } else {
            addRewardsPoints(Math.round(amount * 10));
        }
    }
}

// EFEITO VISUAL FLUTUANTE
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

// TOAST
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
