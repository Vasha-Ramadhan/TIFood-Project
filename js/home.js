const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const dayKeyByIndex = ["", "monday", "tuesday", "wednesday", "thursday", "friday", ""];
const weekdayKeys = ["monday", "tuesday", "wednesday", "thursday", "friday"];

function renderHome () {
    const now = nowWIB();
    const day = now.getDay();
    const hour = now.getHours();

    renderHero();
    renderSlider();
    renderDuty(day, hour);
    renderCategories();
    renderSteps();
    renderSchedule(day, hour);
    renderLocationPhoto();
    renderLocation();
    setupScheduleDialog();

    document.getElementById("whatsapp-button").href = whatsappLink("Halo, saya mau tanya soal produk TIFood");
}

/* ---------- Hero: judul, pencarian dengan saran, kartu produk mengambang ---------- */
function renderHero () {
    const status = shopStatus();
    const isOpen = status.isOpen;

    let tiltedTagsHtml = "";
    for (let i = 0; i < 3; i++) {
        const p = findProduct(favoriteNames[i]);
        if (p) {
            tiltedTagsHtml +=
                '<a class="tilted-tag ' + categoryClass(p) + '" href="product-detail.html?id=' + p.id + '">' +
                    '<div class="emoji">' + productImage(p) + "</div>" +
                    "<b>" + escapeHtml(p.name) + "</b>" +
                    '<span class="price-tag">' + formatRupiah(p.price) + "</span>" +
                    '<span class="tag-hint">Lihat detail →</span>' +
                "</a>";
        }
    }

    let chipsHtml = "";
    for (let i = 0; i < favoriteNames.length; i++) {
        const p = findProduct(favoriteNames[i]);
        if (p) chipsHtml += '<a href="product-detail.html?id=' + p.id + '">' + escapeHtml(p.name) + "</a>";
    }

    const statusText = isOpen ? "Stan Buka Sekarang" : "Stan Sedang Tutup";
    const hoursText = isOpen ? "Buka Senin–Jumat, " + shop.openTime + "–" + shop.closeTime : status.message;

    document.getElementById("hero").innerHTML =
        '<div class="container">' +
            "<div>" +
                '<span class="status' + (isOpen ? "" : " closed") + '"><i></i>' + statusText + "</span>" +
                '<p class="hours">' + escapeHtml(hoursText) + "</p>" +
                '<h1>Lagi pengen <span class="nowrap"><span class="rotator" id="rotator">ngemil</span>?</span></h1>' +
                '<p class="lead">Snack mulai ' + formatRupiah(lowestPrice()) + ", makanan hangat, dan kopi di " + escapeHtml(shop.building) + ". Cek dulu di sini, lalu mampir ke stan TIFood.</p>" +
                '<form class="hero-search" action="catalog.html" autocomplete="off">' +
                    '<input id="hero-search-input" name="search" placeholder="Cari: Oreo, Pop Mie, Americano" aria-label="Cari produk" aria-controls="suggest">' +
                    '<button class="btn" type="submit">Cari</button>' +
                    '<div class="suggest" id="suggest" hidden></div>' +
                "</form>" +
                '<div class="quick-chips"><span>Populer:</span>' + chipsHtml + "</div>" +
                '<p class="hero-location"> 📍 ' + escapeHtml(shop.spot) + '</p>' +  
            "</div>" +
            '<div class="hero-showcase">' + tiltedTagsHtml + "</div>" +
        "</div>";

    setupRotator();
    setupSuggestions();
}

function setupRotator () {
    const el = document.getElementById("rotator");
    const words = ["ngemil", "makan ", "minum", "ngopi"];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0;
    setInterval(function () {
        el.classList.add("out");
        setTimeout(function () {
            index = (index + 1) % words.length;
            el.textContent = words[index];
            el.classList.remove("out");
        }, 300);
    }, 2600);
}

