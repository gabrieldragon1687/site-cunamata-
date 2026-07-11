/**
 * ==========================================================================
 * CLIPA AI - MODULO DO PAINEL DO CRIADOR E UPLOADS (VERSÃO FASE 4)
 * ==========================================================================
 * Controla o upload e a vinculação multiplataforma (TikTok, Reels, Facebook)
 * com verificação obrigatória de pelo menos uma rede social para monetizar.
 * 
 * Contém comentários didáticos em português de cada detalhe e simulações.
 */

function initDashboard() {
    updateDashboardStats();
    renderMyClips();
    setupUploadHandler();

    // Preenche campo LivePix nas configurações do painel se existir
    const keyInput = document.getElementById("creator-livepix-key");
    if (keyInput) {
        keyInput.value = AppState.currentUser.livePixKey || "";
    }
}

function updateDashboardStats() {
    const valBalance = document.getElementById("dash-val-balance");
    const valViews = document.getElementById("dash-val-views");
    const valLikes = document.getElementById("dash-val-likes");

    if (valBalance) valBalance.innerText = `${AppState.currentUser.points} pts`;
    if (valViews) valViews.innerText = AppState.currentUser.views.toLocaleString();
    if (valLikes) valLikes.innerText = AppState.currentUser.likes.toLocaleString();
}

