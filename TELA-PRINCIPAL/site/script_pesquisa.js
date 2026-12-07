// ==========================================
// 1. MENU, PERFIL E LOGIN
// ==========================================
function abrirMenu() { 
    document.getElementById('sidebarMenu').classList.add('active'); 
    document.getElementById('overlayMenu').classList.add('active'); 
    carregarHistoricoMenu(); 
}
function fecharMenu() { 
    document.getElementById('sidebarMenu').classList.remove('active'); 
    document.getElementById('overlayMenu').classList.remove('active'); 
}

function abrirPerfil() {
    fecharMenu(); 
    const usuarioLogado = localStorage.getItem('usuarioNome');
    if (usuarioLogado) {
        document.getElementById('modalPerfilOverlay').style.display = 'flex';
        document.getElementById('editNome').value = usuarioLogado;
        document.getElementById('editFotoUrl').value = localStorage.getItem('usuarioFoto') || '';
        atualizarPreviewFoto(localStorage.getItem('usuarioFoto'));
    } else {
        document.getElementById('modalLoginOverlay').style.display = 'flex';
    }
}
function fecharModalPerfil() { document.getElementById('modalPerfilOverlay').style.display = 'none'; }
function realizarLogin() {
    const email = document.getElementById('loginEmail').value;
    const usuario = document.getElementById('loginUsuario').value;
    if (!email || !usuario) { alert("Preencha e-mail e usuário!"); return; }
    localStorage.setItem('usuarioNome', usuario);
    document.getElementById('modalLoginOverlay').style.display = 'none';
    carregarDadosUsuario();
}
function atualizarPreviewFoto(url) {
    const preview = document.getElementById('previewFoto');
    if (url) { preview.innerHTML = `<img src="${url}">`; } else { preview.innerHTML = '<i class="fas fa-user-circle"></i>'; }
}
function salvarPerfil() {
    const novoNome = document.getElementById('editNome').value;
    const novaFoto = document.getElementById('editFotoUrl').value;
    if (!novoNome) { alert("Nome vazio!"); return; }
    localStorage.setItem('usuarioNome', novoNome);
    localStorage.setItem('usuarioFoto', novaFoto);
    carregarDadosUsuario();
    fecharModalPerfil();
}
function carregarDadosUsuario() {
    const nomeSalvo = localStorage.getItem('usuarioNome');
    const fotoSalva = localStorage.getItem('usuarioFoto');
    if (nomeSalvo) {
        document.getElementById('nomeUsuarioHeader').textContent = nomeSalvo;
        document.getElementById('nomeUsuarioMenu').textContent = nomeSalvo;
        document.getElementById('tagUsuarioMenu').textContent = `@${nomeSalvo.replace(/\s/g, '')}`;
        const htmlFoto = fotoSalva ? `<img src="${fotoSalva}">` : '<i class="fas fa-user-circle"></i>';
        document.getElementById('fotoUsuarioHeader').innerHTML = htmlFoto;
        document.getElementById('fotoUsuarioMenu').innerHTML = htmlFoto;
    }
}

// ==========================================
// 2. HISTÓRICO DE OUVIDAS
// ==========================================
function carregarHistoricoMenu() {
    const lista = document.getElementById('listaHistoricoOuvidas');
    if (!lista) return;
    let historico = JSON.parse(localStorage.getItem('historicoOuvidas')) || [];
    lista.innerHTML = '';
    
    if (historico.length === 0) {
        lista.innerHTML = '<li style="color:#666; font-size: 13px; cursor: default;">Nenhuma rádio ouvida ainda.</li>';
        return;
    }
    
    historico.reverse().forEach(radio => {
        const li = document.createElement('li');
        let iconHtml = '';
        if (radio.img && radio.img !== '') {
            iconHtml = `<img src="${radio.img}" class="hist-img" alt="Capa">`;
        } else {
            iconHtml = `<div class="hist-icon" style="background-color: ${radio.cor || '#333'}; color: white;"><i class="fas fa-music"></i></div>`;
        }
        li.innerHTML = `
            ${iconHtml}
            <div class="hist-info"><span>${radio.nome}</span><small>Clique para ouvir</small></div>
        `;
        li.onclick = () => {
            window.parent.postMessage({ action: 'play', nome: radio.nome, url: radio.url, cor: radio.cor, img: radio.img }, '*');
            fecharMenu();
        };
        lista.appendChild(li);
    });
}

// ==========================================
// 3. PESQUISA DE RÁDIOS
// ==========================================
function tocarRadio(nome, urlAudio, cor, img) {
    window.parent.postMessage({ action: 'play', nome: nome, url: urlAudio, cor: cor, img: img }, '*');
}

