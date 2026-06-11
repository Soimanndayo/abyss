// --- 設定データ ---
const gachaPool = [
    { rarity: 'SSR', text: '製作者はまだ童貞', weight: 5 },
    { rarity: 'SR', text: '藁人形の呪いは実はBeRealでも代用できる', weight: 20 },
    { rarity: 'N', text: 'パンの耳は実は人間の一部', weight: 37.5 },
    { rarity: 'N', text: 'AIは実は全部人が手書き', weight: 37.5 }
];

// --- 音楽制御 ---
const audio = document.getElementById('abyss-audio');
const musicToggle = document.getElementById('music-toggle');
const statusDot = document.querySelector('.status-dot');

musicToggle.addEventListener('click', () => {
    if (audio.paused) {
        audio.play().catch(e => {
            console.error("Audio play failed:", e);
            alert("ブラウザの制限により再生できませんでした。");
        });
        musicToggle.innerText = "音楽を止める";
        statusDot.classList.add('playing');
    } else {
        audio.pause();
        musicToggle.innerText = "音楽を奏でる";
        statusDot.classList.remove('playing');
    }
});

// --- ガチャロジック ---
const gachaBtn = document.getElementById('gacha-btn');
const gachaResult = document.getElementById('gacha-result');
const jackpotDisplay = document.getElementById('jackpot-display');

checkLimit();

gachaBtn.addEventListener('click', () => {
    // 音楽が止まっていれば静かに再生を開始する
    if(audio.paused) {
        audio.play();
        musicToggle.innerText = "音楽を止める";
        statusDot.classList.add('playing');
    }

    let roll = Math.random() * 100;
    let sum = 0;
    let selected = gachaPool[0];

    for (let item of gachaPool) {
        sum += item.weight;
        if (roll <= sum) {
            selected = item;
            break;
        }
    }

    localStorage.setItem('abyss_last_date', new Date().toDateString());
    gachaBtn.disabled = true;
    gachaBtn.innerText = "本日の真実は汲み尽くされました";

    showGachaEffect(selected);
});

function showGachaEffect(item) {
    gachaResult.classList.add('hidden');
    jackpotDisplay.classList.add('hidden');
    document.body.classList.remove('ssr-active');

    if (item.rarity === 'SSR') {
        jackpotDisplay.classList.remove('hidden');
        document.body.classList.add('ssr-active');
    }

    setTimeout(() => {
        document.getElementById('rarity-badge').innerText = `${item.rarity}`;
        document.getElementById('rarity-badge').className = `rarity-${item.rarity}`;
        document.getElementById('result-text').innerText = item.text;
        gachaResult.classList.remove('hidden');

        document.getElementById('gacha-share').onclick = () => {
            const shareText = `深淵の底で【${item.rarity}】に触れました。\n「${item.text}」\n#深淵ドットコム`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(window.location.href)}`);
        };
    }, item.rarity === 'SSR' ? 2500 : 800); // SSRはオーロラを少し眺めさせてから結果を出す
}

function checkLimit() {
    const last = localStorage.getItem('abyss_last_date');
    if (last === new Date().toDateString()) {
        gachaBtn.disabled = true;
        gachaBtn.innerText = "本日の真実は汲み尽くされました";
    }
}

// --- じゃんけんロジック ---
function playJanken(playerChoice) {
    const hands = ['rock', 'scissors', 'paper'];
    const displayMap = { 'rock': 'グー', 'scissors': 'チョキ', 'paper': 'パー' };
    const aiChoice = hands[Math.floor(Math.random() * 3)];
    
    const opponentEl = document.getElementById('opponent-hand');
    const statusEl = document.getElementById('janken-status');
    
    // 一瞬「？」を見せてから結果を出す演出
    opponentEl.innerText = "？";
    opponentEl.style.opacity = "0.5";
    statusEl.innerText = "深淵が選択しています...";
    
    setTimeout(() => {
        opponentEl.innerText = displayMap[aiChoice];
        opponentEl.style.opacity = "1";

        if (playerChoice === aiChoice) {
            statusEl.innerText = "引き分け。静寂が続きます。";
            statusEl.style.color = "var(--text-muted)";
        } else if (
            (playerChoice === 'rock' && aiChoice === 'scissors') ||
            (playerChoice === 'scissors' && aiChoice === 'paper') ||
            (playerChoice === 'paper' && aiChoice === 'rock')
        ) {
            statusEl.innerText = "あなたの勝利。光が差し込みました。";
            statusEl.style.color = "#fff";
        } else {
            statusEl.innerText = "あなたの敗北。深く沈みゆきます。";
            statusEl.style.color = "#ff6699";
        }
    }, 600);
}

// --- コピー機能 ---
function copyWallet() {
    const address = document.getElementById('btc-address').innerText;
    navigator.clipboard.writeText(address).then(() => {
        alert("アドレスをコピーしました。ご支援に感謝します。");
    }).catch(err => {
        console.error('Copy failed', err);
    });
}