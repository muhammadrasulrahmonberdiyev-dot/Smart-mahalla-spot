// ============================================================
//  SMART MAHALLA SPORT — script.js (full feature update)
// ============================================================

// ======= NAVBAR =======
const menuBtn = document.getElementById('menuBtn');
const navbarMenu = document.getElementById('navbarMenu');
menuBtn.addEventListener('click', () => {
    navbarMenu.classList.toggle('open');
    menuBtn.classList.toggle('open');
});
document.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => { if (window.innerWidth < 770) navbarMenu.classList.remove('open'); });
});

// ======= SCROLL ACTIVE NAV =======
window.addEventListener('scroll', () => {
    let scrollPos = window.scrollY + 80;
    const links = document.querySelectorAll('.nav__link');
    links.forEach(lnk => lnk.classList.remove('active'));
    document.querySelectorAll('section').forEach(sec => {
        if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
            let id = sec.getAttribute('id');
            links.forEach(lnk => { if (lnk.getAttribute('href') === '#' + id) lnk.classList.add('active'); });
        }
    });
});

// ======= SMOOTH SCROLL =======
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
        const target = document.querySelector(this.hash);
        if (target) { e.preventDefault(); window.scrollTo({ top: target.offsetTop - 65, behavior: 'smooth' }); }
    });
});

// ======= STATS ANIMATION =======
function animateNumber(el, end) {
    let start = 0;
    const inc = Math.ceil(end / 47);
    function step() { start += inc; if (start > end) start = end; el.textContent = start; if (start < end) requestAnimationFrame(step); }
    step();
}
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            document.querySelectorAll('[data-animate-number]').forEach(stat => {
                if (!stat.classList.contains('animated')) { animateNumber(stat, parseInt(stat.dataset.animateNumber)); stat.classList.add('animated'); }
            });
            observer.disconnect();
        }
    });
}, { threshold: .46 });
const analyticsBlock = document.querySelector('.analytics__block');
if (analyticsBlock) observer.observe(analyticsBlock);

// ======= PARTNERS CAROUSEL =======
const partnersCarousel = document.getElementById('partnersCarousel');
if (partnersCarousel) {
    let scrollAmount = 0;
    setInterval(() => {
        scrollAmount += 1;
        if (scrollAmount > partnersCarousel.scrollWidth - partnersCarousel.offsetWidth) scrollAmount = 0;
        partnersCarousel.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    }, 54);
}

// ======= TESTIMONIALS =======
const testimonialCarousel = document.getElementById('testimonialCarousel');
if (testimonialCarousel) {
    let shift = 0, max = testimonialCarousel.scrollWidth - testimonialCarousel.offsetWidth;
    setInterval(() => { shift += 355; if (shift > max) shift = 0; testimonialCarousel.scrollTo({ left: shift, behavior: 'smooth' }); }, 4000);
    let pointerStart = null;
    testimonialCarousel.addEventListener('pointerdown', e => pointerStart = e.clientX);
    testimonialCarousel.addEventListener('pointerup', e => {
        if (pointerStart !== null) {
            if (e.clientX - pointerStart < -30) testimonialCarousel.scrollBy({ left: 340, behavior: 'smooth' });
            else if (e.clientX - pointerStart > 30) testimonialCarousel.scrollBy({ left: -340, behavior: 'smooth' });
            pointerStart = null;
        }
    });
}

// ======= CONTACT FORM =======
const form = document.getElementById('contactForm'), formStatus = document.getElementById('formStatus');
if (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        let valid = true;
        ['contactName', 'contactEmail', 'contactMsg'].forEach(id => {
            const input = document.getElementById(id), err = input.nextElementSibling;
            if (!input.value.trim() || (id === 'contactEmail' && !/^\S+@\S+\.\S+$/.test(input.value))) {
                err.textContent = id === 'contactEmail' ? "Email xato." : "Maydon to'ldirilishi shart.";
                err.style.display = 'block'; input.style.borderColor = '#e62440'; valid = false;
            } else { err.textContent = ''; err.style.display = 'none'; input.style.borderColor = '#21c29b'; }
        });
        if (valid) {
            formStatus.textContent = "Xabaringiz muvaffaqiyatli yuborildi!";
            formStatus.style.color = "#21c29b"; form.reset();
            setTimeout(() => formStatus.textContent = '', 4000);
        } else { formStatus.textContent = "Iltimos, barcha maydonlarni to'g'ri to'ldiring."; formStatus.style.color = "#e62440"; }
    });
}