const inputPesquisa = document.getElementById('inputPesquisa');
const historicoContainer = document.getElementById('historicoPesquisa');
const listaHistorico = document.getElementById('listaHistorico');

inputPesquisa.addEventListener('click', (e) => { e.stopPropagation(); historicoContainer.classList.toggle('active'); carregarHistoricoPesquisas(); });
document.addEventListener('click', (e) => { if (!historicoContainer.contains(e.target) && e.target !== inputPesquisa) historicoContainer.classList.remove('active'); });

function carregarHistoricoPesquisas() {
    let historico = JSON.parse(localStorage.getItem('historicoRadios')) || [];
    listaHistorico.innerHTML = '';
    if (historico.length === 0) { listaHistorico.innerHTML = '<li style="color:#666;">Nenhuma pesquisa recente.</li>'; return; }
    historico.reverse().forEach(termo => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-search"></i> ${termo}`;
        li.onclick = () => { inputPesquisa.value = termo; historicoContainer.classList.remove('active'); buscarRadiosPesquisa(); };
        listaHistorico.appendChild(li);
    });
}
function salvarNoHistoricoPesquisa(termo) {
    if (!termo) return; 
    let historico = JSON.parse(localStorage.getItem('historicoRadios')) || [];
    historico = historico.filter(item => item !== termo);
    historico.push(termo);
    if (historico.length > 5) historico.shift();
    localStorage.setItem('historicoRadios', JSON.stringify(historico));
}

async function buscarRadiosPesquisa() {
    const termo = inputPesquisa.value.trim();
    const resultadosDiv = document.getElementById('resultadosPesquisa');
    if (termo !== '') salvarNoHistoricoPesquisa(termo);
    historicoContainer.classList.remove('active');
    resultadosDiv.innerHTML = '<p style="color: white; width: 100%; text-align: center;">Buscando rádios...</p>';

    let apiUrl = `https://de1.api.radio-browser.info/json/stations/search?limit=30&countrycode=BR&hidebroken=true`;
    if (termo) apiUrl += `&name=${encodeURIComponent(termo)}`;

    const proxies = [`https://corsproxy.io/?${encodeURIComponent(apiUrl)}`, `https://api.allorigins.win/raw?url=${encodeURIComponent(apiUrl)}`, apiUrl];
    let radios = null;
    for (let i = 0; i < proxies.length; i++) {
        try { const response = await fetch(proxies[i]); if (response.ok) { radios = await response.json(); break; } } catch (error) {}
    }

    resultadosDiv.innerHTML = ''; 
    if (!radios || radios.length === 0) {
        resultadosDiv.innerHTML = '<p style="color: #ff4d4d; width: 100%; text-align: center; font-size: 18px; font-weight: bold;">Nenhuma rádio encontrada.</p>';
        return;
    }

    radios.forEach(radio => {
        const card = document.createElement('div');
        card.className = 'radio-card';
        const imgRadio = radio.favicon && radio.favicon !== '' ? radio.favicon : 'https://via.placeholder.com/150/333333/FFFFFF?text=Sem+Foto';
        card.style.backgroundImage = `url('${imgRadio}')`;
        
        card.innerHTML = `
            <button class="btn-tres-pontos"><i class="fas fa-ellipsis-v"></i></button>
            <div style="background: rgba(0,0,0,0.85); padding: 8px; position: absolute; bottom: 0; width: 100%; text-align: center; border-radius: 0 0 12px 12px;">
                <strong style="color: white; display: block; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${radio.name}</strong>
                <span style="color: #ccc; font-size: 11px;">${radio.state || 'Brasil'}</span>
            </div>
        `;

        // AÇÃO DOS TRÊS PONTINHOS
        card.querySelector('.btn-tres-pontos').onclick = (e) => {
            e.stopPropagation();
            const dadosRadio = { nome: radio.name, url: radio.url_resolved, img: imgRadio, estado: radio.state };
            localStorage.setItem('radioSelecionada', JSON.stringify(dadosRadio));
            window.parent.postMessage({ action: 'navegar', pagina: 'radio.html' }, '*');
        };
        
        card.onclick = () => {
            document.querySelectorAll('.radio-card').forEach(c => c.classList.remove('tocando'));
            card.classList.add('tocando');
            tocarRadio(radio.name, radio.url_resolved, '#333', imgRadio);
        };
        resultadosDiv.appendChild(card);
    });
}

// ==========================================
// 4. INICIALIZAÇÃO
// ==========================================
carregarDadosUsuario();