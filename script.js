try {
    document.documentElement.dataset.theme =
        localStorage.getItem('tema') === 'light' ? 'light' : 'dark';
} catch (e) {
    document.documentElement.dataset.theme = 'dark';
}

document.addEventListener('DOMContentLoaded', () => {
    // Ljust/mörkt läge
    const knapp = document.getElementById('lage-knapp');

    knapp.addEventListener('click', () => {
        const nytt = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = nytt;
        try { localStorage.setItem('tema', nytt); } catch (e) {}
    });

    // Hamburgarmeny
    const hamburger = document.getElementById('hamburger');
    const meny = document.getElementById('meny');

    hamburger.addEventListener('click', () => {
        const open = meny.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', open);
    });
});