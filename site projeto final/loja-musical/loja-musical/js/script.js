const produtos = [
    { id: 1, nome: 'Violão', preco: 450, categoria: 'Cordas', imagem: 'violao.jpg' },
    { id: 2, nome: 'Guitarra', preco: 850, categoria: 'Cordas', imagem: 'guitarra.jpg' },
    { id: 3, nome: 'Baixo', preco: 950, categoria: 'Cordas', imagem: 'baixo.jpg' },
    { id: 4, nome: 'Teclado', preco: 700, categoria: 'Teclas', imagem: 'teclado.jpg' },
    { id: 5, nome: 'Bateria', preco: 1500, categoria: 'Percussão', imagem: 'bateria.jpg' },
    { id: 6, nome: 'Pandeiro', preco: 80, categoria: 'Percussão', imagem: 'pandeiro.jpg' }
];

let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function moeda(valor) {
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function mostrarProdutos() {
    const lista = document.getElementById('lista-produtos');
    const busca = document.getElementById('busca').value.toLowerCase();
    const categoria = document.getElementById('categoria').value;
    lista.innerHTML = '';

    for (const produto of produtos) {
        if (produto.nome.toLowerCase().includes(busca) &&
            (categoria === 'todos' || produto.categoria === categoria)) {
            lista.innerHTML += `
                <div class="produto">
                    <img src="img/${produto.imagem}" alt="${produto.nome}" width="130">
                    <h3>${produto.nome}</h3>
                    <p>Categoria: ${produto.categoria}</p>
                    <p>${moeda(produto.preco)}</p>
                    <button onclick="adicionar(${produto.id})">Adicionar ao carrinho</button>
                </div>`;
        }
    }
    if (lista.innerHTML === '') {
        lista.innerHTML = '<p>Nenhum produto encontrado.</p>';
    }
}

function adicionar(id) {
    const item = carrinho.find(item => item.id === id);
    if (item) {
        item.quantidade++;
    } else {
        carrinho.push({ id: id, quantidade: 1 });
    }
    salvarCarrinho();
    alert('Produto adicionado ao carrinho!');
}

function remover(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    salvarCarrinho();
    mostrarCarrinho();
}

function alterarQuantidade(id, quantidade) {
    quantidade = Number(quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) {
        alert('Informe uma quantidade inteira maior que zero.');
        mostrarCarrinho();
        return;
    }
    const item = carrinho.find(item => item.id === id);
    item.quantidade = quantidade;
    salvarCarrinho();
    mostrarCarrinho();
}

function mostrarCarrinho() {
    const lista = document.getElementById('itens-carrinho');
    if (carrinho.length === 0) {
        lista.innerHTML = '<p>Seu carrinho está vazio.</p>';
    } else {
        let tabela = '<table><thead><tr><th>Produto</th><th>Preço</th><th>Quantidade</th><th>Total</th><th>Ação</th></tr></thead><tbody>';
        for (const item of carrinho) {
            const produto = produtos.find(produto => produto.id === item.id);
            tabela += `
                <tr>
                    <td>${produto.nome}</td>
                    <td>${moeda(produto.preco)}</td>
                    <td><input type="number" min="1" value="${item.quantidade}" aria-label="Quantidade de ${produto.nome}" onchange="alterarQuantidade(${item.id}, this.value)"></td>
                    <td>${moeda(produto.preco * item.quantidade)}</td>
                    <td><button onclick="remover(${item.id})">Remover</button></td>
                </tr>`;
        }
        lista.innerHTML = tabela + '</tbody></table>';
    }
    mostrarResumo();
}

function mostrarResumo() {
    let subtotal = 0;
    for (const item of carrinho) {
        const produto = produtos.find(produto => produto.id === item.id);
        subtotal += produto.preco * item.quantidade;
    }
    let frete = 0;
    let desconto = 0;
    if (subtotal > 0) {
        frete = 30;
    }
    if (subtotal >= 1000) {
        desconto = subtotal * 0.10;
    }
    const total = subtotal + frete - desconto;
    document.getElementById('resumo').innerHTML = `
        <p>Subtotal: ${moeda(subtotal)}</p>
        <p>Frete: ${moeda(frete)}</p>
        <p>Desconto (10% a partir de R$ 1.000): ${moeda(desconto)}</p>
        <p><strong>Total: ${moeda(total)}</strong></p>`;
}

function finalizarCompra(evento) {
    evento.preventDefault();
    const nome = document.getElementById('nome');
    const email = document.getElementById('email');
    const endereco = document.getElementById('endereco');
    const pagamento = document.getElementById('pagamento');
    const mensagem = document.getElementById('mensagem');
    mensagem.style.color = 'red';

    if (carrinho.length === 0) {
        mensagem.textContent = 'Adicione produtos ao carrinho antes de finalizar.';
    } else if (nome.value.trim().length < 3) {
        mensagem.textContent = 'Informe seu nome completo.';
    } else if (!email.checkValidity()) {
        mensagem.textContent = 'Informe um e-mail válido.';
    } else if (endereco.value.trim().length < 5) {
        mensagem.textContent = 'Informe um endereço válido.';
    } else if (pagamento.value === '') {
        mensagem.textContent = 'Selecione a forma de pagamento.';
    } else {
        mensagem.style.color = 'green';
        mensagem.textContent = 'Pedido simulado com sucesso! Obrigado, ' + nome.value.trim() + '.';
        carrinho = [];
        salvarCarrinho();
        evento.target.reset();
        mostrarResumo();
    }
}

if (document.getElementById('lista-produtos')) {
    mostrarProdutos();
    document.getElementById('busca').addEventListener('input', mostrarProdutos);
    document.getElementById('categoria').addEventListener('change', mostrarProdutos);
}

if (document.getElementById('itens-carrinho')) {
    mostrarCarrinho();
}

if (document.getElementById('form-compra')) {
    mostrarResumo();
    document.getElementById('form-compra').addEventListener('submit', finalizarCompra);
}
