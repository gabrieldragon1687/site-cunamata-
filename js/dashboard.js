/**
 * ==========================================================================
 * CLIPA AI - MODULO DO PAINEL DO CRIADOR (DASHBOARD)
 * ==========================================================================
 * Este script controla as métricas de criadores (Views, Likes, Saldo), a 
 * postagem simulada de clipes vinculados ao TikTok, as validações de hashtags 
 * obrigatórias e a lista de clipes criados pelo usuário conectado.
 * 
 * Todo o sistema de dados e estatísticas está acoplado ao AppState e simula 
 * fluxos assíncronos prontos para o desenvolvedor conectar ao banco de dados.
 */

// Inicializador da aba do painel
function initDashboard() {
    updateDashboardStats();
    renderMyClips();
    setupUploadHandler();
}

// ATUALIZA OS INDICADORES VISUAIS DE STATS E SALDO DO CRIADOR
function updateDashboardStats() {
    const valBalance = document.getElementById("dash-val-balance");
    const valViews = document.getElementById("dash-val-views");
    const valLikes = document.getElementById("dash-val-likes");

    if (valBalance) valBalance.innerText = `R$ ${AppState.currentUser.balance.toFixed(2)}`;
    if (valViews) valViews.innerText = AppState.currentUser.views.toLocaleString();
    if (valLikes) valLikes.innerText = AppState.currentUser.likes.toLocaleString();
}