// Saran produk muncul saat mengetik di kotak pencarian
function setupSuggestions () {
    const input = document.getElementById("hero-search-input");
    const box = document.getElementById("suggest");

    function close () { box.hidden = true; }

    input.addEventListener("input", function () {
        const keyword = input.value.toLowerCase().trim();
        if (!keyword) { close(); return; }

        let html = "";
        let count = 0;
        for (let i = 0; i < products.length && count < 5; i++) {
            const p = products[i];
            if (p.name.toLowerCase().includes(keyword)) {
                html +=
                    '<a href="product-detail.html?id=' + p.id + '">' +
                        '<span class="suggest-img">' + productImage(p) + "</span>" +
                        "<span>" + escapeHtml(p.name) + "<small>" + escapeHtml(p.category) + "</small></span>" +
                        "<b>" + formatRupiah(p.price) + "</b>" +
                    "</a>";
                count++;
            }
        }
        if (count === 0) {
            html = '<p class="suggest-empty">Belum ada "' + escapeHtml(input.value) + '". Coba kata lain, ya.</p>';
        } else {
            html += '<button type="submit" class="suggest-all">Lihat semua hasil untuk "' + escapeHtml(input.value) + '" →</button>';
        }
        box.innerHTML = html;
        box.hidden = false;
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") close();
        if (e.key === "ArrowDown" && !box.hidden) {
            const first = box.querySelector("a, button");
            if (first) { e.preventDefault(); first.focus(); }
        }
    });
    box.addEventListener("keydown", function (e) {
        const items = Array.prototype.slice.call(box.querySelectorAll("a, button"));
        const index = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown" && index < items.length - 1) { e.preventDefault(); items[index + 1].focus(); }
        if (e.key === "ArrowUp") { e.preventDefault(); (index > 0 ? items[index - 1] : input).focus(); }
        if (e.key === "Escape") { close(); input.focus(); }
    });
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".hero-search")) close();
    });
}

/* ---------- Pita berjalan: kalimat ajakan diselingi produk ---------- */
function renderTicker () {
    let withPhoto = products.filter(function (p) { return p.image; });
    if (withPhoto.length < 8) withPhoto = products;
    const step = Math.max(1, Math.floor(withPhoto.length / (tickerMessages.length * 2)));

    let oneRound = "";
    let productIndex = 0;
    for (let i = 0; i < tickerMessages.length; i++) {
        oneRound += '<span class="msg">' + escapeHtml(tickerMessages[i]) + "</span>";
        for (let k = 0; k < 2; k++) {
            const p = withPhoto[productIndex % withPhoto.length];
            productIndex += step;
            const photo = p.image ? '<img src="' + escapeHtml(p.image) + '" alt="" loading="lazy">' : "";
            oneRound += "<span>" + photo + escapeHtml(p.name) + " " + formatRupiah(p.price) + "</span>";
        }
    }
    document.getElementById("ticker").innerHTML = oneRound + oneRound;
}

/* ---------- Kartu kecil "yang jaga sekarang" ---------- */
function renderDuty (day, hour) {
    let title = "";
    let detail = "";
    const dayKey = dayKeyByIndex[day];

    if (!dayKey) {
        title = "Hari ini " + dayNames[day] + ", stan libur";
        detail = "Sampai jumpa hari Senin pukul " + shop.openTime + "!";
    } else {
        let current = null;
        let next = null;
        for (let i = 0; i < shiftSchedule.length; i++) {
            const startHour = Number(shiftSchedule[i].time.slice(0, 2));
            if (startHour === hour) current = shiftSchedule[i];
            if (startHour > hour && !next) next = shiftSchedule[i];
        }
        if (current) {
            title = "Yang jaga sekarang: <b>" + escapeHtml(current[dayKey]) + "</b>";
            detail = "Shift " + current.time + (next ? " · Berikutnya " + escapeHtml(next[dayKey]) + " (" + next.time.slice(0, 5) + ")" : " · Shift terakhir hari ini");
        } else if (next) {
            title = "Belum ada yang jaga";
            detail = "Piket pertama: " + escapeHtml(next[dayKey]) + ", pukul " + next.time.slice(0, 5);
        } else {
            title = "Piket hari ini sudah selesai";
            detail = "Buka lagi " + (day === 5 ? "Senin" : "besok") + " pukul " + shop.openTime;
        }
    }

    document.getElementById("duty").innerHTML =
        '<div class="duty-text"><h2>' + title + "</h2><p>" + detail + "</p></div>" +
        '<button class="btn small dark" type="button" id="open-schedule">📅 Jadwal &amp; tempat piket</button>';
}

