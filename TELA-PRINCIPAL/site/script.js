// ==========================================
// 1. MENU, PERFIL E LOGIN
// ==========================================
function abrirMenu() { 
    document.getElementById('sidebarMenu').classList.add('active'); 
    document.getElementById('overlayMenu').classList.add('active'); 
    carregarHistoricoMenu(); 
    carregarFavoritosMenu();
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
    const senha = document.getElementById('loginSenha').value;
    
    if (!email.includes('@') || !email.includes('.')) { alert("Digite um e-mail válido."); return; }
    if (usuario.length < 3 || usuario.includes(' ')) { alert("Usuário inválido (mínimo 3 letras, sem espaços)."); return; }
    if (senha.length < 4) { alert("A senha deve ter no mínimo 4 caracteres."); return; }

    localStorage.setItem('usuarioNome', usuario);
    document.getElementById('modalLoginOverlay').style.display = 'none';
    carregarDadosUsuario();
}

function sairDaConta() {
    localStorage.removeItem('usuarioNome');
    localStorage.removeItem('usuarioFoto');
    document.getElementById('modalPerfilOverlay').style.display = 'none';
    carregarDadosUsuario();
    alert("Você saiu da conta.");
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
    } else {
        document.getElementById('nomeUsuarioHeader').textContent = "Entrar";
        document.getElementById('nomeUsuarioMenu').textContent = "Entrar / Cadastrar";
        document.getElementById('tagUsuarioMenu').textContent = "Clique para acessar";
        document.getElementById('fotoUsuarioHeader').innerHTML = '<i class="fas fa-user-circle"></i>';
        document.getElementById('fotoUsuarioMenu').innerHTML = '<i class="fas fa-user-circle"></i>';
    }
}

// ==========================================
// 2. PLAYER E HISTÓRICO
// ==========================================
function tocarRadio(nome, urlAudio, cor, img) {
    let linkFinal = urlAudio;
    // Se o áudio for HTTP, passa pelo proxy do Nginx
    if (urlAudio.startsWith('http://')) {
        linkFinal = `http://localhost/audio-proxy/?url=${encodeURIComponent(urlAudio)}`;
    }
    window.parent.postMessage({ action: 'play', nome: nome, url: linkFinal, cor: cor, img: img }, '*');
}

function carregarHistoricoMenu() {
    const lista = document.getElementById('listaHistoricoOuvidas');
    if (!lista) return;
    let historico = JSON.parse(localStorage.getItem('historicoOuvidas')) || [];
    lista.innerHTML = '';
    if (historico.length === 0) { lista.innerHTML = '<li style="color:#666; cursor:default;">Nenhuma rádio ouvida.</li>'; return; }
    historico.reverse().forEach(radio => {
        const li = document.createElement('li');
        let iconHtml = radio.img ? `<img src="${radio.img}" class="hist-img">` : `<div class="hist-icon" style="background-color: ${radio.cor};"><i class="fas fa-music"></i></div>`;
        li.innerHTML = `${iconHtml} <div class="hist-info"><span>${radio.nome}</span><small>Ouvida recentemente</small></div>`;
        li.onclick = () => { tocarRadio(radio.nome, radio.url, radio.cor, radio.img); fecharMenu(); };
        lista.appendChild(li);
    });
}

function carregarFavoritosMenu() {
    const lista = document.getElementById('listaFavoritosMenu');
    if (!lista) return;
    let favoritos = JSON.parse(localStorage.getItem('radiosFavoritas')) || [];
    lista.innerHTML = '';
    if (favoritos.length === 0) { lista.innerHTML = '<li style="color:#666; cursor:default;">Nenhuma rádio favoritada.</li>'; return; }
    favoritos.forEach(radio => {
        const li = document.createElement('li');
        let iconHtml = radio.img ? `<img src="${radio.img}" class="hist-img">` : `<div class="hist-icon"><i class="fas fa-heart" style="color: #ff4d4d;"></i></div>`;
        li.innerHTML = `${iconHtml} <div class="hist-info"><span>${radio.nome}</span><small>Favorita</small></div>`;
        li.onclick = () => { tocarRadio(radio.nome, radio.url, radio.cor, radio.img); fecharMenu(); };
        lista.appendChild(li);
    });
}

function toggleFavorito(radio, icone) {
    let favoritos = JSON.parse(localStorage.getItem('radiosFavoritas')) || [];
    const index = favoritos.findIndex(r => r.nome === radio.nome);
    if (index > -1) {
        favoritos.splice(index, 1);
        icone.classList.remove('fas', 'favoritado');
        icone.classList.add('far');
        icone.style.color = 'white';
    } else {
        favoritos.push(radio);
        icone.classList.remove('far');
        icone.classList.add('fas', 'favoritado');
        icone.style.color = '#ff4d4d';
    }
    localStorage.setItem('radiosFavoritas', JSON.stringify(favoritos));
}