// RENDERIZA A GRID DE CLIPES CRIADOS PELO USUÁRIO CONECTADO
function renderMyClips() {
    const listContainer = document.getElementById("my-clips-list");
    if (!listContainer) return;

    listContainer.innerHTML = "";

    // Filtra clipes que pertencem ao handle (@usuário) do usuário atual logado
    const myClips = AppState.clips.filter(c => c.creatorHandle === AppState.currentUser.handle);

    // Tratamento para caso o usuário não tenha postado nenhum vídeo ainda
    if (myClips.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 32px 0; font-size: 14px;">
                Você ainda não postou nenhum clipe. Comece fazendo o upload acima!
            </div>
        `;
        return;
    }

    // Cria os itens na listagem do painel
    myClips.forEach(clip => {
        const item = document.createElement("div");
        item.className = "my-clip-item";

        item.innerHTML = `
            <img class="my-clip-thumbnail" src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=150&q=80" alt="Miniatura">
            <div class="my-clip-details">
                <span class="my-clip-title">${clip.description.substring(0, 45)}...</span>
                <div class="my-clip-stats">
                    <span>👁️ ${clip.views} views</span>
                    <span>❤️ ${clip.likes} likes</span>
                    <!-- Exibe selo verde se monetizado via TikTok -->
                    ${clip.tiktokVerified ? '<span style="color: var(--primary-blue); font-weight: bold; font-size: 10px;">🎵 TikTok Ativo</span>' : ''}
                </div>
            </div>
            <!-- Exibe os ganhos fictícios acumulados pelo clipe (likes * R$ 0.10) -->
            <span class="my-clip-earnings">R$ ${(clip.likes * 0.10).toFixed(2)}</span>
        `;

        listContainer.appendChild(item);
    });
}

// VINCULA CLIQUES NA ÁREA DE UPLOAD E SUBMISSÃO DO FORMULARIO
function setupUploadHandler() {
    const uploadArea = document.getElementById("upload-area");
    if (!uploadArea) return;

    // Abre o formulário de upload ao clicar na caixa dashed
    uploadArea.addEventListener("click", () => {
        openUploadModal();
    });

    // Associa evento de envio do formulário
    const uploadForm = document.getElementById("upload-form");
    if (uploadForm) {
        // Substitui elemento para evitar disparos duplicados de eventos anteriores
        const newForm = uploadForm.cloneNode(true);
        uploadForm.parentNode.replaceChild(newForm, uploadForm);

        newForm.addEventListener("submit", (e) => {
            e.preventDefault();
            submitNewClip();
        });
    }
}

// ABRE MODAL DE FORMULÁRIO DE CLIPES
function openUploadModal() {
    const modal = document.getElementById("upload-modal");
    if (modal) {
        modal.classList.add("active");
    }
}

// FECHA MODAL DE FORMULÁRIO DE CLIPES
function closeUploadModal() {
    const modal = document.getElementById("upload-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}

// Variáveis de controle temporário enquanto o TikTok valida o post
let pendingClipData = null;
let validationTimeout = null;

// PROCESSA O FORMULÁRIO DE CRIAÇÃO E INCIA VALIDAÇÃO DO TIKTOK
function submitNewClip() {
    const titleInput = document.getElementById("new-clip-title");
    const tagsInput = document.getElementById("new-clip-tags");
    const tiktokUrlInput = document.getElementById("tiktok-video-url");
    
    if (!titleInput || !titleInput.value) {
        alert("Por favor, dê um título/descrição ao seu clipe.");
        return;
    }

    const title = titleInput.value;
    const rawTags = tagsInput ? tagsInput.value : "";
    const tagsArr = rawTags ? rawTags.split(" ").map(t => t.startsWith("#") ? t : `#${t}`) : ["#Gamer", "#Clip"];
    const tiktokUrl = tiktokUrlInput ? tiktokUrlInput.value : "";

    // Guarda dados do formulário temporariamente no escopo
    pendingClipData = {
        title: title,
        tags: tagsArr,
        tiktokUrl: tiktokUrl,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-typing-on-a-backlit-gaming-keyboard-41487-large.mp4"
    };

    closeUploadModal();

    if (tiktokUrl) {
        // Abre tela de progresso (Loader animado do TikTok)
        const checkModal = document.getElementById("tiktok-checking-modal");
        if (checkModal) checkModal.classList.add("active");

        // Verifica a hashtag obrigatória #clipa_ai na descrição
        const hasHashtag = title.toLowerCase().includes("#clipa_ai") || 
                           tagsArr.some(t => t.toLowerCase() === "#clipa_ai");

        // Simula timeout de validação de API do TikTok por 3 segundos
        validationTimeout = setTimeout(() => {
            if (hasHashtag) {
                forceTiktokValidation(true);
            } else {
                forceTiktokValidation(false, "Falta a hashtag obrigatória #clipa_ai na legenda do post.");
            }
        }, 3000);
    } else {
        // Se não houver link do TikTok, publica diretamente sem monetização vinculada
        finalizeClipUpload(false);
    }
}

// CONFIRMA OU FORÇA O STATUS DA VALIDAÇÃO DO TIKTOK
function forceTiktokValidation(isSuccess, reason = "") {
    if (validationTimeout) {
        clearTimeout(validationTimeout);
        validationTimeout = null;
    }

    // Oculta loader
    const checkModal = document.getElementById("tiktok-checking-modal");
    if (checkModal) checkModal.classList.remove("active");

    if (isSuccess) {
        finalizeClipUpload(true);
    } else {
        const errorMsg = reason || "Vídeo não encontrado ou conta privada.";
        const bypass = confirm(`Falha ao verificar postagem no TikTok.\nMotivo: ${errorMsg}\n\nDeseja ignorar o erro e postar o vídeo comum (sem monetização)?`);
        
        if (bypass) {
            finalizeClipUpload(false);
        } else {
            // Reabre o formulário para correção
            openUploadModal();
            if (pendingClipData) {
                document.getElementById("new-clip-title").value = pendingClipData.title;
                document.getElementById("new-clip-tags").value = pendingClipData.tags.join(" ");
                document.getElementById("tiktok-video-url").value = pendingClipData.tiktokUrl;
            }
            pendingClipData = null;
        }
    }
}

// INSERE O CLIPE NO FEED APÓS FECHAR AS VALIDAÇÕES
function finalizeClipUpload(tiktokVerified) {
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
        tiktokVerified: tiktokVerified
    };

    // Insere no início da lista para figurar no topo do Feed
    AppState.clips.unshift(newClip);

    // Ajusta visualizações instantâneas de boost
    AppState.currentUser.views += tiktokVerified ? 1200 : 150;
    
    // Atualiza grids, estatísticas e listagens do painel
    if (typeof renderFeed === "function") renderFeed();
    renderMyClips();
    updateDashboardStats();

    // Limpa inputs
    document.getElementById("new-clip-title").value = "";
    const tagsField = document.getElementById("new-clip-tags");
    if (tagsField) tagsField.value = "";
    const urlField = document.getElementById("tiktok-video-url");
    if (urlField) urlField.value = "";

    const toastMsg = tiktokVerified 
        ? "Clipe verificado no TikTok com sucesso! Monetização ativada! 💸📈" 
        : "Postado! O vídeo já está no Feed, mas sem selo de monetização TikTok.";

    if (typeof showToast === "function") {
        showToast(toastMsg);
    }

    pendingClipData = null;
}
