/* core/yt-lite.js — video YouTube dimuat saat diklik (gambar sampul dulu).
   Iframe yang punya atribut data-yt="<url embed>" diberi srcdoc berisi gambar sampul + tombol putar.
   Saat diklik, iframe berpindah ke URL embed (autoplay) — baru saat itu YouTube dimuat.
   Ukuran, kelas, dan gaya iframe tidak berubah. */

const ID_RE = /embed\/([A-Za-z0-9_-]{6,})/;

function enhance(f) {
  if (f.dataset.ytReady) return;
  const url = f.getAttribute("data-yt");
  const m = url && url.match(ID_RE);
  if (!m) { if (url) f.setAttribute("src", url); return; }   // bukan URL embed YouTube: muat biasa
  f.dataset.ytReady = "1";
  const id = m[1];
  const sep = url.includes("?") ? "&" : "?";
  const go = `${url}${sep}autoplay=1`;
  const judul = (f.getAttribute("title") || "Putar video").replace(/"/g, "&quot;");
  f.removeAttribute("src");
  f.setAttribute("srcdoc",
    `<style>*{margin:0}html,body{height:100%;background:#000}a{position:relative;display:block;height:100%;
    background:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg) center/cover no-repeat}
    a::after{content:"";position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;border-radius:12px;background:#e5484d}
    a::before{content:"";position:absolute;left:50%;top:50%;z-index:1;margin:-10px 0 0 -6px;border-style:solid;border-width:10px 0 10px 18px;border-color:transparent transparent transparent #fff}
    </style><a href="${go}" aria-label="${judul}" target="_self"></a>`);
  f.setAttribute("title", f.getAttribute("title") || "Video YouTube — klik untuk memutar");
}

function scan(root = document) { root.querySelectorAll("iframe[data-yt]").forEach(enhance); }
scan();
new MutationObserver((muts) => {
  for (const m of muts) m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches && n.matches("iframe[data-yt]")) enhance(n);
    else if (n.querySelectorAll) scan(n);
  });
}).observe(document.documentElement, { childList: true, subtree: true });