// ==========================================
// 3. LOCALIZAÇÃO E API (VIA NGINX)
// ==========================================
function abrirPopUp() { document.getElementById('popupLocalizacao').classList.toggle('active'); }
let estadoSelecionado = localStorage.getItem('regiaoGlobalAtual') || '';
let cidadeSelecionada = localStorage.getItem('cidadeGlobalAtual') || '';

async function carregarEstadosPopup() {
    try {
        // Passa pelo Nginx para evitar bloqueio do IBGE
        const response = await fetch('http://localhost/ibge-api/localidades/estados?orderBy=nome');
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
    } catch (e) { console.error("Erro estados:", e); }
}

async function carregarCidadesPopup(sigla) {
    const lista = document.getElementById('listaCidadesPopup');
    lista.innerHTML = '<li>Carregando...</li>';
    document.getElementById('inputBuscaCidade').value = '';
    try {
        const response = await fetch(`http://localhost/ibge-api/localidades/estados/${sigla}/municipios`);
        const cidades = await response.json();
        lista.innerHTML = '';
        cidades.sort((a, b) => a.nome.localeCompare(b.nome));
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
        document.getElementById('inputBuscaCidade').oninput = function() {
            const termo = this.value.toLowerCase();
            Array.from(lista.children).forEach(li => {
                li.style.display = li.textContent.toLowerCase().includes(termo) ? 'block' : 'none';
            });
        };
    } catch (e) { lista.innerHTML = '<li style="color:red;">Erro ao carregar.</li>'; }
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
    gridApi.innerHTML = '<p style="color: white; width: 100%; text-align: center;">Buscando rádios...</p>';

    // CONEXÃO VIA NGINX (Resolve o erro de CORS)
    let apiUrl = `http://localhost/radio-api/json/stations/search?limit=50&countrycode=BR&hidebroken=true&state=${estadoSelecionado}`;
    if (cidadeSelecionada) apiUrl += `&name=${cidadeSelecionada}`;

    try {
        const response = await fetch(apiUrl);
        const radios = await response.json();
        
        gridApi.innerHTML = ''; 
        if (!radios || radios.length === 0) {
            secaoApi.style.display = 'none';
            if (aviso) { aviso.style.display = 'flex'; aviso.querySelector('h3').textContent = "Nenhuma rádio"; aviso.querySelector('p').textContent = "Não achamos transmissões para esta região."; }
            return;
        }
        
        if (!cidadeSelecionada) tituloSecao.textContent = `Rádios de ${estadoSelecionado}`;
        const favoritos = JSON.parse(localStorage.getItem('radiosFavoritas')) || [];

        radios.forEach(radio => {
            const card = document.createElement('div');
            card.className = 'radio-card';
            const img = radio.favicon && radio.favicon !== '' ? radio.favicon : 'https://via.placeholder.com/150/333333/FFFFFF?text=Sem+Foto';
            card.style.backgroundImage = `url('${img}')`;
            
            const isFav = favoritos.some(f => f.nome === radio.name);
            const heartClass = isFav ? 'fas' : 'far';
            const heartColor = isFav ? '#ff4d4d' : 'white';
            
            const radioData = { nome: radio.name, url: radio.url_resolved, img: img, cor: '#333', estado: radio.state };

            card.innerHTML = `
                <button class="btn-tres-pontos"><i class="fas fa-ellipsis-v"></i></button>
                <button class="btn-favorito"><i class="${heartClass} fa-heart" style="color: ${heartColor};"></i></button>
                <div style="background: rgba(0,0,0,0.85); padding: 8px; position: absolute; bottom: 0; width: 100%; text-align: center;">
                    <strong style="color: white; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${radio.name}</strong>
                </div>
            `;
            
            card.querySelector('.btn-favorito').onclick = (e) => { e.stopPropagation(); toggleFavorito(radioData, e.target); };
            card.querySelector('.btn-tres-pontos').onclick = (e) => { e.stopPropagation(); localStorage.setItem('radioSelecionada', JSON.stringify(radioData)); window.parent.postMessage({ action: 'navegar', pagina: 'radio.html' }, '*'); };
            card.onclick = () => { document.querySelectorAll('.radio-card').forEach(c => c.classList.remove('tocando')); card.classList.add('tocando'); tocarRadio(radio.name, radio.url_resolved, '#333', img); };
            gridApi.appendChild(card);
        });

    } catch (e) {
        secaoApi.style.display = 'none';
        if (aviso) { aviso.style.display = 'flex'; aviso.querySelector('h3').textContent = "Erro"; aviso.querySelector('p').textContent = "O Nginx está rodando? Verifique a conexão."; }
    }
}

// ==========================================
// 4. INICIALIZAÇÃO
// ==========================================
carregarDadosUsuario();
atualizarTextoBotao();
carregarEstadosPopup();