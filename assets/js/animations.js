/* =========================================
   WINTER CREW 2027
   GSAP ANIMATIONS
========================================= */

const WinterAnimations = (() => {
    const gsap = window.gsap;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    let members = [];
    let entranceTimeline = null;

    function init(elements) {
        members = elements;

        if (!gsap || !members.length) return;

        if (reducedMotion) {
            gsap.set(members, {
                opacity: 1,
                scale: 1,
                rotation: 0,
            });

            return;
        }

        entrance();
        createSwingAnimations();
        initGlassInteraction();
    }

    function entrance() {
        entranceTimeline = gsap.timeline();

        entranceTimeline
            .from(".header > *", {
                y: -20,
                opacity: 0,
                duration: 0.8,
                stagger: 0.12,
            })
            .from(
                ".hero > *",
                {
                    y: 25,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.13,
                },
                "-=0.45",
            )
            .from(
                members,
                {
                    opacity: 0,
                    scale: 0.65,
                    duration: 1.15,
                    stagger: 0.1,
                    ease: "elastic.out(1, 0.7)",
                },
                "-=0.25",
            )
            .from(
                ".team-navigation > *",
                {
                    opacity: 0,
                    y: 15,
                    duration: 0.6,
                    stagger: 0.1,
                },
                "-=0.45",
            )
            .from(
                ".footer > *",
                {
                    opacity: 0,
                    duration: 0.6,
                    stagger: 0.1,
                },
                "-=0.4",
            );
    }

    function createSwingAnimations() {
        members.forEach((member, index) => {
            const body = member.querySelector(".team-member__body");

            if (!body) return;

            const rotation = index % 2 === 0 ? 2.5 : -2.5;

            gsap.to(body, {
                rotation,
                duration: 3 + Math.random() * 2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: index * 0.2,
            });
        });
    }

    // -------------------------------------
    // GLASS REFLECTION / MOUSE INTERACTION
    // -------------------------------------

    function initGlassInteraction() {
        members.forEach((member) => {
            const sphere = member.querySelector(".team-member__sphere");

            const reflection = member.querySelector(".team-member__reflection");

            if (!sphere || !reflection) return;

            member.addEventListener("pointermove", (event) => {
                const rect = sphere.getBoundingClientRect();

                const x = ((event.clientX - rect.left) / rect.width) * 100;

                const y = ((event.clientY - rect.top) / rect.height) * 100;

                gsap.to(reflection, {
                    background: `
                        radial-gradient(
                            circle at ${x}% ${y}%,
                            rgba(255,255,255,.85),
                            rgba(255,255,255,.18) 12%,
                            transparent 42%
                        ),
                        linear-gradient(
                            120deg,
                            transparent 35%,
                            rgba(255,255,255,.12) 50%,
                            transparent 65%
                        )
                    `,
                    duration: 0.35,
                    ease: "power2.out",
                });
            });

            member.addEventListener("pointerleave", () => {
                gsap.to(reflection, {
                    opacity: 0.85,
                    duration: 0.5,
                });

                gsap.to(reflection, {
                    clearProps: "background",
                    delay: 0.5,
                });
            });
        });
    }

    // -------------------------------------
    // MEMBER TRANSITION
    // -------------------------------------

    function transition(element, properties, duration = 0.7) {
        if (!gsap) return;

        gsap.to(element, {
            ...properties,
            duration,
            ease: "power3.out",
            overwrite: "auto",
        });
    }

    return {
        init,
        transition,
    };
})();
