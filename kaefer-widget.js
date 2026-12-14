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
        /* Unsichtbarer Vollbild-Rahmen, der nicht auf Browser-Adressleisten reagiert */
        #web-marienkaefer-stage {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100lvh; /* Large Viewport Height: ignoriert ein-/ausfahrende Adressleisten */
            pointer-events: none;
            z-index: 999999;
            overflow: hidden;
        }
        #web-marienkaefer {
            position: absolute;
            top: 0;
            left: 0;
            width: ${KAEFER_GROESSE}px;
            height: ${KAEFER_GROESSE}px;
            pointer-events: auto; /* Käfer selbst bleibt anklickbar */
            user-select: none;
            display: none;
            cursor: pointer;
            will-change: transform;
            -webkit-tap-highlight-color: transparent;
        }
        #web-marienkaefer-inner {
            width: 100%;
            height: 100%;
            transform-origin: center center;
        }
        .laeuft .bein-gruppe-1 { animation: strampeln 0.15s infinite alternate; }
        .laeuft .bein-gruppe-2 { animation: strampeln 0.15s infinite alternate-reverse; }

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

    // 2. Bühne & Käfer erstellen
    const stage = document.createElement('div');
    stage.id = 'web-marienkaefer-stage';

    const kaefer = document.createElement('div');
    kaefer.id = 'web-marienkaefer';
    kaefer.innerHTML = `
        <div id="web-marienkaefer-inner">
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
        </div>
    `;
    stage.appendChild(kaefer);
    document.body.appendChild(stage);
    const kaeferInner = document.getElementById('web-marienkaefer-inner');

    // Zustandsvariablen
    let aktuelleX = 0;
    let aktuelleY = 0;
    let sollGehen = false;
    let istWeg = false;
    let animFrameId = null;
    let pausenTimer = null;

    // Setzt die Position sofort auf den Pixel genau
    function renderPosition() {
        kaefer.style.transform = `translate3d(${aktuelleX}px, ${aktuelleY}px, 0)`;
    }

    // Frame-genaue Bewegung über requestAnimationFrame (immun gegen Scroll-Ruckler)
    function bewegeZu(zielX, zielY, options = {}) {
        if (istWeg) return;

        cancelAnimationFrame(animFrameId);
        clearTimeout(pausenTimer);

        const {
            sofortDrehen = false,
            geschwindigkeit = 85, // Pixel pro Sekunde
            istPanik = false,
            verlasseBildschirm = false
        } = options;

        const startX = aktuelleX;
        const startY = aktuelleY;
        const deltaX = zielX - startX;
        const deltaY = zielY - startY;
        const distanz = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const winkel = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90;
        const dauerMs = Math.max((distanz / geschwindigkeit) * 1000, 150);

        const loslaufen = () => {
            kaefer.classList.remove('laeuft', 'panik');
            kaefer.classList.add(istPanik ? 'panik' : 'laeuft');

            let startZeit = null;

            function schritt(zeitstempel) {
                if (!startZeit) startZeit = zeitstempel;
                const vergangen = zeitstempel - startZeit;
                const fortschritt = Math.min(vergangen / dauerMs, 1); // Wert von 0.0 bis 1.0

                aktuelleX = startX + deltaX * fortschritt;
                aktuelleY = startY + deltaY * fortschritt;
                renderPosition();

                if (fortschritt < 1) {
                    animFrameId = requestAnimationFrame(schritt);
                } else {
                    // Ziel exakt erreicht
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
                }
            }

            animFrameId = requestAnimationFrame(schritt);
        };

        if (sofortDrehen) {
            kaeferInner.style.transition = 'none';
            kaeferInner.style.transform = `rotate(${winkel}deg)`;
            loslaufen();
        } else {
            const drehZeit = istPanik ? 0.08 : 0.3;
            kaeferInner.style.transition = `transform ${drehZeit}s ease-out`;
            kaeferInner.style.transform = `rotate(${winkel}deg)`;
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

        // aktuelleX und aktuelleY sind durch requestAnimationFrame bereits auf den Millimeter exakt!
        let zielX, zielY, distanz;
        do {
            zielX = Math.random() * (window.innerWidth - 80) + 40;
            zielY = Math.random() * (window.innerHeight - 80) + 40;
            distanz = Math.hypot(zielX - aktuelleX, zielY - aktuelleY);
        } while (distanz < 150);

        bewegeZu(zielX, zielY, {
            geschwindigkeit: 340, // 4x schneller (Pixel pro Sekunde)
            istPanik: true
        });
    }

    kaefer.addEventListener('mousedown', erschrecken);
    kaefer.addEventListener('touchstart', erschrecken, { passive: false });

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
        kaefer.style.display = 'block';

        const zielX = Math.random() * (window.innerWidth - 160) + 80;
        const zielY = Math.random() * (window.innerHeight - 160) + 80;
        
        bewegeZu(zielX, zielY, { sofortDrehen: true });

        setTimeout(() => {
            sollGehen = true;
        }, BLEIBEDAUER_SEKUNDEN * 1000);
    }

setTimeout(auftrittStarten, WARTEZEIT_SEKUNDEN * 1000);
})();
