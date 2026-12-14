(function() {
    // 1. CSS-Styles für Käfer und Bein-Animation definieren
    const style = document.createElement('style');
    style.innerHTML = `
        #web-marienkaefer {
            position: fixed; /* Schwebt immer über der Seite, auch beim Scrollen */
            width: 36px;
            height: 36px;
            z-index: 999999; /* Liegt garantiert über allen anderen Elementen */
            pointer-events: none; /* Man kann durch ihn hindurchklicken */
            user-select: none;
            transform-origin: center center;
        }
        /* Animation für die Beine (nur aktiv, wenn die Klasse 'laeuft' gesetzt ist) */
        .laeuft .bein-gruppe-1 { animation: strampeln 0.15s infinite alternate; }
        .laeuft .bein-gruppe-2 { animation: strampeln 0.15s infinite alternate-reverse; }

        @keyframes strampeln {
            from { transform: rotate(-12deg); }
            to { transform: rotate(12deg); }
        }
        .bein-gruppe-1, .bein-gruppe-2 {
            transform-origin: 50px 50px; /* Drehpunkt in der Körpermitte */
        }
    `;
    document.head.appendChild(style);

    // 2. Käfer als exakte SVG-Grafik (schaut exakt nach oben = 0 Grad) erstellen
    const kaefer = document.createElement('div');
    kaefer.id = 'web-marienkaefer';
    kaefer.innerHTML = `
        <svg viewBox="0 0 100 100" width="100%" height="100%">
            <!-- Beine Gruppe 1 (Links vorn, Rechts mitte, Links hinten) -->
            <g class="bein-gruppe-1" stroke="#222" stroke-width="5" stroke-linecap="round">
                <line x1="50" y1="35" x2="15" y2="20" />
                <line x1="50" y1="50" x2="88" y2="50" />
                <line x1="50" y1="68" x2="18" y2="85" />
            </g>
            <!-- Beine Gruppe 2 (Rechts vorn, Links mitte, Rechts hinten) -->
            <g class="bein-gruppe-2" stroke="#222" stroke-width="5" stroke-linecap="round">
                <line x1="50" y1="35" x2="85" y2="20" />
                <line x1="50" y1="50" x2="12" y2="50" />
                <line x1="50" y1="68" x2="82" y2="85" />
            </g>
            <!-- Fühler -->
            <path d="M 43 20 Q 38 8 30 10 M 57 20 Q 62 8 70 10" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Kopf -->
            <circle cx="50" cy="24" r="12" fill="#222" />
            <!-- Roter Panzer -->
            <ellipse cx="50" cy="56" rx="28" ry="33" fill="#e61919" />
            <!-- Mittellinie & Punkte -->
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

    // 3. Bewegungslogik
    let aktuelleX = window.innerWidth / 2;
    let aktuelleY = window.innerHeight / 2;
    kaefer.style.left = aktuelleX + 'px';
    kaefer.style.top = aktuelleY + 'px';

    function krabbeln() {
        const zielX = Math.random() * (window.innerWidth - 60) + 30;
        const zielY = Math.random() * (window.innerHeight - 60) + 30;

        const deltaX = zielX - aktuelleX;
        const deltaY = zielY - aktuelleY;
        const distanz = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // Da unser SVG exakt nach oben (0 Grad) gezeichnet ist, stimmt +90 jetzt zu 100%
        const winkel = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90;

        const laufzeit = distanz * 0.012; // Geschwindigkeit

        // Erst kurz in die neue Richtung drehen, Beine noch still
        kaefer.style.transition = 'transform 0.3s ease-out';
        kaefer.style.transform = `rotate(${winkel}deg)`;

        // Nach der Drehung (300ms) loslaufen und Beine starten
        setTimeout(() => {
            kaefer.classList.add('laeuft'); // Bein-Animation AN
            kaefer.style.transition = `top ${laufzeit}s linear, left ${laufzeit}s linear`;
            kaefer.style.left = zielX + 'px';
            kaefer.style.top = zielY + 'px';

            aktuelleX = zielX;
            aktuelleY = zielY;

            // Wenn am Ziel angekommen: Beine stoppen und Pause einlegen
            setTimeout(() => {
                kaefer.classList.remove('laeuft'); // Bein-Animation AUS
                
                const zufallsPause = (Math.random() * 4000) + 1000;
                setTimeout(krabbeln, zufallsPause);
            }, laufzeit * 1000);

        }, 300);
    }

    setTimeout(krabbeln, 1000);
})();

