
// FILE catalog.js  #katalog #pencarian #filter #urutan #riwayat
// #pencarian #cocok-kata
function matchesProduct(p, keyword) {
    const tokens = keyword.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return true;
    const name = p.name.toLowerCase();
    const specWords = (p.specs || []).join(" ").toLowerCase().split(/[^a-z0-9]+/);
    return tokens.every(function (t) {
        return name.includes(t) || specWords.indexOf(t) !== -1;
    });
}

function renderCatalog() {
    const params = new URLSearchParams(location.search);
    let keyword = params.get("search") || "";
    let selectedCategory = params.get("category") || "Semua";
    let sortBy = params.get("sort") || "price-asc";
    if (["price-asc", "price-desc", "name"].indexOf(sortBy) === -1) sortBy = "price-asc";

    const searchInput = document.getElementById("search");
    const sortSelect = document.getElementById("sort");
    const buttonsEl = document.getElementById("category-buttons");
    const cardsEl = document.getElementById("card-grid");
    const countEl = document.getElementById("result-count");
    searchInput.value = keyword;
    sortSelect.value = sortBy;

    // Simpan pilihan filter di URL supaya tombol Kembali dari halaman detail mengembalikan tampilan yang sama
    function syncUrl() {
        const query = new URLSearchParams();
        if (keyword.trim()) query.set("search", keyword.trim());
        if (selectedCategory !== "Semua") query.set("category", selectedCategory);
        if (sortBy !== "price-asc") query.set("sort", sortBy);
        const qs = query.toString();
        try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) {}
    }

    function update() {
        syncUrl();
        let results = [];
        for (let i = 0; i < products.length; i++) {
            const p = products[i];
            const matchesName = matchesProduct(p, keyword);
            const matchesCategory = selectedCategory === "Semua" || p.category === selectedCategory;
            if (matchesName && matchesCategory) results.push(p);
        }

        if (sortBy === "price-asc") results.sort(function (a, b) { return a.price - b.price; });
        if (sortBy === "price-desc") results.sort(function (a, b) { return b.price - a.price; });
        if (sortBy === "name") results.sort(function (a, b) { return a.name.localeCompare(b.name); });

        const allCategories = ["Semua", "Snack", "Makanan", "Minuman"];
        let button = "";
        for (let i = 0; i < allCategories.length; i++) {
            const isActive = allCategories[i] === selectedCategory ? ' class="active"' : "";
            button += "<button" + isActive + ' data-category="' + allCategories[i] + '">' + allCategories[i] + "</button>";
        }
        buttonsEl.innerHTML = button;

        countEl.textContent = "Menampilkan " + results.length + " produk";
        if (results.length === 0) {
            cardsEl.innerHTML =
                '<div class="empty"><div class="emoji">🔎</div><h3>Produk tidak ditemukan</h3>' +
                '<p class="muted">Coba kata kunci lain, atau pilih kategori Semua.</p></div>';
            return;
        }
        let cardsHtml = "";
        for (let i = 0; i < results.length; i++) {
            cardsHtml += productCard(results[i]);
        }
        cardsEl.innerHTML = cardsHtml;
    }

    searchInput.addEventListener("input", function () { keyword = searchInput.value; update(); });
    sortSelect.addEventListener("change", function () { sortBy = sortSelect.value; update(); });
    buttonsEl.addEventListener("click", function (e) {
        const button = e.target.closest("button");
        if (button) {
            selectedCategory = button.getAttribute("data-category");
            update();
        }
    });

    // ----- Riwayat pencarian (disimpan di browser pengunjung) -----
    const HISTORY_KEY = "tifood-search-history";
    const historyEl = document.getElementById("search-history");

    function loadHistory() {
        try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch (e) { return []; }
    }
    function saveHistory(list) {
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function renderHistory() {
        if (!historyEl) return;
        const list = loadHistory();
        if (list.length === 0) { historyEl.innerHTML = ""; return; }
        let html = '<span class="muted">Terakhir dicari:</span>';
        for (let i = 0; i < list.length; i++) {
            html += '<button type="button" class="history-chip" data-term="' + escapeHtml(list[i]) + '">' + escapeHtml(list[i]) + "</button>";
        }
        html += '<button type="button" class="history-clear" id="history-clear">Hapus riwayat</button>';
        historyEl.innerHTML = html;
    }
    function addHistory(term) {
        term = term.trim();
        if (term.length < 2) return;
        if (!products.some(function (p) { return matchesProduct(p, term); })) return;
        let list = loadHistory();
        if (list.length > 0 && term.toLowerCase().indexOf(list[0].toLowerCase()) === 0) {
            list.shift();
        }
        list = list.filter(function (t) { return t.toLowerCase() !== term.toLowerCase(); });
        list.unshift(term);
        saveHistory(list.slice(0, 5));
        renderHistory();
    }

    // Simpan otomatis 0,8 detik setelah pengunjung berhenti mengetik
    let historyTimer = null;
    searchInput.addEventListener("input", function () {
        clearTimeout(historyTimer);
        historyTimer = setTimeout(function () { addHistory(searchInput.value); }, 800);
    });
    searchInput.addEventListener("change", function () {
        clearTimeout(historyTimer);
        addHistory(searchInput.value);
    });

    // #riwayat #klik #hapus
    if (historyEl) {
        historyEl.addEventListener("click", function (e) {
            if (e.target.id === "history-clear") { saveHistory([]); renderHistory(); return; }
            const chip = e.target.closest(".history-chip");
            if (chip) {
                keyword = chip.getAttribute("data-term");
                searchInput.value = keyword;
                update();
            }
        });
    }
    renderHistory();

    update();
}