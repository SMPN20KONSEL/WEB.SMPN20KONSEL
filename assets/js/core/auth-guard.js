// assets/js/core/auth-guard.js

import { auth, onAuthStateChanged } from "./firebase.js";

// cek status login
onAuthStateChanged(auth, (user) => {

  // belum login
  if (!user) {

    window.location.href =
    "../admin/login.html";

  } else {

    // tampilkan halaman (kelas auth-ok melepas penyembunyian di <head>)
    document.documentElement.classList.add("auth-ok");
    document.body.style.display =
    "block";

  }

});