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
// 2. PLAYER E HISTÓRICO
// ==========================================
function tocarRadio(nome, urlAudio, cor, img) {
    window.parent.postMessage({ action: 'play', nome: nome, url: urlAudio, cor: cor, img: img }, '*');
}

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
// 3. LOCALIZAÇÃO E API
// ==========================================
function abrirPopUp() { document.getElementById('popupLocalizacao').classList.toggle('active'); }
let estadoSelecionado = localStorage.getItem('regiaoGlobalAtual') || '';
let cidadeSelecionada = localStorage.getItem('cidadeGlobalAtual') || '';

async function carregarEstadosPopup() {
    try {
        const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
        const estados = await response.json();
        const lista = document.getElementById('listaEstadosPopup');
        lista.innerHTML = '';
        estados.forEach(estado => {
            const li = document.createElement('li');
            li.textContent = estado.sigla;
            if (estado.sigla === estadoSelecionado) li.classList.add('selecionado');
            li.onclick = () => {
                document.querySelectorAll('#listaEstadosPopup li').forEach(el => el.classList.remove('selecionado'));
                li.classList.add('selecionado');
                estadoSelecionado = estado.sigla;
                cidadeSelecionada = '';
                carregarCidadesPopup(estado.sigla);
            };
            lista.appendChild(li);
        });
    } catch (e) { console.error(e); }
}

async function carregarCidadesPopup(sigla) {
    const lista = document.getElementById('listaCidadesPopup');
    lista.innerHTML = '<li>Carregando...</li>';
    try {
        const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${sigla}/municipios`);
        const cidades = await response.json();
        lista.innerHTML = '';
        cidades.forEach(cidade => {
            const li = document.createElement('li');
            li.textContent = cidade.nome;
            li.onclick = () => {
                document.querySelectorAll('#listaCidadesPopup li').forEach(el => el.classList.remove('selecionado'));
                li.classList.add('selecionado');
                cidadeSelecionada = cidade.nome;
                atualizarTextoBotao();
                document.getElementById('popupLocalizacao').classList.remove('active');
            };
            lista.appendChild(li);
        });
    } catch (e) { console.error(e); }
}

function atualizarTextoBotao() {
    const texto = document.getElementById('textoLocalizacao');
    if (cidadeSelecionada && estadoSelecionado) texto.textContent = `${cidadeSelecionada} - ${estadoSelecionado}`;
    else if (estadoSelecionado) texto.textContent = `Todo o ${estadoSelecionado}`;
    else texto.textContent = 'Todo o Brasil';
    localStorage.setItem('regiaoGlobalAtual', estadoSelecionado);
    localStorage.setItem('cidadeGlobalAtual', cidadeSelecionada);
    buscarRadiosNaApiPrincipal();
}

async function buscarRadiosNaApiPrincipal() {
    const aviso = document.getElementById('mensagemAvisoPrincipal');
    const secaoApi = document.getElementById('secao-api-principal');
    const gridApi = document.getElementById('gridApiPrincipal');
    const tituloSecao = document.getElementById('tituloSecaoApi');
    
    if (!estadoSelecionado) {
        secaoApi.style.display = 'none';
        if (aviso) aviso.style.display = 'flex'; 
        return;
    }
    if (aviso) aviso.style.display = 'none';
    secaoApi.style.display = 'block';
    gridApi.innerHTML = '<p style="color: white; width: 100%; text-align: center;">Buscando...</p>';

    let apiUrl = `https://de1.api.radio-browser.info/json/stations/search?limit=50&countrycode=BR&hidebroken=true&state=${estadoSelecionado}`;
    if (cidadeSelecionada) apiUrl += `&name=${cidadeSelecionada}`;
    const proxies = [`https://corsproxy.io/?${encodeURIComponent(apiUrl)}`, `https://api.allorigins.win/raw?url=${encodeURIComponent(apiUrl)}`, apiUrl];
    let radios = null;
    for (let i = 0; i < proxies.length; i++) {
        try { const r = await fetch(proxies[i]); if (r.ok) { radios = await r.json(); break; } } catch (e) {}
    }
    if (!radios || radios.length === 0) {
        tituloSecao.textContent = `Rádios Populares`;
        let fallback = `https://de1.api.radio-browser.info/json/stations/search?limit=20&countrycode=BR&hidebroken=true&order=clickcount&reverse=true`;
        for (let i = 0; i < proxies.length; i++) {
            try { const url = i === 2 ? fallback : `https://corsproxy.io/?${encodeURIComponent(fallback)}`; const r = await fetch(url); if (r.ok) { radios = await r.json(); break; } } catch (e) {}
        }
    }
    gridApi.innerHTML = ''; 
    if (!radios || radios.length === 0) {
        secaoApi.style.display = 'none';
        if (aviso) { aviso.style.display = 'flex'; aviso.querySelector('h3').textContent = "Erro"; aviso.querySelector('p').textContent = "Sem conexão."; }
        return;
    }
    if (!cidadeSelecionada) tituloSecao.textContent = `Rádios de ${estadoSelecionado}`;

    radios.forEach(radio => {
        const card = document.createElement('div');
        card.className = 'radio-card';
        const img = radio.favicon && radio.favicon !== '' ? radio.favicon : 'https://via.placeholder.com/150/333333/FFFFFF?text=Sem+Foto';
        card.style.backgroundImage = `url('${img}')`;
        
        card.innerHTML = `
            <button class="btn-tres-pontos"><i class="fas fa-ellipsis-v"></i></button>
            <div style="background: rgba(0,0,0,0.85); padding: 8px; position: absolute; bottom: 0; width: 100%; text-align: center;">
                <strong style="color: white; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${radio.name}</strong>
            </div>
        `;
        
        // AÇÃO DOS TRÊS PONTINHOS
        card.querySelector('.btn-tres-pontos').onclick = (e) => {
            e.stopPropagation();
            const dadosRadio = { nome: radio.name, url: radio.url_resolved, img: img, estado: radio.state };
            localStorage.setItem('radioSelecionada', JSON.stringify(dadosRadio));
            window.parent.postMessage({ action: 'navegar', pagina: 'radio.html' }, '*');
        };

        card.onclick = () => {
            document.querySelectorAll('.radio-card').forEach(c => c.classList.remove('tocando'));
            card.classList.add('tocando');
            tocarRadio(radio.name, radio.url_resolved, '#333', img);
        };
        gridApi.appendChild(card);
    });
}

// ==========================================
// 4. INICIALIZAÇÃO
// ==========================================
carregarDadosUsuario();
atualizarTextoBotao();
carregarEstadosPopup();