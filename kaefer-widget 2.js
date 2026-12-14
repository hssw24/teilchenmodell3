(function() {
    // ==========================================
    // EINSTELLUNGEN
    // ==========================================
    const WARTEZEIT_SEKUNDEN = 5; // Nach wie vielen Sekunden soll der Käfer erscheinen?
    // ==========================================

    // 1. CSS-Styles für Käfer und Bein-Animation definieren
    const style = document.createElement('style');
    style.innerHTML = `
        #web-marienkaefer {
            position: fixed;
            width: 36px;
            height: 36px;
            z-index: 999999;
            pointer-events: none;
            user-select: none;
            transform-origin: center center;
            display: none; /* Zu Beginn unsichtbar */
        }
        .laeuft .bein-gruppe-1 { animation: strampeln 0.15s infinite alternate; }
        .laeuft .bein-gruppe-2 { animation: strampeln 0.15s infinite alternate-reverse; }

        @keyframes strampeln {
            from { transform: rotate(-12deg); }
            to { transform: rotate(12deg); }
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

    let aktuelleX = 0;
    let aktuelleY = 0;

    // Hilfsfunktion: Berechnet Winkel, Laufzeit und bewegt den Käfer zu (zielX, zielY)
    function bewegeZu(zielX, zielY, sofortDrehen = false) {
        const deltaX = zielX - aktuelleX;
        const deltaY = zielY - aktuelleY;
        const distanz = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const winkel = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90;
        const laufzeit = distanz * 0.012;

        const loslaufen = () => {
            kaefer.classList.add('laeuft');
            kaefer.style.transition = `top ${laufzeit}s linear, left ${laufzeit}s linear`;
            kaefer.style.left = zielX + 'px';
            kaefer.style.top = zielY + 'px';

            aktuelleX = zielX;
            aktuelleY = zielY;

            // Am Ziel ankommen
            setTimeout(() => {
                kaefer.classList.remove('laeuft');
                const zufallsPause = (Math.random() * 4000) + 1000;
                setTimeout(naechsterZug, zufallsPause);
            }, laufzeit * 1000);
        };

        if (sofortDrehen) {
            // Beim ersten Betreten des Bildschirms schaut er sofort in Laufrichtung
            kaefer.style.transition = 'none';
            kaefer.style.transform = `rotate(${winkel}deg)`;
            // Kurzer Moment für den Browser, um die Startposition zu registrieren
            setTimeout(loslaufen, 50);
        } else {
            // Normale Drehung auf dem Bildschirm
            kaefer.style.transition = 'transform 0.3s ease-out';
            kaefer.style.transform = `rotate(${winkel}deg)`;
            setTimeout(loslaufen, 300);
        }
    }

    // Wählt ein zufälliges Ziel innerhalb des Bildschirms
    function naechsterZug() {
        const zielX = Math.random() * (window.innerWidth - 60) + 30;
        const zielY = Math.random() * (window.innerHeight - 60) + 30;
        bewegeZu(zielX, zielY, false);
    }

    // Setzt den Käfer an einen zufälligen Punkt außerhalb des Bildschirms und lässt ihn einlaufen
    function auftrittStarten() {
        const rand = Math.floor(Math.random() * 4); // 0=Oben, 1=Rechts, 2=Unten, 3=Links
        const abstandAussen = 50; // 50 Pixel außerhalb des sichtbaren Bereichs

        if (rand === 0) { // Von oben
            aktuelleX = Math.random() * window.innerWidth;
            aktuelleY = -abstandAussen;
        } else if (rand === 1) { // Von rechts
            aktuelleX = window.innerWidth + abstandAussen;
            aktuelleY = Math.random() * window.innerHeight;
        } else if (rand === 2) { // Von unten
            aktuelleX = Math.random() * window.innerWidth;
            aktuelleY = window.innerHeight + abstandAussen;
        } else { // Von links
            aktuelleX = -abstandAussen;
            aktuelleY = Math.random() * window.innerHeight;
        }

        // Startposition setzen und Käfer sichtbar machen
        kaefer.style.left = aktuelleX + 'px';
        kaefer.style.top = aktuelleY + 'px';
        kaefer.style.display = 'block';

        // Erstes Ziel tief im Bildschirm wählen
        const zielX = Math.random() * (window.innerWidth - 160) + 80;
        const zielY = Math.random() * (window.innerHeight - 160) + 80;
        
        bewegeZu(zielX, zielY, true);
    }

    // Timer für den allerersten Auftritt starten
    setTimeout(auftrittStarten, WARTEZEIT_SEKUNDEN * 1000);
})();
