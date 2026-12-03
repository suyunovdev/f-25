// ===== Savat logikasi (ikkala sahifada ham ishlaydi) =====
// localStorage — brauzer xotirasi. Sahifa yangilansa ham ma'lumot yo'qolmaydi.
const SAVAT_KALITI = "savat";

function savatniOlish() {
  const matn = localStorage.getItem(SAVAT_KALITI);
  return matn ? JSON.parse(matn) : {};
}

function savatniSaqlash(savat) {
  localStorage.setItem(SAVAT_KALITI, JSON.stringify(savat));
}

function savatgaQoshish(id) {
  const savat = savatniOlish();
  savat[id] = (savat[id] || 0) + 1;
  savatniSaqlash(savat);
  savatSoni();
}

function soniniOzgartirish(id, ozgarish) {
  const savat = savatniOlish();
  savat[id] = (savat[id] || 0) + ozgarish;
  if (savat[id] <= 0) delete savat[id];
  savatniSaqlash(savat);
  savatSoni();
}

function savatdanOchirish(id) {
  const savat = savatniOlish();
  delete savat[id];
  savatniSaqlash(savat);
  savatSoni();
}

// Savatdagi jami mahsulot sonini menyudagi nishonda ko'rsatamiz
function savatSoni() {
  const savat = savatniOlish();
  let jami = 0;
  for (const id in savat) jami += savat[id];
  document.querySelectorAll(".savat-soni").forEach((el) => {
    el.textContent = jami;
  });
}

// 14500000 -> "14 500 000 so'm"
function narxYozuvi(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

function xabarKorsatish(matn) {
  const el = document.getElementById("xabar");
  if (!el) return;
  el.textContent = matn;
  el.classList.add("korishdi");
  clearTimeout(window.xabarTaymer);
  window.xabarTaymer = setTimeout(() => el.classList.remove("korishdi"), 1800);
}

// ===== 1-SAHIFA: mahsulotlar ro'yxati =====
const panjara = document.getElementById("panjara");

if (panjara) {
  let turi = "hammasi";
  let qidiruvMatni = "";

  function korinish() {
    const savat = savatniOlish();

    let royxat = MAHSULOTLAR.filter((m) => {
      const turMos = turi === "hammasi" || m.tur === turi;
      const nomMos = m.nom.toLowerCase().includes(qidiruvMatni.toLowerCase());
      return turMos && nomMos;
    });

    if (royxat.length === 0) {
      panjara.innerHTML = `<p style="color:#9aa3b2">Hech narsa topilmadi 😕</p>`;
      return;
    }

    panjara.innerHTML = royxat
      .map(
        (m) => `
      <div class="karta">
        <div class="rasm">${m.emoji}</div>
        <div class="turi">${m.tur === "telefon" ? "Telefon" : "Aksessuar"}</div>
        <h3>${m.nom}</h3>
        <p class="izoh">${m.izoh}</p>
        <div class="narx">${narxYozuvi(m.narx)}</div>
        <button data-id="${m.id}">Savatga qo'shish</button>
      </div>`
      )
      .join("");

    // Har bir "Savatga qo'shish" tugmasiga hodisa biriktiramiz
    panjara.querySelectorAll("button[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        savatgaQoshish(btn.dataset.id);
        xabarKorsatish("Savatga qo'shildi ✅");
        btn.textContent = "Qo'shildi ✓";
        btn.classList.add("qoshildi");
        setTimeout(() => {
          btn.textContent = "Savatga qo'shish";
          btn.classList.remove("qoshildi");
        }, 1200);
      });
    });
  }

  // Tur bo'yicha filtr tugmalari
  document.querySelectorAll(".filtr").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filtr").forEach((b) => b.classList.remove("faol"));
      btn.classList.add("faol");
      turi = btn.dataset.tur;
      korinish();
    });
  });

  // Qidiruv maydoni
  const qidiruv = document.getElementById("qidiruv");
  if (qidiruv) {
    qidiruv.addEventListener("input", () => {
      qidiruvMatni = qidiruv.value;
      korinish();
    });
  }

  korinish();
}

// ===== 2-SAHIFA: savat =====
const savatOram = document.getElementById("savat-oram");

if (savatOram) {
  function savatniChizish() {
    const savat = savatniOlish();
    const idlar = Object.keys(savat);

    if (idlar.length === 0) {
      savatOram.innerHTML = `
        <div class="bosh-savat" style="grid-column: 1 / -1">
          <div class="katta">🛒</div>
          <p>Savat hozircha bo'sh</p>
          <p><a href="index.html" style="color:#4c8dff">Do'konga qaytish</a></p>
        </div>`;
      return;
    }

    let jamiNarx = 0;
    let jamiSoni = 0;

    const qatorlar = idlar
      .map((id) => {
        const m = MAHSULOTLAR.find((x) => String(x.id) === String(id));
        if (!m) return "";
        const soni = savat[id];
        const jami = m.narx * soni;
        jamiNarx += jami;
        jamiSoni += soni;
        return `
        <div class="savat-qator">
          <div class="rasm">${m.emoji}</div>
          <div class="malumot">
            <h3>${m.nom}</h3>
            <div class="birlik">${narxYozuvi(m.narx)} / dona</div>
          </div>
          <div class="soni">
            <button data-ayirish="${m.id}">−</button>
            <span>${soni}</span>
            <button data-qoshish="${m.id}">+</button>
          </div>
          <div class="qator-jami">${narxYozuvi(jami)}</div>
          <button class="ochirish" data-ochirish="${m.id}" title="O'chirish">✕</button>
        </div>`;
      })
      .join("");

    savatOram.innerHTML = `
      <div class="savat-royxat">${qatorlar}</div>
      <div class="hisob">
        <h2>Buyurtma</h2>
        <div class="qator"><span>Mahsulot soni</span><span>${jamiSoni} dona</span></div>
        <div class="qator"><span>Yetkazib berish</span><span>Bepul</span></div>
        <div class="jami"><span>Jami</span><span>${narxYozuvi(jamiNarx)}</span></div>
        <button class="asosiy-tugma" id="buyurtma">Buyurtma berish</button>
      </div>`;

    // + va − tugmalari
    savatOram.querySelectorAll("[data-qoshish]").forEach((b) => {
      b.onclick = () => {
        soniniOzgartirish(b.dataset.qoshish, 1);
        savatniChizish();
      };
    });

    savatOram.querySelectorAll("[data-ayirish]").forEach((b) => {
      b.onclick = () => {
        soniniOzgartirish(b.dataset.ayirish, -1);
        savatniChizish();
      };
    });

    savatOram.querySelectorAll("[data-ochirish]").forEach((b) => {
      b.onclick = () => {
        savatdanOchirish(b.dataset.ochirish);
        savatniChizish();
        xabarKorsatish("Mahsulot o'chirildi");
      };
    });

    document.getElementById("buyurtma").onclick = () => {
      localStorage.removeItem(SAVAT_KALITI);
      savatSoni();
      xabarKorsatish("Buyurtmangiz qabul qilindi! Rahmat 🎉");
      setTimeout(savatniChizish, 400);
    };
  }

  savatniChizish();
}

savatSoni();
