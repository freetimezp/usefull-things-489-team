/* =========================================
   WINTER CREW 2027
   SNOW & CHRISTMAS LIGHTS
========================================= */

const WinterSnow = (() => {
    const snowContainer = document.querySelector("#snow-layer");
    const lightsContainer = document.querySelector("#garland-lights");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    function createSnow(count = 55) {
        if (!snowContainer || reducedMotion) return;

        const fragment = document.createDocumentFragment();

        for (let i = 0; i < count; i++) {
            const snowflake = document.createElement("span");

            snowflake.className = "snowflake";

            const size = Math.random() * 3.5 + 1;
            const duration = Math.random() * 14 + 10;
            const delay = Math.random() * -25;
            const drift = `${Math.random() * 100 - 50}px`;

            snowflake.style.setProperty("--x", `${Math.random() * 100}%`);

            snowflake.style.setProperty("--size", `${size}px`);

            snowflake.style.setProperty("--duration", `${duration}s`);

            snowflake.style.setProperty("--delay", `${delay}s`);

            snowflake.style.setProperty("--drift", drift);

            snowflake.style.setProperty(
                "--opacity",
                Math.random() * 0.55 + 0.25,
            );

            snowflake.style.setProperty("--blur", `${Math.random() * 1.5}px`);

            fragment.appendChild(snowflake);
        }

        snowContainer.appendChild(fragment);
    }

    function createLights(count = 28) {
        if (!lightsContainer) return;

        const fragment = document.createDocumentFragment();

        for (let i = 0; i < count; i++) {
            const light = document.createElement("span");

            const progress = i / (count - 1);

            // Approximate the SVG garland curve.
            const curve = Math.pow(progress - 0.5, 2);

            light.className = "garland-light";

            light.style.setProperty("--x", `${progress * 100}%`);

            const curveY = 23 + (1 - Math.pow(progress - 0.5, 2) * 4) * 94;
            light.style.setProperty("--y", `${curveY}px`);

            light.style.setProperty(
                "--duration",
                `${1.2 + Math.random() * 2}s`,
            );

            light.style.animationDelay = `${Math.random() * -3}s`;

            fragment.appendChild(light);
        }

        lightsContainer.appendChild(fragment);
    }

    function init() {
        createSnow();
        createLights();
    }

    return { init };
})();