// ============================================================
//  COIN SYSTEM
// ============================================================
let coins = parseInt(localStorage.getItem('sms_coins') || '250');

function saveCoins() {
    localStorage.setItem('sms_coins', coins);
    updateCoinDisplays();
}

function updateCoinDisplays() {
    const displays = ['coinDisplay', 'headerCoinDisplay', 'shopCoinBalance', 'playerCoinsDisplay'];
    displays.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = coins;
    });
}

function addCoins(amount, reason) {
    coins += amount;
    saveCoins();
    showToast(`🪙 +${amount} Coin — ${reason}`);
    animateCoinWidget();
}

function spendCoins(amount) {
    if (coins < amount) { showToast('❌ Coin yetarli emas!'); return false; }
    coins -= amount;
    saveCoins();
    return true;
}

function animateCoinWidget() {
    const widget = document.getElementById('coinWidget');
    widget.style.transform = 'scale(1.15)';
    setTimeout(() => widget.style.transform = 'scale(1)', 300);
}

function scrollToShop() {
    const shop = document.getElementById('shop');
    if (shop) window.scrollTo({ top: shop.offsetTop - 65, behavior: 'smooth' });
}

function earnFreeCoins() {
    addCoins(100, 'Bepul bonus olindi!');
}

// ======= TOAST =======
function showToast(msg, duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
}

// ============================================================
//  LEAFLET MAP — LOCATION SECTION
// ============================================================

const MAHALLA_DATA = [
    { name: 'Yunusobod Mahallasi', city: 'Toshkent', sport: 'futbol', lat: 41.3275, lng: 69.3317, count: 320 },
    { name: 'Mirzo Ulug\'bek Sport', city: 'Toshkent', sport: 'basketball', lat: 41.3420, lng: 69.2890, count: 210 },
    { name: 'Chilonzor Mahallasi', city: 'Toshkent', sport: 'boxing', lat: 41.2891, lng: 69.2157, count: 185 },
    { name: 'Sergeli Sport Markazi', city: 'Toshkent', sport: 'futbol', lat: 41.2312, lng: 69.2490, count: 140 },
    { name: 'Samarkand Registon', city: 'Samarkand', sport: 'tennis', lat: 39.6542, lng: 66.9597, count: 260 },
    { name: 'Bukhara Sport Klubi', city: 'Bukhara', sport: 'futbol', lat: 39.7747, lng: 64.4286, count: 190 },
    { name: 'Namangan Mahallasi', city: 'Namangan', sport: 'boxing', lat: 41.0011, lng: 71.6726, count: 220 },
    { name: 'Andijon Sport Markazi', city: 'Andijon', sport: 'basketball', lat: 40.7829, lng: 72.3439, count: 175 },
    { name: 'Farg\'ona Mahallasi', city: 'Farg\'ona', sport: 'futbol', lat: 40.3864, lng: 71.7864, count: 230 },
    { name: 'Qashqadaryo Sport', city: 'Qarshi', sport: 'tennis', lat: 38.8610, lng: 65.7897, count: 120 },
    { name: 'Xorazm Milliy Sport', city: 'Urganch', sport: 'futbol', lat: 41.5511, lng: 60.6411, count: 145 },
    { name: 'Navoiy Sport Klubi', city: 'Navoiy', sport: 'basketball', lat: 40.0847, lng: 65.3792, count: 110 },
    { name: 'Jizzax Mahallasi', city: 'Jizzax', sport: 'boxing', lat: 40.1167, lng: 67.8667, count: 98 },
    { name: 'Surxondaryo Sport', city: 'Termiz', sport: 'futbol', lat: 37.2242, lng: 67.2783, count: 130 },
    { name: 'Sirdaryo Sport Markazi', city: 'Guliston', sport: 'tennis', lat: 40.4897, lng: 68.7786, count: 88 },
];

