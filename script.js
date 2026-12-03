/* =============================================
   MOBILE NAV TOGGLE
============================================= */
const navToggle = document.getElementById("navToggle");
const mainNav   = document.getElementById("main-nav");

if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", isOpen);
        navToggle.innerHTML = isOpen ? "&#10005;" : "&#9776;"; // ✕ / ☰
    });

    // Close nav when any link is tapped
    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("open");
            navToggle.setAttribute("aria-expanded", false);
            navToggle.innerHTML = "&#9776;";
        });
    });

    // Close nav when tapping outside header
    document.addEventListener("click", (e) => {
        if (!e.target.closest("header")) {
            mainNav.classList.remove("open");
            navToggle.setAttribute("aria-expanded", false);
            navToggle.innerHTML = "&#9776;";
        }
    });
}

/* =============================================
   DATA MENU
============================================= */
const buka = true;

const menu = [
    { nama: "Burger",  harga: 25000, img: "Photo.jpg/burger.jpg"  },
    { nama: "Kentang", harga: 15000, img: "Photo.jpg/kentang.jpg" },
    { nama: "Soda",    harga: 25000, img: "Photo.jpg/cocacola.jpg"},
    { nama: "Es Krim", harga: 10000, img: "Photo.jpg/esKrim.jpg"  }
];

/* =============================================
   CART STATE
   cart = { [index]: qty }
============================================= */
const cart = {};

function cartTotal() {
    return Object.entries(cart).reduce((sum, [i, qty]) => sum + menu[i].harga * qty, 0);
}

function cartTotalItems() {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

/* =============================================
   RENDER MENU CARDS
============================================= */
const daftar = document.getElementById("daftar-menu");
const hasil  = document.getElementById("hasil");

// Remove the old <select> + <input jumlah> from the form – they're no longer needed
const oldSelectWrap = document.getElementById("item");
const oldJumlahWrap = document.getElementById("jumlah");
if (oldSelectWrap) oldSelectWrap.closest("label") && oldSelectWrap.previousElementSibling?.remove();
if (oldSelectWrap) oldSelectWrap.remove();
if (oldJumlahWrap) oldJumlahWrap.closest("label") && oldJumlahWrap.previousElementSibling?.remove();
if (oldJumlahWrap) oldJumlahWrap.remove();

menu.forEach((m, i) => {
    const card = document.createElement("div");
    card.className = "kartu";
    card.id = `kartu-${i}`;
    card.innerHTML = `
        <img src="${m.img}" alt="${m.nama}"
             onerror="this.src='https://via.placeholder.com/300x160?text=${encodeURIComponent(m.nama)}'">
        <h3>${m.nama}</h3>
        <p class="harga">Rp ${m.harga.toLocaleString("id-ID")}</p>
        <div class="qty-control" id="qty-ctrl-${i}">
            <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
            <span class="qty-num" id="qty-num-${i}">0</span>
            <button class="qty-btn add" onclick="changeQty(${i}, 1)">+</button>
        </div>`;
    daftar.appendChild(card);
});

/** Add or remove qty for a menu item, then refresh UI */
function changeQty(index, delta) {
    const current = cart[index] || 0;
    const next    = current + delta;

    if (next <= 0) {
        delete cart[index];
    } else if (next > 50) {
        return; // cap at 50
    } else {
        cart[index] = next;
    }

    // Update qty display on card
    document.getElementById(`qty-num-${index}`).textContent = cart[index] || 0;

    // Highlight card when item is in cart
    const kartu = document.getElementById(`kartu-${index}`);
    if (cart[index]) {
        kartu.classList.add("in-cart");
    } else {
        kartu.classList.remove("in-cart");
    }

    renderCart();
}

/* =============================================
   CART PANEL (injected once into #pesan)
============================================= */
function renderCart() {
    let panel = document.getElementById("cart-panel");

    // Build HTML for cart items
    const items = Object.entries(cart);

    if (items.length === 0) {
        if (panel) panel.innerHTML = emptyCartHTML();
        updateCartBadge(0);
        return;
    }

    const totalQty   = cartTotalItems();
    const totalHarga = cartTotal();
    const diskonPct  = totalQty >= 10 ? 20 : totalQty >= 5 ? 10 : 0;
    const finalHarga = totalHarga * (1 - diskonPct / 100);

    const rows = items.map(([i, qty]) => `
        <div class="cart-row">
            <span class="cart-item-name">${menu[i].nama}</span>
            <div class="cart-item-qty">
                <button class="qty-btn sm" onclick="changeQty(${i}, -1)">−</button>
                <span>${qty}</span>
                <button class="qty-btn sm add" onclick="changeQty(${i}, 1)">+</button>
            </div>
            <span class="cart-item-price">Rp ${(menu[i].harga * qty).toLocaleString("id-ID")}</span>
        </div>`).join("");

    const diskonBadge = diskonPct > 0
        ? `<div class="cart-diskon">🎉 Diskon ${diskonPct}% diterapkan!</div>`
        : "";

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "cart-panel";
        // Insert before the form
        const form = document.getElementById("form-pesan");
        form.parentNode.insertBefore(panel, form);
    }

    panel.innerHTML = `
        <div class="cart-header">🛒 Keranjang <span class="cart-badge">${totalQty}</span></div>
        <div class="cart-items">${rows}</div>
        ${diskonBadge}
        <div class="cart-footer">
            <span>Total</span>
            <strong>Rp ${finalHarga.toLocaleString("id-ID")}</strong>
        </div>`;

    updateCartBadge(totalQty);
}

