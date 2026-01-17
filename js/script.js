const RSVP_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbys9MskVGIv2M7eBtlZlo0YasyoFESr98zczeg9EvY3RJlfnWCOOztBwDRZgLgZ1I_w/exec';
const GIFTS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw6Y2lFarXPIPL_lDa9-phqBb4CvB4rq5BloIzj4syFLhG_FFAF4fL6vuyQ091dxE4_/exec';
const FOTO_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyjw_dIGim-nLzHHaD37latM43vttb2mCfRRmMzOlZl-BmaB0vqkPOf8z4UxDTWNoeD/exec';

let itemSelecionado = null;

/* PRESENÇA */
document.getElementById('btn-presenca')
    .addEventListener('click', confirmarPresenca);

function confirmarPresenca() {
    const nome = document.getElementById('nome').value.trim();
    if (!nome) return;

    fetch(RSVP_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ nome })
    });

    document.getElementById('msg').innerText =
        `Presença confirmada, ${nome}! 🎉`;

    document.getElementById('nome').value = '';
}

/* PRESENTES */
async function carregarPresentes() {
    const loader = document.getElementById('loader-presentes');
    const container = document.getElementById('gifts');

    loader.style.display = 'block';
    container.style.display = 'none';

    const res = await fetch(GIFTS_SCRIPT_URL);
    const data = await res.json();

    data.sort((a, b) => b.Disponível.localeCompare(a.Disponível));
    container.innerHTML = '';

    data.forEach(item => {
        const indisponivel = item.Disponível === 'FALSE';
        const card = document.createElement('div');

        card.className = 'gift' + (indisponivel ? ' unavailable' : '');
        card.innerHTML = `
      <img src="${item.Imagem}">
      <div class="gift-content">
        <h3>${item.Item}</h3>
        <p>${item.Descrição}</p>
        ${indisponivel
                ? '<span class="badge">Item indisponível</span>'
                : `<div class="gift-buttons">
              <a href="${item.Link}" target="_blank">Ver na loja</a>
              <button onclick="abrirModal('${item.Item}')">Quero comprar</button>
            </div>`
            }
      </div>
    `;

        container.appendChild(card);
    });

    loader.style.display = 'none';
    container.style.display = 'grid';
}

function abrirModal(item) {
    itemSelecionado = item;
    document.getElementById('modal').style.display = 'flex';
}

function fecharModal() {
    document.getElementById('modal').style.display = 'none';
    itemSelecionado = null;
}

document.getElementById('btn-cancelar').onclick = fecharModal;
document.getElementById('btn-confirmar').onclick = confirmarReserva;

function confirmarReserva() {
    const itemConfirmado = itemSelecionado; // 🔒 guarda o nome

    fetch(GIFTS_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ item: itemConfirmado })
    }).then(() => {
        fecharModal();
        mostrarToast(`Presente "${itemConfirmado}" reservado com sucesso 💛`);
        carregarPresentes();
    });
}


/* TOAST */
function mostrarToast(texto) {
    const toast = document.getElementById('toast');
    toast.innerText = texto;
    toast.style.display = 'block';
    setTimeout(() => toast.style.display = 'none', 3000);
}

/* FOTOS */
document.getElementById('btn-foto')
    .addEventListener('click', enviarFoto);

function enviarFoto() {
    const nome = document.getElementById('foto-nome').value.trim();
    const arquivo = document.getElementById('foto-arquivo').files[0];
    const msg = document.getElementById('foto-msg');
    const btn = document.getElementById('btn-foto');

    const LIMITE_MB = 8;
    const LIMITE_BYTES = LIMITE_MB * 1024 * 1024;

    if (!nome || !arquivo) {
        msg.innerText = 'Preencha seu nome e escolha uma foto 🤳';
        return;
    }

    if (arquivo.size > LIMITE_BYTES) {
        msg.innerText = `A foto precisa ter no máximo ${LIMITE_MB}MB 📸`;
        return;
    }

    msg.innerText = 'Enviando foto… ⏳';
    btn.disabled = true;

    const reader = new FileReader();
    reader.onload = () => {
        fetch(FOTO_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({ nome, imagem: reader.result })
        })
        .then(response => {
            if (!response.ok) throw new Error('Erro no envio');
            msg.innerText = 'Foto enviada com sucesso! 🎉';
        })
        .catch(() => {
            msg.innerText = 'Erro ao enviar a foto 😢';
        })
        .finally(() => {
            btn.disabled = false;
            document.getElementById('foto-arquivo').value = '';
            document.getElementById('foto-nome').value = '';
        });
    };

    reader.readAsDataURL(arquivo);
}


/* CONTADOR */
function iniciarContador() {
    const dataEvento = new Date('2026-02-01T00:00:00');
    const el = document.getElementById('countdown');

    setInterval(() => {
        const diff = dataEvento - new Date();
        if (diff <= 0) return el.innerText = '🎉 É hoje!';

        const d = Math.floor(diff / 86400000);
        const h = Math.floor(diff / 3600000) % 24;
        const m = Math.floor(diff / 60000) % 60;

        el.innerText = `Faltam ${d} dias, ${h}h e ${m}min 🔥`;
    }, 1000);
}

carregarPresentes();
iniciarContador();

/* GALERIA - MODAL FULLSCREEN (FIX) */
const modalImagem = document.getElementById('image-modal');
const modalImg = document.getElementById('image-modal-content');
const fecharModalImg = document.getElementById('close-image-modal');

document.addEventListener('click', function (e) {
    const img = e.target.closest('.look-gallery img');
    if (!img) return;

    modalImagem.style.display = 'flex';
    modalImg.src = img.src;
    document.body.style.overflow = 'hidden';
});

function fecharModalImagem() {
    modalImagem.style.display = 'none';
    modalImg.src = '';
    document.body.style.overflow = '';
}

fecharModalImg.addEventListener('click', fecharModalImagem);

modalImagem.addEventListener('click', function (e) {
    if (e.target === modalImagem) fecharModalImagem();
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') fecharModalImagem();
});
