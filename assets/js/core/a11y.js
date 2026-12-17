/* core/a11y.js — tautan "Lewati ke konten" (memakai kelas .skip-link yang sudah ada di design-system). */
(function () {
  if (document.querySelector(".skip-link")) return;
  var target = document.querySelector("main, [role='main']");
  if (!target) {
    var h = document.getElementById("header");
    var n = h && h.nextElementSibling;
    while (n && !/^(SECTION|DIV|MAIN|ARTICLE)$/.test(n.tagName)) n = n.nextElementSibling;
    target = n;
  }
  if (!target) return;
  if (!target.id) target.id = "main-content";
  target.setAttribute("tabindex", "-1");
  var a = document.createElement("a");
  a.className = "skip-link";
  a.href = "#" + target.id;
  a.textContent = "Lewati ke konten";
  a.addEventListener("click", function () { setTimeout(function () { target.focus({ preventScroll: false }); }, 0); });
  document.body.insertBefore(a, document.body.firstChild);
})();
