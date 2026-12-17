/* core/load-more.js — tombol "Muat Lagi" bersama (memakai gaya .btn-secondary dari design-system). */
export function createLoadMore(afterEl, onClick, label = "Muat Lagi") {
  const wrap = document.createElement("div");
  wrap.className = "muat-lagi-wrap";
  wrap.hidden = true;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-secondary";
  btn.textContent = label;
  btn.addEventListener("click", async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = "Memuat...";
    try { await onClick(); }
    finally { btn.disabled = false; btn.textContent = label; }
  });
  wrap.appendChild(btn);
  afterEl.insertAdjacentElement("afterend", wrap);
  return { show(v) { wrap.hidden = !v; }, el: wrap, btn };
}
