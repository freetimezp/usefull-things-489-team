/* =========================================
   WINTER CREW 2027
   ORNAMENT SLIDER
========================================= */

const WinterSlider = (() => {
    const gsap = window.gsap;

    let members = [];
    let currentIndex = 0;
    let track = null;
    let stage = null;

    let isDragging = false;
    let startX = 0;
    let dragDistance = 0;
    let suppressClick = false;

    const currentNumber = document.querySelector("#current-number");
    const totalNumber = document.querySelector("#total-number");
    const progressFill = document.querySelector("#progress-fill");
    const progressBar = document.querySelector("#team-progress");

    const previousButton = document.querySelector("#prev-member");
    const nextButton = document.querySelector("#next-member");

    function wrap(index) {
        return (index + members.length) % members.length;
    }

    function getVisibleCount() {
        if (window.innerWidth <= 600) return 3;
        if (window.innerWidth <= 900) return 3;
        return 5;
    }

    function getRelativePosition(index) {
        let difference = index - currentIndex;

        if (difference > members.length / 2) {
            difference -= members.length;
        }

        if (difference < -members.length / 2) {
            difference += members.length;
        }

        return difference;
    }

    function getSpacing() {
        const width = stage.clientWidth;

        if (window.innerWidth <= 600) {
            return Math.min(width * 0.32, 165);
        }

        if (window.innerWidth <= 900) {
            return Math.min(width * 0.27, 205);
        }

        return Math.min(width * 0.235, 245);
    }

    // -------------------------------------
    // POSITION ORNAMENTS
    // -------------------------------------

    function render(animate = true) {
        if (!members.length) return;

        const visibleCount = getVisibleCount();
        const maxDistance = Math.floor(visibleCount / 2);
        const spacing = getSpacing();

        members.forEach((member, index) => {
            const position = getRelativePosition(index);
            const distance = Math.abs(position);
            const visible = distance <= maxDistance;

            const x = position * spacing;

            // Follow the visual curve of the garland.
            const y = 16 - distance * 30;

            const scale = Math.max(0.52, 1 - distance * 0.19);

            const opacity = Math.max(0, 1 - distance * 0.24);

            member.classList.toggle("is-active", position === 0);

            member.style.zIndex = String(20 - distance);

            member.setAttribute("aria-hidden", String(!visible));

            member.tabIndex = visible ? 0 : -1;

            member.style.pointerEvents = visible ? "auto" : "none";

            const properties = {
                x,
                y,
                scale,
                opacity: visible ? opacity : 0,
                rotation: position * -3,
                xPercent: -50,
                yPercent: -50,
            };

            if (!animate || !gsap) {
                if (gsap) {
                    gsap.set(member, properties);
                } else {
                    member.style.opacity = properties.opacity;
                }

                return;
            }

            gsap.to(member, {
                ...properties,
                duration: 0.8,
                ease: "power3.inOut",
                overwrite: "auto",
            });
        });

        updateNavigation();
    }

    // -------------------------------------
    // UPDATE COUNTER AND PROGRESS
    // -------------------------------------

    function updateNavigation() {
        const current = currentIndex + 1;
        const total = members.length;

        if (currentNumber) {
            currentNumber.textContent = String(current).padStart(2, "0");
        }

        if (totalNumber) {
            totalNumber.textContent = String(total).padStart(2, "0");
        }

        const progress = (current / total) * 100;

        if (progressFill) {
            if (gsap) {
                gsap.to(progressFill, {
                    width: `${progress}%`,
                    duration: 0.5,
                    ease: "power2.out",
                });
            } else {
                progressFill.style.width = `${progress}%`;
            }
        }

        if (progressBar) {
            progressBar.setAttribute("aria-valuemax", total);
            progressBar.setAttribute("aria-valuenow", current);
        }
    }

    // -------------------------------------
    // NAVIGATION
    // -------------------------------------

    function goTo(index) {
        if (!members.length) return;

        currentIndex = wrap(index);
        render(true);
    }

    function next() {
        goTo(currentIndex + 1);
    }

    function previous() {
        goTo(currentIndex - 1);
    }

    // -------------------------------------
    // POINTER DRAG
    // -------------------------------------

    function pointerDown(event) {
        if (event.button !== undefined && event.button !== 0) return;

        if (event.target.closest(".member-modal")) return;

        isDragging = true;
        startX = event.clientX;
        dragDistance = 0;

        // Don't capture the pointer on the entire stage.
        // It can interfere with the original click target.

        stage.classList.add("is-dragging");
    }

    function pointerMove(event) {
        if (!isDragging) return;

        dragDistance = event.clientX - startX;
    }

    function pointerUp() {
        if (!isDragging) return;

        isDragging = false;
        stage.classList.remove("is-dragging");

        if (Math.abs(dragDistance) > 45) {
            if (dragDistance < 0) {
                next();
            } else {
                previous();
            }

            suppressClick = true;

            requestAnimationFrame(() => {
                suppressClick = false;
            });
        }
    }

    function handleClickCapture(event) {
        if (!suppressClick) return;

        event.preventDefault();
        event.stopPropagation();
    }

    // -------------------------------------
    // KEYBOARD
    // -------------------------------------

    function handleKeyboard(event) {
        if (
            event.target.closest(".member-modal") ||
            event.target.matches("button, input, textarea, select, a")
        ) {
            return;
        }

        if (event.key === "ArrowRight") {
            next();
        }

        if (event.key === "ArrowLeft") {
            previous();
        }
    }

    // -------------------------------------
    // INITIALIZATION
    // -------------------------------------

    function init(elements) {
        members = elements;

        track = document.querySelector("#team-track");
        stage = document.querySelector("#team-stage");

        if (!members.length || !track || !stage) return;

        previousButton?.addEventListener("click", previous);
        nextButton?.addEventListener("click", next);

        stage.addEventListener("pointerdown", pointerDown);

        // Track movement and release globally.
        // This also allows dragging beyond the stage boundaries.
        window.addEventListener("pointermove", pointerMove);
        window.addEventListener("pointerup", pointerUp);
        window.addEventListener("pointercancel", pointerUp);

        stage.addEventListener("click", handleClickCapture, true);

        document.addEventListener("keydown", handleKeyboard);

        let resizeFrame;

        window.addEventListener("resize", () => {
            cancelAnimationFrame(resizeFrame);

            resizeFrame = requestAnimationFrame(() => {
                render(false);
            });
        });

        render(false);
    }

    function getCurrentIndex() {
        return currentIndex;
    }

    function consumeClick() {
        return suppressClick;
    }

    return {
        init,
        next,
        previous,
        goTo,
        getCurrentIndex,
        consumeClick,
    };
})();