/* ---------- Kategori & produk favorit ---------- */
function renderCategories () {
    const categoryList = [
        ["Snack",   "Camilan manis & gurih untuk teman kuliah"],
        ["Makanan", "Menu mengenyangkan & siap santap"],
        ["Minuman", "Kopi, teh dingin, dan pelepas dahaga"]
    ];
    const perCategory = 5;
    const interval = 3000;

    let tilesHtml = "";
    const picksByCategory = [];
    for (let i = 0; i < categoryList.length; i++) {
        const name = categoryList[i][0];
        const description = categoryList[i][1];
        let count = 0;
        const picks = [];
        for (let k = 0; k < products.length; k++) {
            if (products[k].category !== name) continue;
            count++;
            if (products[k].image && picks.length < perCategory) picks.push(products[k]);
        }
        picksByCategory.push(picks);

        let slides = "";
        for (let k = 0; k <= picks.length; k++) {
            slides += '<div class="cat-slide-item"><img src="' + escapeHtml(picks[k % picks.length].image) + '" alt="" loading="lazy"></div>';
        }
        let dots = "";
        for (let k = 0; k < picks.length; k++) {
            dots += "<i" + (k === 0 ? ' class="active"' : "") + "></i>";
        }

        tilesHtml +=
            '<a class="cat-' + name.toLowerCase() + '" href="catalog.html?category=' + name + '">' +
                '<div class="cat-box" aria-hidden="true">' +
                    '<div class="cat-box-top"><small>Contoh menu</small><b class="cat-price">' + formatRupiah(picks[0].price) + "</b></div>" +
                    '<div class="cat-slide"><div class="cat-slide-track">' + slides + "</div></div>" +
                    '<div class="cat-box-bottom"><span class="cat-name">' + escapeHtml(picks[0].name) + '</span><div class="cat-dots">' + dots + "</div></div>" +
                "</div>" +
                '<div class="cat-foot">' +
                    "<div>" +
                        "<h3>" + name + "</h3>" +
                        '<p class="cat-desc">' + description + "</p>" +
                        '<span class="cat-count">' + count + " produk</span>" +
                    "</div>" +
                    '<span class="cat-go" aria-hidden="true">›</span>' +
                "</div>" +
            "</a>";
    }
    document.getElementById("categories").innerHTML = tilesHtml;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const boxes = document.querySelectorAll(".cat-box");
    for (let i = 0; i < boxes.length; i++) {
        setupCategorySlide(boxes[i], picksByCategory[i], interval, i * 1000);
    }
}

function setupCategorySlide (box, picks, interval, delay) {
    const track = box.querySelector(".cat-slide-track");
    const dots = box.querySelectorAll(".cat-dots i");
    const nameEl = box.querySelector(".cat-name");
    const priceEl = box.querySelector(".cat-price");
    const count = picks.length;
    if (count <= 1) return;
    let position = 0;

    function showInfo (index) {
        nameEl.textContent = picks[index].name;
        priceEl.textContent = formatRupiah(picks[index].price);
        for (let k = 0; k < dots.length; k++) {
            dots[k].classList.toggle("active", k === index);
        }
    }

    setTimeout(function () {
        setInterval(function () {
            if (box.closest("a").matches(":hover")) return;

            position++;
            track.style.transition = "transform .6s ease";
            track.style.transform = "translateX(-" + position * 100 + "%)";
            showInfo(position % count);

            if (position === count) {
                setTimeout(function () {
                    track.style.transition = "none";
                    track.style.transform = "translateX(0)";
                    position = 0;
                }, 650);
            }
        }, interval);
    }, delay);
}


/* ---------- Cara beli: tiap langkah bisa diklik ---------- */
function renderSteps () {
    document.getElementById("step-whatsapp").href = whatsappLink("Halo, saya mau tanya stok di TIFood");
    document.getElementById("step-place").textContent = shop.building + " " + shop.spot.toLowerCase();
}

