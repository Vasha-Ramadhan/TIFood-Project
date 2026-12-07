// FILE layout.js  #navbar #footer #semua-halaman //
const socialIcons = {
    instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11a4 4 0 1 1-4-4"/><path d="M14 3c.4 2.4 2 4 5 4.2"/></svg>'
};

function renderSocialIcons() {
    let results = "";
    for (const name in social) {
        if (social[name]) {
        results += '<a href="' + escapeHtml(social[name]) + '" target="_blank" rel="noopener" aria-label="' + name + '">' + socialIcons[name] + "</a>";
        }
    }
    return '<div class="social">' + results + "</div>";
}

// #membuat navbar dan footer //
function renderLayout(page) {
    const atLocation = (page === "home" && location.hash === "#lokasi");
    document.getElementById("topbar").innerHTML =
        '<div class="container">' +
            '<a href="index.html"><img class="logo" src="img/logo.png" alt="TIFood"></a>' +
            "<nav>" +
                '<span class="nav-pill" aria-hidden="true"></span>' +
                '<a href="index.html" id="nav-home"' + (page === "home" && !atLocation ? ' class="active" aria-current="page"' : "") + ">Beranda</a>" +
                '<a href="index.html#lokasi" id="nav-location"' + (atLocation ? ' class="active" aria-current="location"' : "") + ">Lokasi</a>" +
                '<a href="catalog.html"' + (page === "catalog" ? ' class="active" aria-current="page"' : "") + ">Katalog</a>" +
            "</nav>" +
        "</div>";

    setupNavPill();
    if (page === "home") setupLocationNav();

    document.getElementById("footer").innerHTML =
        '<div class="container footer-body">' +
            "<div>" +
                '<img class="footer-logo" src="img/logo.png" alt="TIFood">' +
                "<p>Stan jajan di Gedung TI Polije, dikelola HMJTI.</p>" +
                renderSocialIcons() +
            "</div>" +
            "<div><h4>Menu</h4>" +
                '<a href="index.html">Beranda</a><a href="index.html#lokasi">Lokasi stan</a><a href="catalog.html">Katalog produk</a>' +
                '<a href="' + whatsappLink("") + '" target="_blank" rel="noopener">WhatsApp penjaga</a>' +
            "</div>" +
            "<div><h4>Lokasi &amp; jam buka</h4><p>" + escapeHtml(shop.building) + "<br>" + escapeHtml(shop.spot) + "</p>" +
                "<p>Senin–Jumat<br>" + shop.openTime + "–" + shop.closeTime + "</p>" +
                '<a href="' + mapsLink() + '" target="_blank" rel="noopener">Buka di Google Maps</a></div>' +
        "</div>" +
        '<div class="footer-bottom">© ' + new Date().getFullYear() + ' TIFood </div>';
}

// #navbar #garis-oranye #posisi //
function moveNavPill () {
    const nav = document.querySelector(".topbar nav");
    const pill = nav.querySelector(".nav-pill");
    const active = nav.querySelector("a.active");
    if (!active) {
        pill.style.opacity = "0";
        return;
    }

    const padX = parseFloat(getComputedStyle(active).paddingLeft);
    pill.style.opacity = "1";
    pill.style.width = (active.offsetWidth - padX * 2) + "px";
    pill.style.height = "3px";
    pill.style.transform = "translate(" + (active.offsetLeft + padX) + "px, " + (active.offsetTop + active.offsetHeight - 8) + "px)";
}
function setupNavPill () {
    moveNavPill();
    const enable = function () {
        moveNavPill();
        document.querySelector(".nav-pill").classList.add("ready");
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(enable);
    else window.addEventListener("load", enable);
    window.addEventListener("resize", moveNavPill);
    window.addEventListener("load", moveNavPill);
}

// #scroll #lokasi
function scrollToLocation (smooth) {
    const section = document.getElementById("lokasi");
    if (!section) return;
    section.classList.add("visible");
    const root = document.documentElement;
    if (!smooth) root.style.scrollBehavior = "auto";
    section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    root.style.scrollBehavior = "";
}

// #menu-aktif #scroll #lokasi
function setupLocationNav () {
    const section = document.getElementById("lokasi");
    const homeLink = document.getElementById("nav-home");
    const locationLink = document.getElementById("nav-location");
    if (!section) return;

    if (location.hash === "#lokasi") {
        let userScrolled = false;
        const stop = function () { userScrolled = true; };
        window.addEventListener("wheel", stop, { once: true, passive: true });
        window.addEventListener("touchstart", stop, { once: true, passive: true });
        window.addEventListener("keydown", stop, { once: true });

        const align = function () { if (!userScrolled) scrollToLocation(false); };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
        window.addEventListener("load", align);
}

    locationLink.addEventListener("click", function (e) {
        e.preventDefault();
        scrollToLocation(true);
        history.replaceState(null, "", "#lokasi");
    });
    function goHomeTop(e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        history.replaceState(null, "", location.pathname);
    }
    homeLink.addEventListener("click", goHomeTop);
    const logoLink = document.querySelector(".topbar .container > a");
    if (logoLink) logoLink.addEventListener("click", goHomeTop);

    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(function (entries) {
        const atLocation = entries[0].isIntersecting;
        locationLink.classList.toggle("active", atLocation);
        homeLink.classList.toggle("active", !atLocation);
        if (atLocation) {
            locationLink.setAttribute("aria-current", "location");
            homeLink.removeAttribute("aria-current");
        } else {
            homeLink.setAttribute("aria-current", "page");
            locationLink.removeAttribute("aria-current");
        }
        moveNavPill();
    }, { rootMargin: "-45% 0px -45% 0px" });
    observer.observe(section);
}