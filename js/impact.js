/**
 * ==========================================================================
 * CLIPA AI - MODULO DE METRICAS E IMPACTO SOCIAL
 * ==========================================================================
 * Este script controla a atualização em tempo real das metas e progresso 
 * financeiro acumulado no Fundo Social Clipa Ai. Ele faz os cálculos com base 
 * nas doações armazenadas no AppState.
 */

// Inicialização da aba de impacto
function initImpact() {
    updateImpactStats();
}

// ATUALIZA OS TEXTOS E A ANIMAÇÃO DAS BARRAS DE METAS SOCIAIS (PREPARADO PARA BACK-END)
function updateImpactStats() {
    const totalRaisedSpan = document.getElementById("impact-val-total-raised");
    
    // Elementos da causa África
    const africaCurrent = document.getElementById("impact-africa-current");
    const africaTarget = document.getElementById("impact-africa-target");
    const africaBar = document.getElementById("impact-africa-bar");
    const africaPercent = document.getElementById("impact-africa-percent");

    // Elementos da causa Brasil
    const brazilCurrent = document.getElementById("impact-brazil-current");
    const brazilTarget = document.getElementById("impact-brazil-target");
    const brazilBar = document.getElementById("impact-brazil-bar");
    const brazilPercent = document.getElementById("impact-brazil-percent");

    // 1. Atualiza o saldo global consolidado do Fundo Social
    if (totalRaisedSpan) {
        totalRaisedSpan.innerText = `R$ ${AppState.charity.totalRaised.toFixed(2)}`;
    }

    // 2. Calcula porcentagens e barras de progresso para fins demonstrativos
    // Causa África
    const afData = AppState.charity.africa;
    const afPercVal = Math.min((afData.raised / afData.target) * 100, 100);

    if (africaCurrent) africaCurrent.innerText = `R$ ${afData.raised.toFixed(2)}`;
    if (africaTarget) africaTarget.innerText = `de R$ ${afData.target.toLocaleString()}`;
    if (africaBar) africaBar.style.width = `${afPercVal}%`;
    if (africaPercent) africaPercent.innerText = `${afPercVal.toFixed(1)}%`;

    // Causa Brasil
    const brData = AppState.charity.brazil;
    const brPercVal = Math.min((brData.raised / brData.target) * 100, 100);

    if (brazilCurrent) brazilCurrent.innerText = `R$ ${brData.raised.toFixed(2)}`;
    if (brazilTarget) brazilTarget.innerText = `de R$ ${brData.target.toLocaleString()}`;
    if (brazilBar) brazilBar.style.width = `${brPercVal}%`;
    if (brazilPercent) brazilPercent.innerText = `${brPercVal.toFixed(1)}%`;
}
