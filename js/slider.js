// Pita produk bergerak di sisi kanan banner, isinya produk sesuai kategori banner
function slideProducts(category) {
    let rows = ["", ""];
    let index = 0;
    for (let i = 0; i < products.length; i++) {
        const p = products[i];
        if (p.category !== category || !p.image) continue;
        rows[index % 2] +=
            '<a class="mini-card" href="product-detail.html?id=' + p.id + '" tabindex="-1">' +
                '<img src="' + escapeHtml(p.image) + '" alt="" loading="lazy">' +
                "<span>" + escapeHtml(p.name) + "</span>" +
                "<b>" + formatRupiah(p.price) + "</b>" +
            "</a>";
        index++;
    }
    const perRow = Math.ceil(index / 2);
    const duration = Math.max(15, Math.round(perRow * 140 / 42));
    return '<div class="slide-products" aria-hidden="true" style="--row-speed:' + duration + 's">' +
        '<div class="slide-row"><div class="slide-row-track">' + rows[0] + rows[0] + "</div></div>" +
        '<div class="slide-row reverse"><div class="slide-row-track">' + rows[1] + rows[1] + "</div></div>" +
    "</div>";
}

function renderSlider() {
    const container = document.getElementById("slider");
    let slidesHtml = "";
    let dotsHtml = "";
    for (let i = 0; i < homeBanners.length; i++) {
        const b = homeBanners[i];
        slidesHtml +=
            '<div class="slide ' + b.color + '">' +
                '<div class="slide-text"><h2>' + escapeHtml(b.title) + "</h2><p>" + escapeHtml(b.text) + "</p>" +
                '<a class="btn" href="' + escapeHtml(b.link) + '">' + escapeHtml(b.button) + "</a></div>" +
                slideProducts(b.category) +
            "</div>";
        dotsHtml += '<button data-index="' + i + '" aria-label="Banner ' + (i + 1) + '"></button>';
    }
    container.innerHTML =
        '<div class="slide-track" id="slide-track">' + slidesHtml + "</div>" +
        '<button class="slide-arrow left" aria-label="Sebelumnya">‹</button>' +
        '<button class="slide-arrow right" aria-label="Berikutnya">›</button>' +
        '<div class="slide-dots" id="slide-dots">' + dotsHtml + "</div>";

    const track = document.getElementById("slide-track");
    const allDots = document.querySelectorAll("#slide-dots button");
    let number = 0;
    let timer = null;

    function goTo(target) {
        number = (target + homeBanners.length) % homeBanners.length;
        track.style.transform = "translateX(-" + number * 100 + "%)";
        for (let i = 0; i < allDots.length; i++) {
            allDots[i].className = i === number ? "active" : "";
        }
    }
    function startAuto() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // hormati pengaturan "kurangi gerakan"
        timer = setInterval(function () { goTo(number + 1); }, 5000);
    }
    function stop() { clearInterval(timer); }

    container.querySelector(".left").addEventListener("click", function () { goTo(number - 1); });
    container.querySelector(".right").addEventListener("click", function () { goTo(number + 1); });
    for (let i = 0; i < allDots.length; i++) {
        allDots[i].addEventListener("click", function () { goTo(i); });
    }
    container.addEventListener("mouseenter", stop);
    container.addEventListener("mouseleave", startAuto);

    goTo(0);
    startAuto();
}