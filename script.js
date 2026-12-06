// Pode ja ser integrado a api.
// Por agora so interage os botoes.

document.addEventListenner("DOMContentLoaded", () => {

    //1. Lógica do Botão Play/Pause do player.
    const playBtn = document.querySelector('.play-btn');
    let isPlaying = false;

    playBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        if (isPlaying) {
            playBtn.innerHTML = '<i class="fas fa-pause"></1>';
        // PODAREI A POSIBILIDADE DE AUDIO DA API LOGO LOGO;
        // audio.play();
    } else {
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        // audio.pause();
    }
    });

    // 2. Lógica para clicar em um card e carregar no player
    // (Simulação para você ver como vai funcionar quando a API estiver pronta)
    const radioCards = document.querySelectorALL('.radio-card');

    radioCards.forEach(card => {
        card.addEventListener('click', function() {
            // Pega a imagem do card clicado
            const imgScr = this.querySelector('img').scr;

            // Atualiza a imagem do player inferior
            document.querySelector('.player-cover').scr = imgScr;

            // Aqui tera o nome da rádio da API atualizada:
            // document.querySelector('.player-text h4').innertext = nomeDaRadio;

            console.log("Rádio selecionada! Imagem atualizada.");
        });
});

// 3. Botão de Menu (Simulaçao)
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
    alert('Menu lateral será implementado aqui (como na sua 3 imagem).');
});

});