function emptyCartHTML() {
    return `<div class="cart-empty">🛒 Keranjang masih kosong – tambahkan menu di atas!</div>`;
}

function updateCartBadge(count) {
    // Show floating badge on the Pesan nav link if present
    let badge = document.getElementById("cart-nav-badge");
    if (!badge) {
        const pesanLink = document.querySelector('nav a[href="#pesan"]');
        if (pesanLink) {
            badge = document.createElement("span");
            badge.id = "cart-nav-badge";
            badge.className = "cart-nav-badge";
            pesanLink.appendChild(badge);
        }
    }
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? "inline-flex" : "none";
    }
}

// Initial empty cart render
renderCart();

/* =============================================
   PRICING LOGIC
============================================= */
function hitungDiskon(totalQty) {
    if (totalQty >= 10) return 0.80;
    if (totalQty >= 5)  return 0.90;
    return 1;
}

// Console stats
const totalHargaMenu = menu.reduce((t, m) => t + m.harga, 0);
const murah          = menu.filter(m => m.harga < 20000).map(m => m.nama);
console.log("Total harga satu dari tiap menu:", totalHargaMenu);
console.log("Menu murah:", murah);

/* =============================================
   ORDER FORM  (checkout)
============================================= */
document.getElementById("form-pesan").addEventListener("submit", function (e) {
    e.preventDefault();
    hasil.className = "";

    if (!buka) {
        hasil.textContent = "Mohon maaf, toko sedang tutup.";
        hasil.className   = "error";
        return;
    }

    const nama    = document.getElementById("nama").value.trim();
    const catatan = document.getElementById("catatan").value.trim();

    if (!nama) {
        hasil.textContent = "⚠️ Harap isi nama pemesan.";
        hasil.className   = "error";
        return;
    }

    const items = Object.entries(cart);
    if (items.length === 0) {
        hasil.textContent = "⚠️ Keranjang masih kosong. Tambahkan menu terlebih dahulu.";
        hasil.className   = "error";
        return;
    }

    const totalQty   = cartTotalItems();
    const totalHarga = cartTotal();
    const multiplier = hitungDiskon(totalQty);
    const finalHarga = totalHarga * multiplier;
    const diskonPct  = Math.round((1 - multiplier) * 100);

    const itemLines = items
        .map(([i, qty]) => `<li>${qty}× ${menu[i].nama} — Rp ${(menu[i].harga * qty).toLocaleString("id-ID")}</li>`)
        .join("");

    const diskonInfo = diskonPct > 0
        ? `<br>🎉 Diskon <strong>${diskonPct}%</strong> diterapkan!`
        : "";

    hasil.innerHTML = `
        ✅ Pesanan berhasil!<br>
        👤 <strong>${nama}</strong><br>
        <ul style="margin:8px 0 8px 16px;">${itemLines}</ul>
        ${diskonInfo}
        💰 Total: <strong>Rp ${finalHarga.toLocaleString("id-ID")}</strong>
        ${catatan ? `<br>📝 ${catatan}` : ""}`;
    hasil.className = "success";

    // Reset cart after successful order
    Object.keys(cart).forEach(k => delete cart[k]);
    menu.forEach((_, i) => {
        const numEl = document.getElementById(`qty-num-${i}`);
        if (numEl) numEl.textContent = "0";
        document.getElementById(`kartu-${i}`)?.classList.remove("in-cart");
    });
    renderCart();
});

