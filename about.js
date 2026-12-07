
const currentYear = document.getElementById("CurrentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// Mobile navigation
const menuButton = document.getElementById("MobileMenuButton");
const mainNavigation = document.getElementById("MainNavigation");

if (menuButton && mainNavigation) {
    menuButton.addEventListener("click", () => {
        const isExpanded =
            menuButton.getAttribute("aria-expanded") === "true";

        menuButton.setAttribute("aria-expanded", String(!isExpanded));

        menuButton.setAttribute(
            "aria-label",
            isExpanded ? "Open navigation menu" : "Close navigation menu"
        );

        mainNavigation.classList.toggle("open", !isExpanded);
    });

    // Close the menu after selecting a navigation link
    mainNavigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mainNavigation.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
        });
    });

    // Close the mobile menu if the window becomes desktop-sized
    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) {
            mainNavigation.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
        }
    });
}
