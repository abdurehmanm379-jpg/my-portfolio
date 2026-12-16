document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    // ------------------------------------------------------------------
    // Toast Helper
    // ------------------------------------------------------------------
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove("show");
        }, 2800);
    }

    // ------------------------------------------------------------------
    // Theme Toggle (Dark / Light Mode)
    // ------------------------------------------------------------------
    const themeToggle = document.getElementById("theme-toggle");
    const themeLabel = document.getElementById("theme-label");

    function applyTheme(theme, announce = false) {
        root.setAttribute("data-theme", theme);
        try {
            localStorage.setItem("portfolio-theme", theme);
        } catch (e) {
            // Ignore storage restrictions
        }
        if (themeLabel) {
            themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
        }
        if (themeToggle) {
            themeToggle.setAttribute(
                "aria-label",
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            );
        }
        if (announce) {
            showToast(theme === "dark" ? "Dark mode enabled" : "Light mode enabled");
        }
    }

    const initialTheme = root.getAttribute("data-theme") || "dark";
    applyTheme(initialTheme, false);

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
            applyTheme(current === "dark" ? "light" : "dark", true);
        });
    }

    // ------------------------------------------------------------------
    // Typing Animation
    // ------------------------------------------------------------------
    const typingEl = document.getElementById("typing");
    const roles = [
        "Full Stack Python Developer",
        "Flask Backend Builder",
        "Web Application Developer",
        "CS Student & Problem Solver"
    ];

    if (typingEl) {
        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = true;

        function tickTyping() {
            const currentRole = roles[roleIndex];
            if (isDeleting) {
                charIndex--;
            } else {
                charIndex++;
            }

            typingEl.textContent = currentRole.substring(0, charIndex);

            let delay = isDeleting ? 45 : 85;
            if (!isDeleting && charIndex === currentRole.length) {
                delay = 1700;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 380;
            }
            setTimeout(tickTyping, delay);
        }

        setTimeout(tickTyping, 1600);
    }

    // ------------------------------------------------------------------
    // Mobile Menu Toggle
    // ------------------------------------------------------------------
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    function closeMenu() {
        if (!menuToggle || !navMenu) return;
        menuToggle.classList.remove("open");
        navMenu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            menuToggle.classList.toggle("open", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });
    }

    // ------------------------------------------------------------------
    // Scroll Effects: Progress Bar, Sticky Nav, Scroll-Spy, Back-to-Top
    // ------------------------------------------------------------------
    const navbar = document.getElementById("navbar");
    const scrollProgress = document.getElementById("scroll-progress");
    const backToTop = document.getElementById("back-to-top");
    const sections = document.querySelectorAll("main section[id]");

    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (scrollProgress && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
            scrollProgress.style.width = `${pct}%`;
        }

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollY > 18);
        }

        if (backToTop) {
            backToTop.classList.toggle("visible", scrollY > 420);
        }

        // Scroll-spy for active navigation link
        const triggerLine = scrollY + 140;
        let currentId = "home";
        sections.forEach((sec) => {
            if (sec.offsetTop <= triggerLine) {
                currentId = sec.id;
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("active", href === `#${currentId}`);
        });
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
        backToTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // ------------------------------------------------------------------
    // Scroll Reveal Animations
    // ------------------------------------------------------------------
    const revealItems = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );

        revealItems.forEach((el) => observer.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add("is-visible"));
    }

    // ------------------------------------------------------------------
    // Project Category Filtering
    // ------------------------------------------------------------------
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.getAttribute("data-filter") || "all";

            filterButtons.forEach((b) => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");

            projectCards.forEach((card) => {
                const cats = (card.getAttribute("data-category") || "").split(" ");
                const matches = filter === "all" || cats.includes(filter);
                card.classList.toggle("hidden", !matches);
                if (matches) {
                    card.classList.add("is-visible");
                }
            });
        });
    });

    // ------------------------------------------------------------------
    // Project Details Modal
    // ------------------------------------------------------------------
    const modal = document.getElementById("project-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalStack = document.getElementById("modal-stack");
    const modalSummary = document.getElementById("modal-summary");
    const modalHighlights = document.getElementById("modal-highlights");
    const modalClose = document.getElementById("modal-close");
    const modalCloseBtn = document.getElementById("modal-close-btn");

    function openProjectModal(card) {
        if (!modal || !card) return;
        modalTitle.textContent = card.getAttribute("data-title") || "";
        modalStack.textContent = card.getAttribute("data-stack") || "";
        modalSummary.textContent = card.getAttribute("data-summary") || "";

        const highlights = (card.getAttribute("data-highlights") || "")
            .split("|")
            .filter(Boolean);
        modalHighlights.innerHTML = "";
        highlights.forEach((item) => {
            const li = document.createElement("li");
            li.textContent = item;
            modalHighlights.appendChild(li);
        });

        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeProjectModal() {
        if (!modal) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".open-modal-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".project-card");
            openProjectModal(card);
        });
    });

    if (modalClose) modalClose.addEventListener("click", closeProjectModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeProjectModal();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeProjectModal();
            closeMenu();
        }
    });

    // ------------------------------------------------------------------
    // Copy Email Button
    // ------------------------------------------------------------------
    document.querySelectorAll(".copy-email-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const email = btn.getAttribute("data-email") || "abdurehmanm379@gmail.com";
            try {
                await navigator.clipboard.writeText(email);
                showToast(`Copied: ${email}`);
            } catch (err) {
                showToast(`Email: ${email}`);
            }
        });
    });

    // ------------------------------------------------------------------
    // Contact Form Submission (/api/contact)
    // ------------------------------------------------------------------
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");
    const submitBtn = document.getElementById("contact-submit");

    function setFeedback(type, text) {
        if (!formFeedback) return;
        formFeedback.className = `form-feedback ${type}`;
        formFeedback.textContent = text;
    }

    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("contact-name").value.trim();
            const email = document.getElementById("contact-email").value.trim();
            const subject = document.getElementById("contact-subject").value.trim();
            const message = document.getElementById("contact-message").value.trim();

            if (name.length < 2) {
                setFeedback("error", "Please enter your name (at least 2 characters).");
                return;
            }
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
                setFeedback("error", "Please enter a valid email address.");
                return;
            }
            if (message.length < 10) {
                setFeedback("error", "Please enter a message of at least 10 characters.");
                return;
            }

            if (submitBtn) submitBtn.disabled = true;
            setFeedback("", "");

            try {
                const res = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, subject, message })
                });
                const payload = await res.json();

                if (!res.ok || !payload.ok) {
                    setFeedback("error", payload.error || "Unable to send message right now.");
                } else {
                    setFeedback("success", payload.message || "Message sent successfully!");
                    contactForm.reset();
                    showToast("Message sent successfully!");
                }
            } catch (err) {
                setFeedback("error", "Network error. Please email abdurehmanm379@gmail.com directly.");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }
});
