const TEMPO_POR_LETRA = 80;
const PAUSA_ENTRE_FRASES = 1200;
const QUANTIDADE_DE_PETALAS = 18;

// Uma camada por frase, do miolo para fora.
const CAMADAS = [
    { petalas: 3, altura: 46, largura: 34, fechada: 0.7 },
    { petalas: 5, altura: 80, largura: 48, fechada: 0.5 },
    { petalas: 5, altura: 112, largura: 66, fechada: 0.42 },
    { petalas: 6, altura: 142, largura: 76, fechada: 0.35 },
    { petalas: 7, altura: 170, largura: 84, fechada: 0.3 }
];

const frases = [...document.querySelectorAll(".mensagem p")];
const textos = frases.map(frase => frase.textContent);
const rosa = document.querySelector(".rosa");
const botao = document.querySelector("#repetir");
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

const esperar = tempo => new Promise(resolve => setTimeout(resolve, tempo));
const sortear = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);

function criarElementoSvg(nome, atributos) {
    const elemento = document.createElementNS("http://www.w3.org/2000/svg", nome);
    Object.entries(atributos).forEach(([chave, valor]) => elemento.setAttribute(chave, valor));
    return elemento;
}

function desenharRosa() {
    const grupo = document.querySelector("#petalas");

    const camadas = CAMADAS.map(({ petalas, altura: a, largura: l, fechada }, indice) => {
        const camada = criarElementoSvg("g", { class: "camada", style: `--fechada: ${fechada}` });
        const desenho = `M0 0 C ${-l * 1.2} ${-a * 0.35}, ${-l} ${-a * 1.05}, 0 ${-a * 0.94} C ${l} ${-a * 1.05}, ${l * 1.2} ${-a * 0.35}, 0 0 Z`;

        for (let i = 0; i < petalas; i++) {
            const angulo = (360 / petalas) * i + indice * 27;
            const posicao = criarElementoSvg("g", { transform: `rotate(${angulo})` });
            posicao.append(criarElementoSvg("path", { d: desenho, style: `--ordem: ${i}` }));
            camada.append(posicao);
        }

        return camada;
    });

    // As camadas de fora entram primeiro para ficarem atrás do miolo.
    grupo.append(...[...camadas].reverse());
    return camadas;
}

function mostrarAte(frase, texto, quantidade) {
    const letras = Array.from(texto);
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    const falta = document.createElement("span");
    falta.className = "falta";
    falta.textContent = letras.slice(quantidade).join("");
    frase.replaceChildren(letras.slice(0, quantidade).join(""), cursor, falta);
}

async function escrever(frase, texto) {
    const total = Array.from(texto).length;

    frases.forEach(outra => outra.classList.toggle("escrevendo", outra === frase));

    for (let i = 1; i <= total; i++) {
        mostrarAte(frase, texto, i);
        await esperar(TEMPO_POR_LETRA);
    }
}

function soltarPetalas() {
    for (let i = 0; i < QUANTIDADE_DE_PETALAS; i++) {
        const petala = document.createElement("span");
        petala.className = "petala-caindo";
        petala.style.setProperty("--x", `${sortear(0, 96)}vw`);
        petala.style.setProperty("--tamanho", `${sortear(12, 24)}px`);
        petala.style.setProperty("--desvio", `${sortear(-90, 90)}px`);
        petala.style.setProperty("--giro", `${sortear(-540, 540)}deg`);
        petala.style.setProperty("--duracao", `${sortear(5, 9)}s`);
        petala.style.setProperty("--atraso", `${sortear(0, 3)}s`);
        petala.addEventListener("animationend", () => petala.remove());
        document.body.append(petala);
    }
}

async function contar(camadas) {
    document.body.classList.remove("terminou");
    camadas.forEach(camada => camada.classList.remove("aberta"));
    rosa.dataset.etapa = 0;
    frases.forEach((frase, i) => mostrarAte(frase, textos[i], 0));
    await esperar(PAUSA_ENTRE_FRASES);

    for (let i = 0; i < frases.length; i++) {
        camadas[i].classList.add("aberta");
        rosa.dataset.etapa = i + 1;
        await escrever(frases[i], textos[i]);
        await esperar(PAUSA_ENTRE_FRASES);
    }

    frases.at(-1).classList.remove("escrevendo");

    if (!semMovimento) {
        soltarPetalas();
    }

    document.body.classList.add("terminou");
}

const camadas = desenharRosa();

botao.addEventListener("click", () => contar(camadas));
contar(camadas);