/* =============================================
   CHATBOT
============================================= */
const API_URL = "http://localhost:7860/api/v1/run/3582949e-fb35-4bbb-ad67-84a2b30b95ae";
const API_KEY = "sk-s6rUkqvj_b2Wcfl53nJLLahPbSoBrnuZ-TiQs-Yi3H8";

/** Generate a UUID (v4-compatible) without Node's crypto */
function generateUUID() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for older browsers
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
}

// Reuse session ID across messages
const SESSION_ID = generateUUID();

const chatToggle  = document.getElementById("chat-toggle");
const chatWindow  = document.getElementById("chat-window");
const chatClose   = document.getElementById("chat-close");
const chatMessages= document.getElementById("chat-messages");
const chatInput   = document.getElementById("chat-input");
const chatSend    = document.getElementById("chat-send");
const chatIcon    = document.getElementById("chat-icon");

// Toggle open/close
chatToggle.addEventListener("click", () => {
    const isHidden = chatWindow.classList.toggle("hidden");
    chatIcon.textContent = isHidden ? "💬" : "✖";
    if (!isHidden) chatInput.focus();
});

chatClose.addEventListener("click", () => {
    chatWindow.classList.add("hidden");
    chatIcon.textContent = "💬";
});

// Send on Enter key
chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

chatSend.addEventListener("click", sendMessage);

/** Append a message bubble to the chat */
function appendMessage(role, text) {
    const msgEl = document.createElement("div");
    msgEl.className = `msg ${role}`;

    const avatar = document.createElement("span");
    avatar.className = "msg-avatar";
    avatar.textContent = role === "bot" ? "🤖" : "🧑";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = text;

    msgEl.appendChild(avatar);
    msgEl.appendChild(bubble);
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msgEl;
}

/** Show animated typing indicator */
function showTyping() {
    const msgEl = document.createElement("div");
    msgEl.className = "msg bot typing";
    msgEl.id = "typing-indicator";

    const avatar = document.createElement("span");
    avatar.className = "msg-avatar";
    avatar.textContent = "🤖";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';

    msgEl.appendChild(avatar);
    msgEl.appendChild(bubble);
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/** Remove typing indicator */
function hideTyping() {
    const el = document.getElementById("typing-indicator");
    if (el) el.remove();
}

/** Extract bot reply text from Langflow response */
function extractReply(data) {
    try {
        // Langflow v1 response shape
        const outputs = data.outputs;
        if (outputs && outputs.length > 0) {
            const inner = outputs[0].outputs;
            if (inner && inner.length > 0) {
                const result = inner[0].results;
                if (result && result.message && result.message.text) {
                    return result.message.text;
                }
                // Alternative paths
                const msgs = inner[0].messages;
                if (msgs && msgs.length > 0) return msgs[0].message;
            }
        }
        // Generic fallback – stringify what we got
        return JSON.stringify(data);
    } catch {
        return "Maaf, respons tidak dapat dibaca.";
    }
}

/** Send a user message to the Langflow API */
async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = "";
    chatInput.disabled = true;
    chatSend.disabled  = true;

    appendMessage("user", text);
    showTyping();

    const payload = {
        output_type: "chat",
        input_type:  "chat",
        input_value: text,
        session_id:  SESSION_ID
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": API_KEY
            },
            body: JSON.stringify(payload)
        });

        hideTyping();

        if (!response.ok) {
            appendMessage("bot", `⚠️ Server error: ${response.status} ${response.statusText}. Pastikan Langflow sudah berjalan di localhost:7860.`);
        } else {
            const data = await response.json();
            const reply = extractReply(data);
            appendMessage("bot", reply);
        }
    } catch (err) {
        hideTyping();
        console.error("Chat error:", err);
        appendMessage("bot", "⚠️ Tidak dapat terhubung ke server. Pastikan Langflow berjalan di http://localhost:7860.");
    } finally {
        chatInput.disabled = false;
        chatSend.disabled  = false;
        chatInput.focus();
    }
}

/* =============================================
   WHATSAPP POPUP TOGGLE
============================================= */
function toggleWAPopup() {
    const popup = document.getElementById("wa-popup");
    popup.classList.toggle("hidden");
}

// Close WA popup when clicking outside of it
document.addEventListener("click", function (e) {
    const widget = document.getElementById("wa-widget");
    if (widget && !widget.contains(e.target)) {
        const popup = document.getElementById("wa-popup");
        if (popup) popup.classList.add("hidden");
    }
});
