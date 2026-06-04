const difficulties = {
    easy:  { 
        pairs: 6, 
        grid: [4, 3] 
    },
    medium: { 
        pairs: 10, 
        grid: [5, 4] 
    },
    hard: { 
        pairs: 15, 
        grid: [6, 5] 
    }
};

let cards = [];
let flipped = [];
let matched = 0, pairs = 0, mistakes = 0, timer = 0, interval = null, difficulty = '';
let ranking = JSON.parse(localStorage.getItem('@memory-game:ranking')) ?? {
    easy: [],
    medium: [],
    hard: []
};

function startGame(diff) {
    difficulty = diff;
    const setup = difficulties[diff];
    pairs = setup.pairs; 
    matched = 0; 
    mistakes = 0; 
    timer = 0; 
    flipped = [];

    cards = generateCards(setup.pairs);
    document.getElementById('menu').style.display = 'none';
    document.getElementById('scoreboard').style.display = 'none';
    document.getElementById('game').style.display = 'block';
    document.getElementById('time').innerText = timer;
    document.getElementById('mistakes').innerText = mistakes;
    document.getElementById('cardboard').style.gridTemplateColumns = `repeat(${setup.grid[0]}, 80px)`;
    document.getElementById('cardboard').style.gridTemplateRows = `repeat(${setup.grid[1]}, 100px)`;

    renderBoard();
    interval = setInterval(() => {
        timer += 0.1;
        document.getElementById('time').innerText = timer.toFixed(1);
    }, 100);
}

function generateCards(numPairs) {
    let items = [];
    for(let i = 1; i <= numPairs; i++) {
        items.push(i); 
        items.push(i);
    }

    // Fisher-Yates shuffle
    for(let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }

    return items.map(n => ({
        value: n, 
        flipped: false, 
        matched: false
    }));
}

function renderBoard() {
    const tab = document.getElementById('cardboard');
    tab.innerHTML = '';
    cards.forEach((card, idx) => {
        const el = document.createElement('div');
        el.className = 'card' + (card.flipped || card.matched ? ' flipped' : '');
        el.innerHTML = `
            <div class="front">${card.value}</div>
            <div class="back">?</div>
        `;
        el.onclick = () => flip(idx);
        if(card.matched) {
            el.classList.add('matched');
        }

        tab.appendChild(el);
    });
}

function flip(idx) {
    if(cards[idx].flipped || cards[idx].matched || flipped.length === 2) return;

    cards[idx].flipped = true;
    flipped.push(idx);
    renderBoard();

    if(flipped.length === 2) {
        const [a, b] = flipped;
        if(cards[a].value === cards[b].value) {
            cards[a].matched = cards[b].matched = true;
            matched++;
            flipped = [];

            if(matched === pairs) {
                setTimeout(endGame, 500);
            }
        } else {
            mistakes++;
            document.getElementById('mistakes').innerText = mistakes;
            setTimeout(() => {
                cards[a].flipped = cards[b].flipped = false;
                flipped = [];
                renderBoard();
            }, 800);
        }
    }
}

function endGame() {
    clearInterval(interval);
    let pontuacao = Math.max(1000 - (timer * 5 + mistakes * 20), 0);

    ranking[difficulty].push({
        p: parseFloat(pontuacao.toFixed(0)), 
        t: parseFloat(timer.toFixed(1)), 
        e: mistakes
    });
    ranking[difficulty].sort((a, b) => b.p - a.p); 
    ranking[difficulty] = ranking[difficulty].slice(0, 10);

    localStorage.setItem('@memory-game:ranking', JSON.stringify(ranking));
    displayRanking();
}

function displayRanking() {
    document.getElementById('game').style.display = 'none';
    document.getElementById('scoreboard').style.display = 'block';

    let rankingHtml = '';
    ranking[difficulty].forEach((r, i) => rankingHtml += `
        <tr>
            <td>#${i + 1}</td>
            <td>${r.p}</td>
            <td>${r.t}s</td>
            <td>${r.e}</td>
        </tr>
    `);

    document.getElementById('ranking').innerHTML = `
        <thead>
            <tr>
                <th colspan="4">${difficulty.toUpperCase()}</th>
            </tr>
        </thead>
        <thead>
            <tr>
                <th>Posição</th>
                <th>Pontos</th>
                <th>Tempo</th>
                <th>Erros</th>
            </tr>
        </thead>
        <tbody>
            ${rankingHtml}
        </tbody>
    `;
}

function restart() {
    document.getElementById('scoreboard').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
}

function giveup() {
    clearInterval(interval);
    document.getElementById('game').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
}