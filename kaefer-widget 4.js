(function() {
    // ==========================================
    // EINSTELLUNGEN
    // ==========================================
    const WARTEZEIT_SEKUNDEN = 5;     // Nach wie vielen Sekunden erscheint der Käfer?
    const BLEIBEDAUER_SEKUNDEN = 30;  // Nach wie vielen Sekunden krabbelt er wieder weg?
    const KAEFER_GROESSE = 36;        // Größe in Pixeln
    // ==========================================

    // 1. CSS-Styles definieren
    const style = document.createElement('style');
    style.innerHTML = `
        #web-marienkaefer {
            position: fixed;
            width: ${KAEFER_GROESSE}px;
            height: ${KAEFER_GROESSE}px;
            z-index: 999999;
            user-select: none;
            transform-origin: center center;
            display: none;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }
        /* Normales Krabbeln */
        .laeuft .bein-gruppe-1 { animation: strampeln 0.15s infinite alternate; }
        .laeuft .bein-gruppe-2 { animation: strampeln 0.15s infinite alternate-reverse; }

        /* Panik-Modus: Beine strampeln doppelt so schnell! */
        .panik .bein-gruppe-1 { animation: strampeln 0.06s infinite alternate; }
        .panik .bein-gruppe-2 { animation: strampeln 0.06s infinite alternate-reverse; }

        @keyframes strampeln {
            from { transform: rotate(-14deg); }
            to { transform: rotate(14deg); }
        }
        .bein-gruppe-1, .bein-gruppe-2 {
            transform-origin: 50px 50px;
        }
    `;
    document.head.appendChild(style);

    // 2. Käfer als SVG-Grafik erstellen
    const kaefer = document.createElement('div');
    kaefer.id = 'web-marienkaefer';
    kaefer.innerHTML = `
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
    `;
    document.body.appendChild(kaefer);

    // Zustandsvariablen & Timer-Speicher
    let aktuelleX = 0;
    let aktuelleY = 0;
    let aktuellerWinkel = 0;
    let sollGehen = false;
    let istWeg = false;
    let laufTimer = null;
    let pausenTimer = null;

    // Hilfsfunktion: Berechnet die exakte aktuelle Mitte des Käfers auf dem Bildschirm
    function aktualisiereLivePosition() {
        const rect = kaefer.getBoundingClientRect();
        // Da rotate() die Bounding-Box leicht vergrößern kann, nutzen wir den Mittelpunkt
        aktuelleX = rect.left + rect.width / 2 - KAEFER_GROESSE / 2;
        aktuelleY = rect.top + rect.height / 2 - KAEFER_GROESSE / 2;
    }

    // Hilfsfunktion: Berechnet Winkel und bewegt den Käfer
    function bewegeZu(zielX, zielY, options = {}) {
        if (istWeg) return;

        clearTimeout(laufTimer);
        clearTimeout(pausenTimer);

        const {
            sofortDrehen = false,
            geschwindigkeit = 0.012,
            istPanik = false,
            verlasseBildschirm = false
        } = options;

        const deltaX = zielX - aktuelleX;
        const deltaY = zielY - aktuelleY;
        const distanz = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const winkel = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90;
        const laufzeit = Math.max(distanz * geschwindigkeit, 0.2);

        aktuellerWinkel = winkel;

        const loslaufen = () => {
            kaefer.classList.remove('laeuft', 'panik');
            kaefer.classList.add(istPanik ? 'panik' : 'laeuft');

            kaefer.style.transition = `top ${laufzeit}s linear, left ${laufzeit}s linear`;
            kaefer.style.left = zielX + 'px';
            kaefer.style.top = zielY + 'px';

            // Am Ziel ankommen:
            laufTimer = setTimeout(() => {
                aktuelleX = zielX;
                aktuelleY = zielY;
                kaefer.classList.remove('laeuft', 'panik');

                if (verlasseBildschirm) {
                    kaefer.style.display = 'none';
                    istWeg = true;
                } else if (sollGehen) {
                    abgangStarten();
                } else {
                    const zufallsPause = istPanik 
                        ? (Math.random() * 1500) + 500 
                        : (Math.random() * 4000) + 1000;
                    pausenTimer = setTimeout(naechsterZug, zufallsPause);
                }
            }, laufzeit * 1000);
        };

        if (sofortDrehen) {
            kaefer.style.transition = 'none';
            kaefer.style.transform = `rotate(${winkel}deg)`;
            laufTimer = setTimeout(loslaufen, 30);
        } else {
            const drehZeit = istPanik ? 0.08 : 0.3;
            kaefer.style.transition = `transform ${drehZeit}s ease-out`;
            kaefer.style.transform = `rotate(${winkel}deg)`;
            laufTimer = setTimeout(loslaufen, drehZeit * 1000);
        }
    }

    // Wählt ein zufälliges Ziel innerhalb des Bildschirms
    function naechsterZug() {
        if (sollGehen) {
            abgangStarten();
            return;
        }
        const zielX = Math.random() * (window.innerWidth - 60) + 30;
        const zielY = Math.random() * (window.innerHeight - 60) + 30;
        bewegeZu(zielX, zielY);
    }

    // Käfer flitzt bei Klick oder Fingertipp erschrocken weg
    function erschrecken(event) {
        event.stopPropagation();
        if (event.type === 'touchstart') event.preventDefault(); // Verhindert doppeltes Auslösen (Touch + Maus)
        if (istWeg) return;

        // 1. Echte aktuelle Position aus dem Browser auslesen!
        aktualisiereLivePosition();

        // 2. Laufende CSS-Animation sofort an exakt dieser Stelle einfrieren
        kaefer.style.transition = 'none';
        kaefer.style.left = aktuelleX + 'px';
        kaefer.style.top = aktuelleY + 'px';
        kaefer.style.transform = `rotate(${aktuellerWinkel}deg)`;
        
        // Browser zwingen, die gestoppte Position sofort zu übernehmen (Reflow)
        void kaefer.offsetWidth;

        // 3. Ein zufälliges Fluchtziel weit weg von der echten Position suchen
        let zielX, zielY, distanz;
        do {
            zielX = Math.random() * (window.innerWidth - 80) + 40;
            zielY = Math.random() * (window.innerHeight - 80) + 40;
            distanz = Math.hypot(zielX - aktuelleX, zielY - aktuelleY);
        } while (distanz < 150);

        bewegeZu(zielX, zielY, {
            geschwindigkeit: 0.003,
            istPanik: true
        });
    }

    // Klick- und Touch-Events registrieren
    kaefer.addEventListener('mousedown', erschrecken);
    kaefer.addEventListener('touchstart', erschrecken, { passive: false });

    // Käfer läuft über den nächstgelegenen Bildschirmrand hinaus
    function abgangStarten() {
        aktualisiereLivePosition();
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

    // Käfer betritt von außen den Bildschirm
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

        kaefer.style.left = aktuelleX + 'px';
        kaefer.style.top = aktuelleY + 'px';
        kaefer.style.display = 'block';

        const zielX = Math.random() * (window.innerWidth - 160) + 80;
        const zielY = Math.random() * (window.innerHeight - 160) + 80;
        
        bewegeZu(zielX, zielY, { sofortDrehen: true });

        setTimeout(() => {
            sollGehen = true;
        }, BLEIBEDAUER_SEKUNDEN * 1000);
    }

    // Start-Timer
    setTimeout(auftrittStarten, WARTEZEIT_SEKUNDEN * 1000);
})();

