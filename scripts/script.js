const frases = [
    "A mulher mais linda do mundo existe...",
    "Está exatamente aqui agora...",
    "Lendo essa mensagem...",
    "E nesse exato momento...",
    "Ela começou a sorrir ☺️"
];

function escrever(texto, elemento, velocidade = 80) {
    return new Promise(resolve => {
        let i = 0;

        const intervalo = setInterval(() => {
            elemento.textContent += texto.charAt(i);
            i++;

            if (i >= texto.length) {
                clearInterval(intervalo);
                resolve();
            }
        }, velocidade);
    });
}

async function iniciar() {
    for (let i = 0; i < frases.length; i++) {
        const elemento = document.getElementById(`linha${i + 1}`);

        await escrever(frases[i], elemento);

        await new Promise(resolve =>
            setTimeout(resolve, 1200)
        );
    }
    document
        .querySelector(".decoracao")
        .classList.add("mostrar");
}

iniciar();