// RENDERIZA GRID DE MEUS CLIPES
function renderMyClips() {
    const listContainer = document.getElementById("my-clips-list");
    if (!listContainer) return;

    listContainer.innerHTML = "";

    const myClips = AppState.clips.filter(c => c.creatorHandle === AppState.currentUser.handle);

    if (myClips.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 32px 0; font-size: 14px;">
                Você ainda não postou nenhum clipe. Comece fazendo o upload acima!
            </div>
        `;
        return;
    }

    myClips.forEach(clip => {
        const item = document.createElement("div");
        item.className = "my-clip-item";

        // Cria as mini-badges visuais na grade do Dashboard
        let activeNetworks = "";
        if (clip.tiktokUrl) activeNetworks += `<span style="color: var(--primary-blue); font-weight: bold; font-size: 10px; margin-right: 6px;">🎵 TikTok</span>`;
        if (clip.instagramUrl) activeNetworks += `<span style="color: #E1306C; font-weight: bold; font-size: 10px; margin-right: 6px;">📸 Reels</span>`;
        if (clip.facebookUrl) activeNetworks += `<span style="color: #1877F2; font-weight: bold; font-size: 10px;">📘 Facebook</span>`;

        // Fórmula: 100 pts de publicação + 20% de likes
        const clipPoints = Math.floor(100 + (clip.likes * 0.20));

        item.innerHTML = `
            <img class="my-clip-thumbnail" src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=150&q=80" alt="Miniatura">
            <div class="my-clip-details">
                <span class="my-clip-title">${clip.description.substring(0, 45)}...</span>
                <div class="my-clip-stats">
                    <span>👁️ ${clip.views} views</span>
                    <span>❤️ ${clip.likes} likes</span>
                </div>
                <div style="margin-top: 4px;">${activeNetworks}</div>
            </div>
            <span class="my-clip-earnings" style="color: var(--primary-yellow);">+${clipPoints} pts</span>
        `;

        listContainer.appendChild(item);
    });
}

function setupUploadHandler() {
    const uploadArea = document.getElementById("upload-area");
    if (!uploadArea) return;

    uploadArea.addEventListener("click", () => {
        openUploadModal();
    });

    const uploadForm = document.getElementById("upload-form");
    if (uploadForm) {
        const newForm = uploadForm.cloneNode(true);
        uploadForm.parentNode.replaceChild(newForm, uploadForm);
        newForm.addEventListener("submit", (e) => {
            e.preventDefault();
            submitNewClip();
        });
    }
}

function openUploadModal() {
    const modal = document.getElementById("upload-modal");
    if (modal) modal.classList.add("active");
}

function closeUploadModal() {
    const modal = document.getElementById("upload-modal");
    if (modal) modal.classList.remove("active");
}

let pendingClipData = null;
let validationTimeout = null;

// FORMULÁRIO DE ENVIOS DE CLIP COM VALIDAÇÃO MULTIPLATAFORMA (Fase 4)
function submitNewClip() {
    const titleInput = document.getElementById("new-clip-title");
    const tagsInput = document.getElementById("new-clip-tags");
    
    // Captura os três links de redes sociais (TikTok, Instagram, Facebook)
    const tiktokUrl = document.getElementById("tiktok-video-url").value.trim();
    const instagramUrl = document.getElementById("instagram-video-url").value.trim();
    const facebookUrl = document.getElementById("facebook-video-url").value.trim();

    if (!titleInput || !titleInput.value) {
        alert("Preencha a descrição do seu clipe.");
        return;
    }

    // REGRA DE VALIDAÇÃO: Mínimo 1 link obrigatório para prosseguir e monetizar
    if (!tiktokUrl && !instagramUrl && !facebookUrl) {
        alert("Regulamento Financeiro: Você precisa preencher pelo menos um dos links de vinculação (TikTok, Instagram ou Facebook Reels) para monetizar seu clipe!");
        return;
    }

    const title = titleInput.value;
    const rawTags = tagsInput ? tagsInput.value : "";
    const tagsArr = rawTags ? rawTags.split(" ").map(t => t.startsWith("#") ? t : `#${t}`) : ["#Gamer", "#Clip"];

    // Guarda temporariamente no estado pendente
    pendingClipData = {
        title: title,
        tags: tagsArr,
        tiktokUrl: tiktokUrl,
        instagramUrl: instagramUrl,
        facebookUrl: facebookUrl,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-typing-on-a-backlit-gaming-keyboard-41487-large.mp4"
    };

    closeUploadModal();

    // Inicia Loader de Validação de APIs da Rede Social cadastrada
    const checkModal = document.getElementById("tiktok-checking-modal");
    if (checkModal) {
        const titleHeader = checkModal.querySelector("h3");
        if (titleHeader) titleHeader.innerText = "Sincronizando Link da Rede Social...";
        checkModal.classList.add("active");
    }

    // Verifica a hashtag obrigatória #clipa_ai na descrição
    const hasHashtag = title.toLowerCase().includes("#clipa_ai") || 
                       tagsArr.some(t => t.toLowerCase() === "#clipa_ai");

    validationTimeout = setTimeout(() => {
        if (hasHashtag) {
            forceTiktokValidation(true);
        } else {
            forceTiktokValidation(false, "Hashtag obrigatória #clipa_ai não localizada na legenda.");
        }
    }, 2500);
}

function forceTiktokValidation(isSuccess, reason = "") {
    if (validationTimeout) {
        clearTimeout(validationTimeout);
        validationTimeout = null;
    }

    const checkModal = document.getElementById("tiktok-checking-modal");
    if (checkModal) checkModal.classList.remove("active");

    if (isSuccess) {
        finalizeClipUpload();
    } else {
        const errorMsg = reason || "Postagem não encontrada ou hashtag errada.";
        alert(`Erro de Verificação de Sincronização:\n${errorMsg}\n\nPor favor, insira #clipa_ai na legenda da sua postagem.`);
        openUploadModal();
    }
}

// FINALIZA E ADICIONA NO CLUBE E DÁ PONTOS FIEL
function finalizeClipUpload() {
    if (!pendingClipData) return;

    const newId = AppState.clips.length + 1;
    const newClip = {
        id: newId,
        creatorHandle: AppState.currentUser.handle,
        creatorName: AppState.currentUser.name,
        creatorAvatar: AppState.currentUser.avatar,
        description: pendingClipData.title,
        videoUrl: pendingClipData.videoUrl,
        likes: 0,
        hasLiked: false,
        views: "0",
        tags: pendingClipData.tags,
        tiktokUrl: pendingClipData.tiktokUrl,
        instagramUrl: pendingClipData.instagramUrl,
        facebookUrl: pendingClipData.facebookUrl,
        tiktokVerified: true
    };

    AppState.clips.unshift(newClip);

    // Concede pontos extras ao criador de bônus por postagem monetizada ativa (100 pontos!) (Fase 4)
    addRewardsPoints(100);

    AppState.currentUser.views += 1200;

    if (typeof renderFeed === "function") renderFeed();
    renderMyClips();
    updateDashboardStats();

    // Limpa campos
    document.getElementById("new-clip-title").value = "";
    document.getElementById("new-clip-tags").value = "";
    document.getElementById("tiktok-video-url").value = "";
    document.getElementById("instagram-video-url").value = "";
    document.getElementById("facebook-video-url").value = "";

    if (typeof showToast === "function") {
        showToast("Postagem verificada com sucesso! Selos multiplataforma ativos e +100 pontos creditados!");
    }

    pendingClipData = null;
}
