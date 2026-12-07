
/* ========================================
   TAALIM ENGLISH MOROCCO
   COMMUNITY PAGE JAVASCRIPT
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // MOBILE NAVIGATION
    // ========================================

    const menuButton = document.getElementById("MobileMenuButton");
    const navigation = document.getElementById("MainNavigation");

    function closeMenu() {
        if (!menuButton || !navigation) return;

        menuButton.classList.remove("is-open");
        navigation.classList.remove("is-open");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
    }

    function openMenu() {
        if (!menuButton || !navigation) return;

        menuButton.classList.add("is-open");
        navigation.classList.add("is-open");

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");
    }

    if (menuButton && navigation) {

        menuButton.addEventListener("click", () => {
            const isOpen = menuButton.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Close after selecting a navigation link
        navigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        // Close when clicking outside the menu
        document.addEventListener("click", (event) => {
            const clickedInsideMenu = navigation.contains(event.target);
            const clickedButton = menuButton.contains(event.target);

            if (!clickedInsideMenu && !clickedButton) {
                closeMenu();
            }
        });

        // Close with Escape
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
                menuButton.focus();
            }
        });

        // Close mobile navigation when returning to desktop
        window.addEventListener("resize", () => {
            if (window.innerWidth > 800) {
                closeMenu();
            }
        });
    }


    // ========================================
    // AUTOMATIC FOOTER YEAR
    // ========================================

    const currentYear = document.getElementById("CurrentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

});
