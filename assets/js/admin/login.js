import { auth, signInWithEmailAndPassword, onAuthStateChanged } from "../core/firebase.js";


// ================= AUTO LOGIN =================

onAuthStateChanged(auth,(user)=>{

  if(user){

    location.href = "dashboard.html";

  }

});


// ================= TOGGLE PASSWORD =================

const togglePassword =
document.getElementById("togglePassword");

const password =
document.getElementById("password");

togglePassword.addEventListener("click",()=>{

  const type =
  password.type === "password"
  ? "text"
  : "password";

  password.type = type;

  togglePassword.classList.toggle("fa-eye");
  togglePassword.classList.toggle("fa-eye-slash");

});


// ================= LOGIN =================

window.login = async function(){

  const email =
  document.getElementById("email").value.trim();

  const password =
  document.getElementById("password").value.trim();

  const btn =
  document.getElementById("btnLogin");

  const error =
  document.getElementById("error");

  const success =
  document.getElementById("success");

  error.style.display = "none";
  success.style.display = "none";

  // VALIDASI

  if(!email || !password){

    error.innerHTML =
    "Semua field wajib diisi";

    error.style.display = "block";

    return;
  }

  try{

    btn.disabled = true;

    btn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> Loading...';

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    success.innerHTML =
    "Login berhasil";

    success.style.display = "block";

    setTimeout(()=>{

      location.href = "dashboard.html";

    },1000);

  }catch(err){

    let pesan = "Login gagal";

    if(err.code === "auth/invalid-email"){

      pesan = "Email tidak valid";

    }

    else if(
      err.code === "auth/user-not-found"
    ){

      pesan = "Akun tidak ditemukan";

    }

    else if(
      err.code === "auth/wrong-password"
    ){

      pesan = "Password salah";

    }

    else if(
      err.code === "auth/invalid-credential"
    ){

      pesan = "Email atau password salah";

    }

    error.innerHTML = pesan;

    error.style.display = "block";

  }finally{

    btn.disabled = false;

    btn.innerHTML =
    '<i class="fas fa-sign-in-alt"></i> Login';

  }

}