/* ---------- Jadwal piket lengkap (di dalam pop-up) ---------- */
function renderSchedule (day, hour) {
    const dayKey = dayKeyByIndex[day];
    let rows = "";
    for (let i = 0; i < shiftSchedule.length; i++) {
        const s = shiftSchedule[i];
        const rowStartHour = Number(s.time.slice(0, 2));
        const currentRowClass = (dayKey && hour === rowStartHour) ? ' class="current-hour"' : "";
        rows += "<tr" + currentRowClass + "><td>" + s.time + "</td>";
        for (let k = 0; k < weekdayKeys.length; k++) {
            const todayClass = dayKey === weekdayKeys[k] ? ' class="today"' : "";
            rows += "<td" + todayClass + ">" + escapeHtml(s[weekdayKeys[k]]) + "</td>";
        }
        rows += "</tr>";
    }
    document.getElementById("schedule-body").innerHTML = rows;

    const columnHeaders = document.querySelectorAll(".schedule th");
    for (let k = 0; k < weekdayKeys.length; k++) {
        if (dayKey === weekdayKeys[k]) columnHeaders[k + 1].className = "today";
    }

    document.getElementById("schedule-place").innerHTML =
        "<div><small>Tempat piket</small><b>" + escapeHtml(shop.building) + ", " + escapeHtml(shop.spot.toLowerCase()) + "</b></div>" +
        "<div><small>Dikelola oleh</small><b>" + escapeHtml(shop.manager) + "</b></div>" +
        "<div><small>Jam buka</small><b>Senin–Jumat, " + shop.openTime + "–" + shop.closeTime + "</b></div>" +
        '<p class="muted">' + escapeHtml(shop.address) + "</p>" +
        '<a class="btn small" href="' + mapsLink() + '" target="_blank" rel="noopener">📍 Buka di Google Maps</a>';
}

function setupScheduleDialog () {
    const dialog = document.getElementById("schedule-dialog");
    const openButton = document.getElementById("open-schedule");

    openButton.addEventListener("click", function () {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
    });
    dialog.querySelector(".dialog-close").addEventListener("click", function () { dialog.close(); });

    dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close();
    });
}

/* ---------- Lokasi stan ---------- */

function renderLocationPhoto () {
    let points = "";
    for (let i = 0; i < shop.photoPoints.length; i++) {
        const item = shop.photoPoints[i];
        const cut = item.indexOf(" ");
        points += '<li><span class="point-icon">' + escapeHtml(item.slice(0, cut)) + "</span>" +
                "<span>" + escapeHtml(item.slice(cut + 1)) + "</span></li>";
    }
    document.getElementById("location-photo").innerHTML =
        '<img src="' + shop.photo + '" alt="Foto stan TIFood di ' + escapeHtml(shop.building) + '" loading="lazy">' +
        '<div class="location-photo-text">' +
            "<h3>" + escapeHtml(shop.photoTitle) + "</h3>" +
            "<p>" + escapeHtml(shop.photoCaption) + "</p>" +
            '<ul class="location-points">' + points + "</ul>" +
        "</div>";
}

function renderLocation () {
    document.getElementById("location").innerHTML =
        '<div class="location-info">' +
            '<span class="location-pin">📍 ' + escapeHtml(shop.building) + "</span>" +
            "<h3>" + escapeHtml(shop.spot) + "</h3>" +
            "<p>Begitu masuk " + escapeHtml(shop.building) + ", stan TIFood langsung kelihatan di dekat pintu masuk lantai 1. Mampir di sela kuliah, ya!</p>" +
            '<ul class="location-facts">' +
                "<li><span>🕗</span><div><small>Jam buka</small>Senin–Jumat, " + shop.openTime + "–" + shop.closeTime + "</div></li>" +
                "<li><span>🏫</span><div><small>Alamat</small>" + escapeHtml(shop.address) + "</div></li>" +
            "</ul>" +
            '<a class="btn" href="' + mapsLink() + '" target="_blank" rel="noopener">Buka di Google Maps</a>' +
        "</div>" +
        '<div class="location-map">' +
            '<iframe title="Peta lokasi TIFood" loading="lazy" referrerpolicy="no-referrer-when-downgrade" ' +
                'src="https://maps.google.com/maps?q=' + encodeURIComponent(shop.mapsQuery) + '&z=17&output=embed"></iframe>' +
        "</div>";
}

function lowestPrice () {
    let cheapest = products[0].price;
    for (let i = 0; i < products.length; i++) {
        if (products[i].price < cheapest) cheapest = products[i].price;
    }
    return cheapest;
}