// Variables Globales
const modal = document.getElementById('calendar-modal');
const wave = document.getElementById('global-wave');
const daysGrid = document.getElementById('calendar-days');
const monthYearLabel = document.getElementById('calendar-month-year');
const nextPeriodDisplay = document.getElementById('next-period-date');
const lastPeriodDisplay = document.getElementById('last-period-display');

let currentViewDate = new Date();
let selectedDate = null;

// --- INITIALISATION ---
function init() {
    // Afficher la date du jour
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('fr-FR', options);
    
    // Charger les données sauvegardées
    loadData();
    updatePillStatus();
}

// --- LOGIQUE PILULE ---
function takePill() {
    const today = new Date().toDateString();
    localStorage.setItem('pillDate', today);
    updatePillStatus();
}

function updatePillStatus() {
    const saved = localStorage.getItem('pillDate');
    const today = new Date().toDateString();
    if (saved === today) {
        document.getElementById('pill-status').innerText = "✅ C'est fait !";
        document.getElementById('pill-btn').style.display = "none";
    }
}

// --- LOGIQUE CALENDRIER ---
function openCalendar() {
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('open'), 10);
    renderCalendar();
}

function closeCalendar() {
    // 1. On déclenche l'onde ET l'effet bombé simultanément
    wave.classList.add('active');
    
    // 2. On attend le pic du "gonflement" (environ 400ms)
    setTimeout(() => {
        // Le calendrier commence à disparaître pendant que le fond est bombé
        modal.classList.remove('open');
        
        // On attend que la fenêtre soit totalement partie
        setTimeout(() => {
            modal.style.display = 'none';
            
            // On laisse l'effet bombé s'estomper doucement après la fermeture
            setTimeout(() => {
                wave.classList.remove('active');
            }, 400); // L'onde finit son cycle
            
        }, 400); // Temps de fermeture du calendrier
        
    }, 300); // Délai avant fermeture pour profiter de l'effet bombé
}

function renderCalendar() {
    daysGrid.innerHTML = '';
    const month = currentViewDate.getMonth();
    const year = currentViewDate.getFullYear();
    
    monthYearLabel.innerText = currentViewDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = firstDay === 0 ? 6 : firstDay - 1;

    // Cases vides début
    for (let i = 0; i < offset; i++) {
        const div = document.createElement('div');
        div.className = 'day-cell other-month';
        daysGrid.appendChild(div);
    }

    // Jours du mois
    for (let d = 1; d <= daysInMonth; d++) {
        const div = document.createElement('div');
        div.className = 'day-cell';
        div.innerText = d;
        
        const dateObj = new Date(year, month, d);
        if (selectedDate && dateObj.toDateString() === selectedDate.toDateString()) div.classList.add('selected');
        
        div.onclick = () => {
            selectedDate = dateObj;
            localStorage.setItem('lastPeriod', selectedDate.toISOString());
            updateUI();
            renderCalendar();
        };
        daysGrid.appendChild(div);
    }
}

// --- MODIFICATION DE LA LOGIQUE DE CHANGEMENT DE MOIS ---

function changeMonth(step) {
    const grid = document.getElementById('calendar-days');
    
    // 1. On détermine la direction de l'animation
    const animationClass = step > 0 ? 'animate-right' : 'animate-left';
    
    // 2. On retire l'ancienne classe pour pouvoir la relancer
    grid.classList.remove('animate-right', 'animate-left');
    
    // 3. Petit "hack" pour forcer le redémarrage de l'animation
    void grid.offsetWidth;
    
    // 4. On change la date et on redessine
    currentViewDate.setMonth(currentViewDate.getMonth() + step);
    renderCalendar();
    
    // 5. On applique l'animation
    grid.classList.add(animationClass);
}

// --- AFFINAGE DE LA FERMETURE (ONDE + BOMBÉ) ---

function closeCalendar() {
    // Déclenchement de l'onde
    wave.classList.add('active');
    
    // On ajoute un feedback haptique visuel (vibration légère)
    const container = document.querySelector('.glass-container');
    
    setTimeout(() => {
        modal.classList.remove('open');
        
        // On attend que l'onde soit bien large pour réinitialiser
        setTimeout(() => {
            modal.style.display = 'none';
            wave.classList.remove('active');
        }, 800);
        
    }, 400); 
}

function updateUI() {
    if (!selectedDate) return;
    
    // Afficher la dernière règle
    lastPeriodDisplay.innerText = selectedDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    
    // Calculer +28 jours
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 28);
    nextPeriodDisplay.innerText = next.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    
    // Animation
    nextPeriodDisplay.classList.remove('animate-reveal');
    void nextPeriodDisplay.offsetWidth;
    nextPeriodDisplay.classList.add('animate-reveal');
}

function loadData() {
    const saved = localStorage.getItem('lastPeriod');
    if (saved) {
        selectedDate = new Date(saved);
        updateUI();
    }
}
// --- LOGIQUE DES NOTIFICATIONS PRO ---

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
    .then(() => console.log("Service Worker prêt !"))
    .catch(err => console.log("Erreur SW :", err));
}

function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                console.log("Accès aux notifications accordé !");
                // Optionnel : Envoyer une notif de test immédiatement
                // sendNotification(); 
            }
        });
    }
}

// Appeler au chargement
window.addEventListener('load', requestNotificationPermission);

// Cette fonction sera appelée par ton système de rappel (setInterval ou serveur)
function sendNotification() {
    if (Notification.permission === "granted") {
        navigator.serviceWorker.ready.then(registration => {
            registration.showNotification("Rappel Pilule 💊", {
                body: "C'est l'heure ❤️. Clique ici pour valider !",
                icon: "https://cdn-icons-png.flaticon.com/512/822/822143.png",
                badge: "https://cdn-icons-png.flaticon.com/512/822/822143.png",
                vibrate: [200, 100, 200],
                data: { url: window.location.href } // On passe l'URL du site
            });
        });
    }
}
init();