const SPORT_ICONS = {
    futbol: '⚽', basketball: '🏀', boxing: '🥊', tennis: '🎾'
};
const SPORT_COLORS = {
    futbol: '#21c29b', basketball: '#e87e04', boxing: '#e63946', tennis: '#8338ec'
};

let leafletMap = null;
let allMarkers = [];
let currentFilter = 'all';

function initMap() {
    leafletMap = L.map('mainMap').setView([41.0, 68.0], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(leafletMap);

    renderMapMarkers('all');
    renderLocationList('all');
}

function renderMapMarkers(filter) {
    allMarkers.forEach(m => leafletMap.removeLayer(m));
    allMarkers = [];

    const filtered = filter === 'all' ? MAHALLA_DATA : MAHALLA_DATA.filter(m => m.sport === filter);
    filtered.forEach(mahalla => {
        const color = SPORT_COLORS[mahalla.sport] || '#295ad9';
        const icon = L.divIcon({
            className: '',
            html: `<div style="
                background:${color};
                border:3px solid #fff;
                border-radius:50%;
                width:36px;height:36px;
                display:flex;align-items:center;justify-content:center;
                font-size:18px;
                box-shadow:0 2px 10px rgba(0,0,0,.25);
                cursor:pointer;
            ">${SPORT_ICONS[mahalla.sport]}</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
        });

        const marker = L.marker([mahalla.lat, mahalla.lng], { icon })
            .addTo(leafletMap)
            .bindPopup(`
                <div style="font-family:Montserrat,sans-serif;min-width:180px;">
                    <strong style="color:#295ad9;font-size:1rem;">${mahalla.name}</strong><br>
                    <span style="color:#778099;">📍 ${mahalla.city}</span><br>
                    <span>${SPORT_ICONS[mahalla.sport]} ${mahalla.sport.charAt(0).toUpperCase() + mahalla.sport.slice(1)}</span><br>
                    <span style="color:#21c29b;font-weight:700;">👟 ${mahalla.count} sportchi</span>
                </div>
            `);
        allMarkers.push(marker);
    });
}

function renderLocationList(filter) {
    const list = document.getElementById('locationList');
    if (!list) return;
    const filtered = filter === 'all' ? MAHALLA_DATA : MAHALLA_DATA.filter(m => m.sport === filter);
    list.innerHTML = filtered.map((m, i) => `
        <div class="loc-item" onclick="focusMarker(${i}, '${filter}')">
            <span class="loc-item__icon">${SPORT_ICONS[m.sport]}</span>
            <div>
                <div class="loc-item__name">${m.name}</div>
                <div class="loc-item__sport">${m.city} • ${m.count} sportchi</div>
            </div>
        </div>
    `).join('');
}

function focusMarker(idx, filter) {
    const filtered = filter === 'all' ? MAHALLA_DATA : MAHALLA_DATA.filter(m => m.sport === filter);
    const mahalla = filtered[idx];
    if (!mahalla) return;
    leafletMap.flyTo([mahalla.lat, mahalla.lng], 12, { duration: 1.2 });
    allMarkers[idx]?.openPopup();
}

// Location filter buttons
document.querySelectorAll('.loc-filter').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.loc-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderMapMarkers(currentFilter);
        renderLocationList(currentFilter);
    });
});

// Search
const locationSearch = document.getElementById('locationSearch');
if (locationSearch) {
    locationSearch.addEventListener('input', function () {
        const query = this.value.toLowerCase();
        const list = document.getElementById('locationList');
        const filtered = MAHALLA_DATA.filter(m =>
            m.name.toLowerCase().includes(query) || m.city.toLowerCase().includes(query)
        );
        list.innerHTML = filtered.map((m, i) => `
            <div class="loc-item" onclick="leafletMap.flyTo([${m.lat},${m.lng}],13)">
                <span class="loc-item__icon">${SPORT_ICONS[m.sport]}</span>
                <div>
                    <div class="loc-item__name">${m.name}</div>
                    <div class="loc-item__sport">${m.city} • ${m.count} sportchi</div>
                </div>
            </div>
        `).join('') || '<p style="color:#778099;padding:10px;">Natija topilmadi</p>';
    });
}

// Init map when section visible
const mapObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !leafletMap) { initMap(); mapObserver.disconnect(); }
    });
}, { threshold: 0.1 });
const locationSection = document.getElementById('location');
if (locationSection) mapObserver.observe(locationSection);

// ============================================================
//  BATTLE SYSTEM
// ============================================================

let playerData = JSON.parse(localStorage.getItem('sms_player') || 'null');
let battles = JSON.parse(localStorage.getItem('sms_battles') || '[]');
let leaderboard = JSON.parse(localStorage.getItem('sms_leaderboard') || '[]');
let currentBattle = null;
let battleTimerInterval = null;

const SPORT_EMOJIS = { futbol: '⚽', basketball: '🏀', boxing: '🥊', tennis: '🎾', chess: '♟️' };
const BOT_NAMES = ['Jasur', 'Dilshod', 'Bekzod', 'Alisher', 'Sarvarbek', 'Murod', 'Ulugbek'];
const RANKS = [
    { min: 0, label: 'Yangi boshlovchi' },
    { min: 3, label: '🥉 Bronza' },
    { min: 8, label: '🥈 Kumush' },
    { min: 15, label: '🥇 Oltin' },
    { min: 25, label: '💎 Olmos' },
    { min: 40, label: '👑 Legend' },
];

function getRank(wins) {
    let rank = RANKS[0].label;
    RANKS.forEach(r => { if (wins >= r.min) rank = r.label; });
    return rank;
}

function savePlayer() { localStorage.setItem('sms_player', JSON.stringify(playerData)); }
function saveBattles() { localStorage.setItem('sms_battles', JSON.stringify(battles)); }
function saveLeaderboard() { localStorage.setItem('sms_leaderboard', JSON.stringify(leaderboard)); }

function setPlayerName() {
    const nameInput = document.getElementById('playerNameInput');
    const name = nameInput.value.trim();
    if (!name) { showToast('❗ Ism kiriting!'); return; }

    playerData = { name, wins: 0, battles: 0, coins };
    savePlayer();

    document.getElementById('battleProfileSetup').style.display = 'none';
    document.getElementById('battleMain').style.display = 'block';
    updatePlayerUI();
    renderBattleRooms();
    renderLeaderboard();
    addToLeaderboard();
    showToast(`✅ Xush kelibsiz, ${name}! 🎉`);
}

function updatePlayerUI() {
    if (!playerData) return;
    document.getElementById('playerNameDisplay').textContent = playerData.name;
    document.getElementById('playerWins').textContent = playerData.wins;
    document.getElementById('playerBattles').textContent = playerData.battles;
    document.getElementById('playerCoinsDisplay').textContent = coins;
    document.getElementById('playerRank').textContent = getRank(playerData.wins);
}

function switchTab(tab) {
    document.querySelectorAll('.arena__tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
    if (tab === 'leaderboard') renderLeaderboard();
}

// ---- BATTLE ROOMS ----
function createBattle() {
    if (!playerData) { showToast('❗ Avval profil yarating!'); return; }
    const sport = document.getElementById('battleSport').value;
    const bet = parseInt(document.getElementById('battleBet').value);

    if (coins < bet) { showToast('❌ Coin yetarli emas!'); return; }

    const room = {
        id: Date.now(),
        creator: playerData.name,
        sport,
        bet,
        status: 'waiting'
    };
    battles.unshift(room);
    if (battles.length > 10) battles.pop();
    saveBattles();
    renderBattleRooms();
    showToast(`⚔️ Battle yaratildi! ${SPORT_EMOJIS[sport]} — 🪙${bet}`);

    // Auto-start with bot after 2 sec
    setTimeout(() => startBattle(room), 2000);
}

function renderBattleRooms() {
    const list = document.getElementById('roomsList');
    if (!list) return;

    // Add some mock rooms if empty
    const mockRooms = battles.length ? battles : [
        { id: 1001, creator: 'Dilshod_Pro', sport: 'futbol', bet: 100, status: 'waiting' },
        { id: 1002, creator: 'JasurChamp', sport: 'boxing', bet: 200, status: 'waiting' },
        { id: 1003, creator: 'BekzodStar', sport: 'basketball', bet: 50, status: 'waiting' },
    ];

    list.innerHTML = mockRooms.map(room => `
        <div class="room-card">
            <span class="room-card__sport">${SPORT_EMOJIS[room.sport] || '🏃'}</span>
            <div class="room-card__info">
                <strong>${room.creator}</strong>
                <span>${room.sport} • ${room.status === 'waiting' ? '⏳ Kutilmoqda' : '🔴 Faol'}</span>
            </div>
            <span class="room-card__bet">🪙 ${room.bet}</span>
            <button class="btn btn--battle btn--sm" onclick="joinBattle(${room.id}, '${room.sport}', ${room.bet}, '${room.creator}')">Qo'shilish</button>
        </div>
    `).join('') || '<div class="no-rooms">Hozircha bo\'sh. Yangi battle yarating!</div>';
}

function joinBattle(id, sport, bet, creator) {
    if (!playerData) { showToast('❗ Avval profil yarating!'); return; }
    if (coins < bet) { showToast('❌ Coin yetarli emas!'); return; }
    const room = { id, sport, bet, creator, status: 'active' };
    startBattle(room);
}

function startBattle(room) {
    if (!playerData) return;
    currentBattle = {
        ...room,
        playerHP: 100,
        botHP: 100,
        botName: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
        log: [],
        round: 0,
    };

    // Deduct bet
    spendCoins(room.bet);

    const modal = document.getElementById('battleModal');
    modal.style.display = 'flex';
    document.getElementById('vsName1').textContent = playerData.name;
    document.getElementById('vsName2').textContent = currentBattle.botName;
    document.getElementById('vsSport').textContent = SPORT_EMOJIS[room.sport] || '⚽';
    document.getElementById('battleLog').innerHTML = '';

    logBattle(`⚔️ Jang boshlandi! ${playerData.name} vs ${currentBattle.botName}`);
    startBattleTimer();
}

function startBattleTimer() {
    let timeLeft = 30;
    document.getElementById('battleTimer').textContent = timeLeft;
    clearInterval(battleTimerInterval);
    battleTimerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('battleTimer').textContent = timeLeft;
        if (timeLeft <= 0) { clearInterval(battleTimerInterval); endBattle('timeout'); }
    }, 1000);
}

function performBattleAction(action) {
    if (!currentBattle) return;

    const actions = {
        attack: { playerDmg: [18, 28], botDmg: [10, 18], msg: '⚔️ Hujum!' },
        defend: { playerDmg: [5, 12], botDmg: [3, 8], msg: '🛡️ Himoya + qarshi hujum!' },
        skill: { playerDmg: [25, 40], botDmg: [15, 25], msg: '✨ Maxsus mahorat!' },
    };

    const act = actions[action];
    const playerDmg = Math.floor(Math.random() * (act.playerDmg[1] - act.playerDmg[0])) + act.playerDmg[0];
    const botDmg = Math.floor(Math.random() * (act.botDmg[1] - act.botDmg[0])) + act.botDmg[0];

    currentBattle.botHP -= playerDmg;
    currentBattle.playerHP -= botDmg;
    currentBattle.round++;

    logBattle(`${act.msg} Siz: -${playerDmg} | Bot: -${botDmg}`);

    if (currentBattle.botHP <= 0 || currentBattle.playerHP <= 0) {
        clearInterval(battleTimerInterval);
        if (currentBattle.botHP <= 0) endBattle('win');
        else endBattle('lose');
    }
}

function endBattle(result) {
    clearInterval(battleTimerInterval);
    const bet = currentBattle.bet;

    if (result === 'win') {
        const reward = bet * 2;
        addCoins(reward, `Battle g'alabasi! 🏆`);
        playerData.wins++;
        logBattle(`🏆 G'ALABA! +${reward} coin yutdingiz!`, 'win');
    } else if (result === 'lose') {
        logBattle(`😔 Mag'lubiyat. Coin yutqazdingiz.`, 'lose');
    } else {
        addCoins(Math.floor(bet * 0.5), 'Vaqt tugadi — qisman qaytarildi');
        logBattle(`⏰ Vaqt tugadi. Qisman coin qaytarildi.`);
    }

    playerData.battles++;
    playerData.coins = coins;
    savePlayer();
    updatePlayerUI();
    addToLeaderboard();

    setTimeout(() => {
        document.getElementById('battleModal').style.display = 'none';
        currentBattle = null;
    }, 2500);
}

function logBattle(msg, type = '') {
    const log = document.getElementById('battleLog');
    const p = document.createElement('p');
    p.textContent = msg;
    if (type) p.classList.add(type);
    log.prepend(p);
}

// ---- LEADERBOARD ----
function addToLeaderboard() {
    if (!playerData) return;
    const existing = leaderboard.findIndex(p => p.name === playerData.name);
    const entry = { name: playerData.name, wins: playerData.wins, coins };
    if (existing >= 0) leaderboard[existing] = entry;
    else leaderboard.push(entry);
    leaderboard.sort((a, b) => b.wins - a.wins || b.coins - a.coins);
    if (leaderboard.length > 20) leaderboard.pop();
    saveLeaderboard();
}

function renderLeaderboard() {
    // Add some mock entries for visual richness
    const mockLeaders = [
        { name: '👑 AzizbekChamp', wins: 47, coins: 8400 },
        { name: '💎 JasurPro', wins: 38, coins: 6200 },
        { name: '🥇 Sherzod_King', wins: 31, coins: 5100 },
        { name: '🥈 Bekzod_Star', wins: 22, coins: 3800 },
        { name: '🥉 Dilnoza99', wins: 15, coins: 2400 },
    ];

    const combined = [...(playerData ? [{ name: playerData.name + ' (siz)', wins: playerData.wins, coins }] : []), ...mockLeaders];
    combined.sort((a, b) => b.wins - a.wins);

    const list = document.getElementById('leaderboardList');
    const rankEmojis = ['🥇', '🥈', '🥉'];
    list.innerHTML = `<div class="leaderboard__header"><span>#</span><span>Sportchi</span><span>G'alabalar</span><span>Coinlar</span></div>` +
        combined.map((p, i) => `
        <div class="leaderboard-row rank-${i + 1}">
            <span class="rank-badge">${rankEmojis[i] || `#${i + 1}`}</span>
            <span class="player-name">${p.name}</span>
            <span class="wins">${p.wins}</span>
            <span class="coins">🪙${p.coins}</span>
        </div>
    `).join('');
}

// ============================================================
//  SHOP SYSTEM
// ============================================================

const SHOP_ITEMS = [
    { id: 'badge_champ', name: 'Chempion Nishoni', emoji: '🏆', desc: 'Profilingizda chempion belgisi ko\'rinadi', price: 150, category: 'badge' },
    { id: 'badge_fire', name: 'Olov Nishoni', emoji: '🔥', desc: 'Qiziqarli va harakatli sportchi belgisi', price: 100, category: 'badge' },
    { id: 'badge_star', name: 'Yulduz Nishon', emoji: '⭐', desc: 'Klassik yulduz nishoni', price: 80, category: 'badge' },
    { id: 'boost_double', name: '2x Coin Boost', emoji: '⚡', desc: 'Keyingi 3 jang uchun 2 barobar coin', price: 200, category: 'boost' },
    { id: 'boost_shield', name: 'Himoya Qalqoni', emoji: '🛡️', desc: 'Bitta jangda mag\'lubiyat yo\'q', price: 300, category: 'boost' },
    { id: 'boost_lucky', name: 'Omad Toshi', emoji: '🍀', desc: 'Keyingi jangda 50% ustunlik', price: 180, category: 'boost' },
    { id: 'avatar_ninja', name: 'Ninja Avatar', emoji: '🥷', desc: 'Eksklyuziv ninja sportchi avatari', price: 250, category: 'avatar' },
    { id: 'avatar_robot', name: 'Robot Avatar', emoji: '🤖', desc: 'Futuristik robot avatar', price: 280, category: 'avatar' },
    { id: 'avatar_king', name: 'Qirol Avatar', emoji: '👑', desc: 'Faqat legendlar uchun avatar', price: 500, category: 'avatar' },
    { id: 'jersey_blue', name: 'Ko\'k Jersey', emoji: '👕', desc: 'Smart Mahalla Sport rasmiy ko\'k formasi', price: 120, category: 'jersey' },
    { id: 'jersey_red', name: 'Qizil Jersey', emoji: '❤️', desc: 'Qizil rang battle formasi', price: 120, category: 'jersey' },
    { id: 'jersey_gold', name: 'Oltin Jersey', emoji: '🌟', desc: 'Oltin rang eksklyuziv forma', price: 350, category: 'jersey' },
];

let inventory = JSON.parse(localStorage.getItem('sms_inventory') || '[]');
function saveInventory() { localStorage.setItem('sms_inventory', JSON.stringify(inventory)); }

function filterShop(category) {
    document.querySelectorAll('.shop__tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-category="${category}"]`).classList.add('active');
    renderShop(category);
}

function renderShop(category = 'all') {
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    const items = category === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter(i => i.category === category);
    grid.innerHTML = items.map(item => {
        const owned = inventory.includes(item.id);
        const canAfford = coins >= item.price;
        return `
        <div class="shop-item ${owned ? 'owned' : ''}">
            <div class="shop-item__emoji">${item.emoji}</div>
            <div class="shop-item__name">${item.name}</div>
            <div class="shop-item__desc">${item.desc}</div>
            <div class="shop-item__price">🪙 ${item.price}</div>
            <button 
                class="shop-item__buy" 
                onclick="buyItem('${item.id}')"
                ${owned ? 'disabled' : (!canAfford ? 'disabled title="Coin yetarli emas"' : '')}
            >
                ${owned ? '✅ Sotib olingan' : (!canAfford ? '❌ Coin yetarli emas' : '🛒 Sotib olish')}
            </button>
        </div>`;
    }).join('');
}

function buyItem(itemId) {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item || inventory.includes(itemId)) return;
    if (!spendCoins(item.price)) return;
    inventory.push(itemId);
    saveInventory();
    renderShop(document.querySelector('.shop__tab.active')?.dataset.category || 'all');
    renderInventory();
    showToast(`🎉 ${item.emoji} "${item.name}" sotib olindi!`);
}

function renderInventory() {
    const grid = document.getElementById('inventoryGrid');
    if (!grid) return;
    if (inventory.length === 0) {
        grid.innerHTML = '<p class="empty-inventory">Hali hech narsa sotib olinmagan.</p>';
        return;
    }
    grid.innerHTML = inventory.map(id => {
        const item = SHOP_ITEMS.find(i => i.id === id);
        if (!item) return '';
        return `<div class="inventory__item">
            <span class="item-emoji">${item.emoji}</span>
            <span class="item-name">${item.name}</span>
        </div>`;
    }).join('');
}

// ============================================================
//  INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    // Init coin displays
    updateCoinDisplays();

    // Init shop
    renderShop('all');
    renderInventory();

    // Init battle
    if (playerData) {
        document.getElementById('battleProfileSetup').style.display = 'none';
        document.getElementById('battleMain').style.display = 'block';
        updatePlayerUI();
        renderBattleRooms();
        renderLeaderboard();
    }

    // Daily login bonus
    const lastLogin = localStorage.getItem('sms_last_login');
    const today = new Date().toDateString();
    if (lastLogin !== today) {
        setTimeout(() => {
            addCoins(50, 'Kunlik bonus! 🎁');
            localStorage.setItem('sms_last_login', today);
        }, 1500);
    }

    // Accessibility: ESC closes battle modal
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            document.getElementById('battleModal').style.display = 'none';
            clearInterval(battleTimerInterval);
        }
        if (e.key === 'Escape' && navbarMenu.classList.contains('open')) navbarMenu.classList.remove('open');
    });
});