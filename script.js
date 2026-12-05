/* ===== 1. DADOS (depois voce pode trocar por uma API) ===== */
const ESTADOS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

const radios = [
    { nome: "Rádio Rock", genero: "Rock", regiao: "SP" },
    { nome: "Rádio Jazz", genero: "Jazz", regiao: "SP" },
    { nome: "Rap Nacional", genero: "Rap . Racionais MC", regiao: "SP" },
    { nome: "Sertanejo FM", genero: "Sertanejo", regiao: "GO" },
    { nome: "Samba Carioca", genero: "Samba", regiao: "RJ" },
    { nome: "Baião Online", genero: "Forró", regiaO: "PE" }
];

let regiaoAtual = "SP";

/* ===== 2. ATALHOS PARA ELEMENTOS ===== */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* ===== 3. NAVEGAÇÃO ENTRE TELAS ===== */ 
funtion mostrarTela(nome) {
    $$(". tela").forEach((t) => t.classList.remove("ativa"));
    $("#tela" + nome) .classList.add("ativa");
    $$(".menu-inferior button").forEach((b) =>
        b.classList.toggle("ativo", b.dataset.tela === nome))
    $("#btnVoltar").hidden = nome === "home" && !$("#busca").value;
}
$$(".menu-inferior button").forEach((botao) => {
    botao.addEventListener
    $("#busca").value = "";
    mostrarTela(botao.dataset.tela);
    renderRadios();
});

/*==== 4. LISTA E BUSCA DE RÁDIOS ==== */
function renderRadios() {
    const termo = $("#busca").value.trim().tolowerCase();
    const filtradas = radios.filter((r) =>
        r.regiao === regiaoAtual &&
        (r.nome + " " + r.genero).toLowerCase().includes(termo));

    $("#resultadoInfo"). textContent = termo
        ? `${filtradas.length} resultados(s) para "${$("#busca").value}`
        : `Radios em ${regiaoAtual}`;

    $("#listaRadios").innerHTML = filtradas.length
      ? filtradas.map((r) =>
            <li>
                <div><div class="nome">${r.nome}</div><div class="genero"></div>${r.genero}</div>
            </li>).join("")
}  
$("#busca").addEventListener("input", () => {
    renderRadios();
    $("#btnVoltar").hidden = !$("#busca").value;
});

/* ==== 5. MODAL DE REGIÕES ==== */
funtion renderEstados() {
    const termo = $("#buscaRegiao").value.trim().toloweCase();
    $("#listaEstados").innerHTML = ESTADOS
    
}