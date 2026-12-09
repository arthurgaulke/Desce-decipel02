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
// 2. HISTÓRICO E FAVORITOS
// ==========================================
// TOCAR RÁDIO VIA PROXY DO NGINX (Para contornar o HTTP)
function tocarRadio(nome, urlAudio, cor, img) {
    let linkFinal = urlAudio;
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
// 3. HISTÓRICO DE PESQUISA (BARRA DE TEXTO)
// ==========================================
const inputPesquisa = document.getElementById('inputPesquisa');
const historicoContainer = document.getElementById('historicoPesquisa');
const listaHistorico = document.getElementById('listaHistorico');

if (inputPesquisa) {
    inputPesquisa.addEventListener('click', (e) => { e.stopPropagation(); historicoContainer.classList.toggle('active'); carregarHistoricoPesquisas(); });
    document.addEventListener('click', (e) => { if (!historicoContainer.contains(e.target) && e.target !== inputPesquisa) historicoContainer.classList.remove('active'); });
}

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

// ==========================================
// 4. BUSCA DE RÁDIOS VIA NGINX
// ==========================================
async function buscarRadiosPesquisa() {
    const termo = inputPesquisa.value.trim();
    const resultadosDiv = document.getElementById('resultadosPesquisa');
    const aviso = document.getElementById('mensagemAvisoPesquisa');
    
    if (termo !== '') salvarNoHistoricoPesquisa(termo);
    historicoContainer.classList.remove('active');
    if (aviso) aviso.style.display = 'none';
    resultadosDiv.innerHTML = '<p style="color: white; width: 100%; text-align: center;">Buscando rádios...</p>';

    // CONEXÃO VIA NGINX (Evita erro de CORS)
    let apiUrl = `https://de1.api.radio-browser.info/json/station/search?limite=30&countrycode=BR&hidebroken=true`;
    if (termo) apiUrl += `&name=${encodeURIComponent(termo)}`;

    try {
        const response = await fetch(apiUrl);
        const radios = await response.json();
        
        resultadosDiv.innerHTML = ''; 
        if (!radios || radios.length === 0) {
            if (aviso) {
                aviso.style.display = 'block';
                aviso.textContent = "Nenhuma rádio encontrada com esse nome. Tente buscar outro!";
            }
            return;
        }

        const favoritos = JSON.parse(localStorage.getItem('radiosFavoritas')) || [];

        radios.forEach(radio => {
            const card = document.createElement('div');
            card.className = 'radio-card';
            const imgRadio = radio.favicon && radio.favicon !== '' ? radio.favicon : 'https://via.placeholder.com/150/333333/FFFFFF?text=Sem+Foto';
            card.style.backgroundImage = `url('${imgRadio}')`;
            
            const isFav = favoritos.some(f => f.nome === radio.name);
            const heartClass = isFav ? 'fas' : 'far';
            const heartColor = isFav ? '#ff4d4d' : 'white';
            
            const radioData = { nome: radio.name, url: radio.url_resolved, img: imgRadio, cor: '#333', estado: radio.state };

            card.innerHTML = `
                <button class="btn-tres-pontos"><i class="fas fa-ellipsis-v"></i></button>
                <button class="btn-favorito"><i class="${heartClass} fa-heart" style="color: ${heartColor};"></i></button>
                <div style="background: rgba(0,0,0,0.85); padding: 8px; position: absolute; bottom: 0; width: 100%; text-align: center; border-radius: 0 0 12px 12px;">
                    <strong style="color: white; display: block; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${radio.name}</strong>
                    <span style="color: #ccc; font-size: 11px;">${radio.state || 'Brasil'}</span>
                </div>
            `;

            card.querySelector('.btn-favorito').onclick = (e) => {
                e.stopPropagation();
                toggleFavorito(radioData, e.target);
            };

            card.querySelector('.btn-tres-pontos').onclick = (e) => {
                e.stopPropagation();
                localStorage.setItem('radioSelecionada', JSON.stringify(radioData));
                window.parent.postMessage({ action: 'navegar', pagina: 'radio.html' }, '*');
            };
            
            card.onclick = () => {
                document.querySelectorAll('.radio-card').forEach(c => c.classList.remove('tocando'));
                card.classList.add('tocando');
                tocarRadio(radio.name, radio.url_resolved, '#333', imgRadio);
            };
            resultadosDiv.appendChild(card);
        });

    } catch (error) {
        console.error("Erro na busca:", error);
        resultadosDiv.innerHTML = '<p style="color: #ff4d4d; width: 100%; text-align: center; font-size: 18px; font-weight: bold;">Erro de conexão com o servidor de rádios.</p>';
    }
}

// ==========================================
// 5. INICIALIZAÇÃO
// ==========================================
carregarDadosUsuario();