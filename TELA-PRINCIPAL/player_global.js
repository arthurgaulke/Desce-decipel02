const audio = document.getElementById('audioGlobal');
const playBtn = document.getElementById('btnPlayerPlay');
const playerCover = document.getElementById('playerCover');
const playerNome = document.getElementById('playerNome');
const playerStatus = document.getElementById('playerStatus');
const playerVisualizer = document.getElementById('playerVisualizer');

let isPlaying = false;
let radioAtual = null;

// ==========================================
// 1. ESCUTA AS MENSAGENS DO SITE (IFRAME)
// ==========================================
window.addEventListener('message', function(event) {
    // Quando o usuário clica em uma rádio para tocar
    if (event.data.action === 'play') {
        let url = event.data.url;
        
        // Contorna o bloqueio de áudio HTTP
        if (url.startsWith('http://')) {
            url = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
        }
        
        audio.src = url;
        radioAtual = event.data.nome;

        // Salva no histórico de ouvidas
        salvarNoHistoricoGlobal(event.data.nome, event.data.url, event.data.cor, event.data.img);

        audio.play().then(() => {
            isPlaying = true;
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            playerVisualizer.style.display = 'block';
            playerNome.textContent = event.data.nome;
            playerCover.style.backgroundColor = event.data.cor || '#333';
            playerStatus.textContent = 'Ao Vivo';
        }).catch(e => {
            alert("Servidor da rádio offline ou link indisponível.");
            playerStatus.textContent = 'Offline';
        });
    }

    // Quando o site pede para trocar de página (Pesquisa, Rádio, Voltar)
    if (event.data.action === 'navegar') {
        document.getElementById('iframeConteudo').src = `site/${event.data.pagina}`;
    }
});

// ==========================================
// 2. BOTÃO DE PLAY/PAUSE GLOBAL
// ==========================================
playBtn.addEventListener('click', () => {
    if (!radioAtual && !audio.src) { 
        alert("Selecione uma rádio primeiro!"); 
        return; 
    }
    
    if (isPlaying) {
        audio.pause();
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        playerVisualizer.style.display = 'none';
        playerStatus.textContent = 'Pausado';
        isPlaying = false;
    } else {
        audio.play().then(() => {
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            playerVisualizer.style.display = 'block';
            playerStatus.textContent = 'Ao Vivo';
            isPlaying = true;
        }).catch(e => {
            alert("Erro ao retomar o áudio.");
        });
    }
});

// ==========================================
// 3. SALVAR NO HISTÓRICO (ÚLTIMAS 10 RÁDIOS)
// ==========================================
function salvarNoHistoricoGlobal(nome, url, cor, img) {
    let historico = JSON.parse(localStorage.getItem('historicoOuvidas')) || [];
    
    // Remove a rádio se ela já estiver no histórico (para não duplicar)
    historico = historico.filter(radio => radio.nome !== nome);
    
    // Adiciona a rádio no final (topo da lista)
    historico.push({ nome: nome, url: url, cor: cor, img: img });
    
    // Mantém apenas as últimas 10 rádios
    if (historico.length > 10) historico.shift();
    
    localStorage.setItem('historicoOuvidas', JSON.stringify(historico));
}

// ==========================================
// 4. MANTÉM A RÁDIO CARREGADA AO MUDAR DE PÁGINA
// ==========================================
window.addEventListener('load', () => {
    // Pega a rádio que estava tocando antes da página recarregar
    const radioSalva = localStorage.getItem('radioTocando');
    
    if (radioSalva) {
        const radio = JSON.parse(radioSalva);
        
        // Preenche o player visualmente
        playerNome.textContent = radio.nome;
        playerCover.style.backgroundColor = radio.cor || '#333';
        playerStatus.textContent = 'Clique no Play para ouvir'; // Avisa o usuário
        
        // Prepara o link do áudio (mas não toca automaticamente por segurança do navegador)
        let url = radio.url;
        if (url.startsWith('http://')) {
            url = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
        }
        audio.src = url;
        radioAtual = radio.nome;
    }
});