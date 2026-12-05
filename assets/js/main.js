/* =========================================
   WINTER CREW 2027
   MAIN APPLICATION
========================================= */

const WinterCrew = (() => {
    const track = document.querySelector("#team-track");

    const modal = document.querySelector("#member-modal");
    const modalContent = document.querySelector(".member-modal__content");
    const modalImage = document.querySelector("#modal-image");
    const modalName = document.querySelector("#modal-name");
    const modalRole = document.querySelector("#modal-role");
    const modalDescription = document.querySelector("#modal-description");

    const closeButton = document.querySelector("#close-modal");

    let memberElements = [];
    let lastFocusedElement = null;

    // -------------------------------------
    // CREATE ORNAMENT
    // -------------------------------------

    function createMember(member) {
        const article = document.createElement("article");

        article.className = "team-member is-clickable";
        article.dataset.memberId = member.id;
        article.style.setProperty("--member-color", member.color);
        article.style.setProperty("--member-accent", member.accent);
        article.style.setProperty(
            "--image-position",
            member.position || "center",
        );

        article.setAttribute(
            "aria-label",
            `${member.name}, ${member.role}. Open profile.`,
        );

        article.setAttribute("role", "button");
        article.tabIndex = 0;

        // Hanging string
        const hanger = document.createElement("div");
        hanger.className = "team-member__hanger";
        hanger.setAttribute("aria-hidden", "true");

        // Ornament body — swings independently of slider positioning.
        const body = document.createElement("div");
        body.className = "team-member__body";

        // Metallic cap
        const cap = document.createElement("div");
        cap.className = "team-member__cap";
        cap.setAttribute("aria-hidden", "true");

        // Glass sphere
        const sphere = document.createElement("div");
        sphere.className = "team-member__sphere";

        const image = document.createElement("img");
        image.className = "team-member__image";
        image.src = member.image;
        image.alt = "";
        image.loading = "eager";
        image.draggable = false;

        const reflection = document.createElement("div");
        reflection.className = "team-member__reflection";
        reflection.setAttribute("aria-hidden", "true");

        sphere.append(image, reflection);

        // Name and humorous role
        const label = document.createElement("div");
        label.className = "team-member__label";

        const name = document.createElement("h3");
        name.className = "team-member__name";
        name.textContent = member.name;

        const role = document.createElement("span");
        role.className = "team-member__role";
        role.textContent = member.role;

        label.append(name, role);

        body.append(cap, sphere, label);
        article.append(hanger, body);

        // Image fallback
        image.addEventListener("error", () => {
            image.style.display = "none";
            sphere.classList.add("has-no-image");
        });

        return article;
    }

    // -------------------------------------
    // RENDER TEAM
    // -------------------------------------

    function renderTeam() {
        if (!track || !Array.isArray(teamMembers)) return [];

        const fragment = document.createDocumentFragment();

        teamMembers.forEach((member) => {
            fragment.appendChild(createMember(member));
        });

        track.replaceChildren(fragment);

        memberElements = [...track.querySelectorAll(".team-member")];

        return memberElements;
    }

    // -------------------------------------
    // OPEN MEMBER MODAL
    // -------------------------------------

    function openMember(member) {
        if (!member || !modal) return;

        lastFocusedElement = document.activeElement;

        modalImage.src = member.image;
        modalImage.alt = member.name;

        modalImage.style.display = "";

        modalImage.onerror = () => {
            modalImage.style.display = "none";
        };

        modalName.textContent = member.name;
        modalRole.textContent = member.role;
        modalDescription.textContent = member.description;

        modal.setAttribute("aria-hidden", "false");
        modal.inert = false;

        modal.style.visibility = "visible";
        modal.style.pointerEvents = "auto";

        document.body.classList.add("modal-open");

        if (window.gsap) {
            gsap.to(modal, {
                opacity: 1,
                duration: 0.4,
                ease: "power2.out",
            });

            gsap.fromTo(
                modalContent,
                {
                    y: 35,
                    scale: 0.94,
                },
                {
                    y: 0,
                    scale: 1,
                    duration: 0.65,
                    ease: "power3.out",
                },
            );
        } else {
            modal.style.opacity = "1";
        }

        closeButton?.focus();
    }

    // -------------------------------------
    // CLOSE MEMBER MODAL
    // -------------------------------------

    function closeMember() {
        if (!modal || modal.inert) return;

        const finishClose = () => {
            modal.style.visibility = "hidden";
            modal.style.pointerEvents = "none";

            modal.setAttribute("aria-hidden", "true");
            modal.inert = true;

            document.body.classList.remove("modal-open");

            lastFocusedElement?.focus();
        };

        if (window.gsap) {
            gsap.to(modal, {
                opacity: 0,
                duration: 0.3,
                ease: "power2.in",
                onComplete: finishClose,
            });

            gsap.to(modalContent, {
                y: 20,
                scale: 0.96,
                duration: 0.3,
                ease: "power2.in",
            });
        } else {
            finishClose();
        }
    }

    // -------------------------------------
    // MODAL EVENTS
    // -------------------------------------

    function initModal() {
        const stage = document.querySelector("#team-stage");
        const modal = document.querySelector("#member-modal");

        if (!stage || !modal) return;

        // Open modal when clicking an ornament
        stage.addEventListener("click", (event) => {
            const target = event.target;

            if (!(target instanceof Element)) return;

            const memberElement = target.closest(".team-member");

            if (!memberElement || !stage.contains(memberElement)) return;

            if (WinterSlider.consumeClick()) return;

            const memberId = Number(memberElement.dataset.memberId);

            const member = teamMembers.find((item) => item.id === memberId);

            if (!member) return;

            openMember(member);
        });

        // Keyboard support
        stage.addEventListener("keydown", (event) => {
            const memberElement = event.target.closest(".team-member");

            if (!memberElement) return;

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();

                const memberId = Number(memberElement.dataset.memberId);
                const member = teamMembers.find((item) => item.id === memberId);

                if (member) openMember(member);
            }
        });

        // Close button
        closeButton?.addEventListener("click", closeMember);

        // Backdrop
        modal.querySelectorAll("[data-close-modal]").forEach((element) => {
            element.addEventListener("click", closeMember);
        });

        // Escape
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !modal.inert) {
                closeMember();
            }
        });
    }

    // -------------------------------------
    // APPLICATION INITIALIZATION
    // -------------------------------------

    function init() {
        if (!track || !teamMembers?.length) return;

        WinterSnow.init();

        const elements = renderTeam();

        // Set slider positions before entrance animations.
        WinterSlider.init(elements);

        // Add GSAP effects.
        WinterAnimations.init(elements);

        // Add profile interactions.
        initModal();

        // The sound control is a visual placeholder for now.
        modal?.setAttribute("aria-hidden", "true");
        modal.inert = true;
    }

    return { init };
})();

// -----------------------------------------
// START APPLICATION
// -----------------------------------------

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", WinterCrew.init, {
        once: true,
    });
} else {
    WinterCrew.init();
}
