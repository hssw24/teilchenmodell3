(function() {
    // ==========================================
    // EINSTELLUNGEN
    // ==========================================
    const TIER = 'spinne';           // Auswahl: 'marienkaefer' oder 'spinne'
    const WARTEZEIT_SEKUNDEN = 5;    // Nach wie vielen Sekunden erscheint das Tier?
    const BLEIBEDAUER_SEKUNDEN = 30; // Nach wie vielen Sekunden krabbelt es wieder weg?
    const GROESSE = 42;              // Größe in Pixeln (für Spinnen wirken ca. 40-48px super)
    // ==========================================

    // 1. SVG-Grafiken für beide Tiere definieren
    const GRAFIKEN = {
        marienkaefer: `
            <svg viewBox="0 0 100 100" width="100%" height="100%">
                <g class="bein-gruppe-1" stroke="#222" stroke-width="5" stroke-linecap="round">
                    <line x1="50" y1="35" x2="15" y2="20" />
                    <line x1="50" y1="50" x2="88" y2="50" />
                    <line x1="50" y1="68" x2="18" y2="85" />
                </g>
                <g class="bein-gruppe-2" stroke="#222" stroke-width="5" stroke-linecap="round">
                    <line x1="50" y1="35" x2="85" y2="20" />
                    <line x1="50" y1="50" x2="12" y2="50" />
                    <line x1="50" y1="68" x2="82" y2="85" />
                </g>
                <path d="M 43 20 Q 38 8 30 10 M 57 20 Q 62 8 70 10" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
                <circle cx="50" cy="24" r="12" fill="#222" />
                <ellipse cx="50" cy="56" rx="28" ry="33" fill="#e61919" />
                <line x1="50" y1="25" x2="50" y2="89" stroke="#222" stroke-width="3" />
                <circle cx="36" cy="45" r="5" fill="#222" />
                <circle cx="64" cy="45" r="5" fill="#222" />
                <circle cx="33" cy="65" r="6" fill="#222" />
                <circle cx="67" cy="65" r="6" fill="#222" />
                <circle cx="42" cy="78" r="4" fill="#222" />
                <circle cx="58" cy="78" r="4" fill="#222" />
            </svg>
        `,
        spinne: `
            <svg viewBox="0 0 100 100" width="100%" height="100%">
                <!-- 8 geknickte Spinnenbeine aufgeteilt in 2 abwechselnde Lauf-Gruppen -->
                <g class="bein-gruppe-1" stroke="#1a1a1a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <!-- Vorne links (Bein 1) -->
                    <polyline points="45,42 22,22 12,6" />
                    <!-- Mitte-vorn rechts (Bein 2) -->
                    <polyline points="55,45 84,35 95,22" />
                    <!-- Mitte-hinten links (Bein 3) -->
                    <polyline points="45,50 16,58 6,74" />
                    <!-- Hinten rechts (Bein 4) -->
                    <polyline points="55,53 78,76 86,95" />
                </g>
                <g class="bein-gruppe-2" stroke="#1a1a1a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <!-- Vorne rechts (Bein 1) -->
                    <polyline points="55,42 78,22 88,6" />
                    <!-- Mitte-vorn links (Bein 2) -->
                    <polyline points="45,45 16,35 5,22" />
                    <!-- Mitte-hinten rechts (Bein 3) -->
                    <polyline points="55,50 84,58 94,74" />
                    <!-- Hinten links (Bein 4) -->
                    <polyline points="45,53 22,76 14,95" />
                </g>
                <!-- Vordere Taster (Pedipalpen) -->
                <path d="M 46 33 Q 42 22 45 17 M 54 33 Q 58 22 55 17" stroke="#1a1a1a" stroke-width="2.5" fill="none" stroke-linecap="round" />
                <!-- Vorderkörper (Cephalothorax) -->
                <circle cx="50" cy="43" r="9" fill="#1a1a1a" />
                <!-- Hinterleib (Abdomen) -->
                <ellipse cx="50" cy="66" rx="13" ry="17" fill="#111111" />
                <!-- Dezentes rotes Rückenmuster (Schwarze-Witwe-Optik) -->
                <polygon points="46,61 54,61 50,66 54,71 46,71 50,66" fill="#cc1111" />
            </svg>
        `
    };

    // Falls ein Tippfehler in TIER passiert, fallback auf Marienkäfer
    const gewaehltesSVG = GRAFIKEN[TIER.toLowerCase()] || GRAFIKEN.marienkaefer;

    // 2. CSS-Styles definieren
    const style = document.createElement('style');
    style.innerHTML = `
        #web-krabbler-stage {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100lvh;
            pointer-events: none;
            z-index: 999999;
            overflow: hidden;
        }
        #web-krabbler {
            position: absolute;
            top: 0;
            left: 0;
            width: ${GROESSE}px;
            height: ${GROESSE}px;
            pointer-events: auto;
            user-select: none;
            display: none;
            cursor: pointer;
            will-change: transform;
            -webkit-tap-highlight-color: transparent;
        }
        #web-krabbler-inner {
            width: 100%;
            height: 100%;
            transform-origin: center center;
        }
        /* Normales Krabbeln */
        .laeuft .bein-gruppe-1 { animation: strampeln 0.14s infinite alternate; }
        .laeuft .bein-gruppe-2 { animation: strampeln 0.14s infinite alternate-reverse; }

        /* Panik-Modus: Schnelleres Wuseln */
        .panik .bein-gruppe-1 { animation: strampeln 0.05s infinite alternate; }
        .panik .bein-gruppe-2 { animation: strampeln 0.05s infinite alternate-reverse; }

        @keyframes strampeln {
            from { transform: rotate(-11deg); }
            to { transform: rotate(11deg); }
        }
        .bein-gruppe-1, .bein-gruppe-2 {
            transform-origin: 50px 48px;
        }
    `;
    document.head.appendChild(style);

    // 3. Bühne & Tier erstellen
    const stage = document.createElement('div');
    stage.id = 'web-krabbler-stage';

    const krabbler = document.createElement('div');
    krabbler.id = 'web-krabbler';
    krabbler.innerHTML = `<div id="web-krabbler-inner">${gewaehltesSVG}</div>`;
    
    stage.appendChild(krabbler);
    document.body.appendChild(stage);
    const krabblerInner = document.getElementById('web-krabbler-inner');

    // Zustandsvariablen
    let aktuelleX = 0;
    let aktuelleY = 0;
    let sollGehen = false;
    let istWeg = false;
    let animFrameId = null;
    let pausenTimer = null;

    function renderPosition() {
        krabbler.style.transform = `translate3d(${aktuelleX}px, ${aktuelleY}px, 0)`;
    }

    function bewegeZu(zielX, zielY, options = {}) {
        if (istWeg) return;

        cancelAnimationFrame(animFrameId);
        clearTimeout(pausenTimer);

        // Spinnen huschen etwas schneller als Marienkäfer
        const basisTempo = TIER.toLowerCase() === 'spinne' ? 115 : 85;

        const {
            sofortDrehen = false,
            geschwindigkeit = basisTempo,
            istPanik = false,
            verlasseBildschirm = false
        } = options;

        const startX = aktuelleX;
        const startY = aktuelleY;
        const deltaX = zielX - startX;
        const deltaY = zielY - startY;
        const distanz = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const winkel = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90;
        const dauerMs = Math.max((distanz / geschwindigkeit) * 1000, 140);

        const loslaufen = () => {
            krabbler.classList.remove('laeuft', 'panik');
            krabbler.classList.add(istPanik ? 'panik' : 'laeuft');

            let startZeit = null;

            function schritt(zeitstempel) {
                if (!startZeit) startZeit = zeitstempel;
                const vergangen = zeitstempel - startZeit;
                const fortschritt = Math.min(vergangen / dauerMs, 1);

                aktuelleX = startX + deltaX * fortschritt;
                aktuelleY = startY + deltaY * fortschritt;
                renderPosition();

                if (fortschritt < 1) {
                    animFrameId = requestAnimationFrame(schritt);
                } else {
                    krabbler.classList.remove('laeuft', 'panik');

                    if (verlasseBildschirm) {
                        krabbler.style.display = 'none';
                        istWeg = true;
                    } else if (sollGehen) {
                        abgangStarten();
                    } else {
                        const zufallsPause = istPanik 
                            ? (Math.random() * 1500) + 500 
                            : (Math.random() * 4000) + 1000;
                        pausenTimer = setTimeout(naechsterZug, zufallsPause);
                    }
                }
            }

            animFrameId = requestAnimationFrame(schritt);
        };

        if (sofortDrehen) {
            krabblerInner.style.transition = 'none';
            krabblerInner.style.transform = `rotate(${winkel}deg)`;
            loslaufen();
        } else {
            const drehZeit = istPanik ? 0.07 : 0.25;
            krabblerInner.style.transition = `transform ${drehZeit}s ease-out`;
            krabblerInner.style.transform = `rotate(${winkel}deg)`;
            pausenTimer = setTimeout(loslaufen, drehZeit * 1000);
        }
    }

    function naechsterZug() {
        if (sollGehen) {
            abgangStarten();
            return;
        }
        const zielX = Math.random() * (window.innerWidth - 60) + 30;
        const zielY = Math.random() * (window.innerHeight - 60) + 30;
        bewegeZu(zielX, zielY);
    }

    function erschrecken(event) {
        event.stopPropagation();
        if (event.type === 'touchstart') event.preventDefault();
        if (istWeg) return;

        let zielX, zielY, distanz;
        do {
            zielX = Math.random() * (window.innerWidth - 80) + 40;
            zielY = Math.random() * (window.innerHeight - 80) + 40;
            distanz = Math.hypot(zielX - aktuelleX, zielY - aktuelleY);

} while (distanz < 150);
bewegeZu(zielX, zielY, {
geschwindigkeit: 380,
istPanik: true
});
}
krabbler.addEventListener('mousedown', erschrecken);
krabbler.addEventListener('touchstart', erschrecken, { passive: false });
function abgangStarten() {
const abstandAussen = 60;
const distOben = aktuelleY;
const distUnten = window.innerHeight - aktuelleY;
const distLinks = aktuelleX;
const distRechts = window.innerWidth - aktuelleX;
const min = Math.min(distOben, distUnten, distLinks, distRechts);
let zielX = aktuelleX;
let zielY = aktuelleY;
if (min === distOben) zielY = -abstandAussen;
else if (min === distUnten) zielY = window.innerHeight + abstandAussen;
else if (min === distLinks) zielX = -abstandAussen;
else zielX = window.innerWidth + abstandAussen;
bewegeZu(zielX, zielY, { verlasseBildschirm: true });
}
function auftrittStarten() {
const rand = Math.floor(Math.random() * 4);
const abstandAussen = 50;
if (rand === 0) {
aktuelleX = Math.random() * window.innerWidth;
aktuelleY = -abstandAussen;
} else if (rand === 1) {
aktuelleX = window.innerWidth + abstandAussen;
aktuelleY = Math.random() * window.innerHeight;
} else if (rand === 2) {
aktuelleX = Math.random() * window.innerWidth;
aktuelleY = window.innerHeight + abstandAussen;
} else {
aktuelleX = -abstandAussen;
aktuelleY = Math.random() * window.innerHeight;
}
renderPosition();
krabbler.style.display = 'block';
const zielX = Math.random() * (window.innerWidth - 160) + 80;
const zielY = Math.random() * (window.innerHeight - 160) + 80;
bewegeZu(zielX, zielY, { sofortDrehen: true });
setTimeout(() => {
sollGehen = true;
}, BLEIBEDAUER_SEKUNDEN * 1000);
}
setTimeout(auftrittStarten, WARTEZEIT_SEKUNDEN * 1000);
})();
