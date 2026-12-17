import {
  listJadwal as ambilJadwal,
  getMasterData,
  tambahJadwal as repoTambahJadwal,
  simpanJadwal as repoSimpanJadwal,
  hapusJadwal as repoHapusJadwal,
  ubahMasterData,
  hapusKodeMasterData
} from "../data/jadwal.repo.js";
import { busy } from "../core/admin-ui.js";


/* =====================================================
   ELEMENT
===================================================== */

const statusText =
document.getElementById(
  "statusText"
);

const statusDot =
document.getElementById(
  "statusDot"
);

const mapelBody =
document.getElementById(
  "mapelBody"
);

const guruBody =
document.getElementById(
  "guruBody"
);

const jadwalBody =
document.getElementById(
  "jadwalBody"
);


/* =====================================================
   DATA MASTER
===================================================== */

let mapelData = {};

let guruData = {};


/* =====================================================
   EDIT MASTER
===================================================== */

let masterMode = "";

let masterOldCode = "";


/* =====================================================
   EDIT JADWAL
===================================================== */

let editJadwalId = null;


/* =====================================================
   KONFIGURASI
===================================================== */

const kelasList = [

  "vii_a",
  "vii_b",
  "viii_a",
  "viii_b",
  "ix_a",
  "ix_b"

];


const specialList = [

  "ISTIRAHAT",
  "APEL",
  "UPACARA",
  "UPACARA BENDERA",
  "LITERASI",
  "SAIH / LITERASI",
  "SHOLAT",
  "PULANG",
  "KOSONG"

];


const urutanHari = {

  SENIN:1,
  SELASA:2,
  RABU:3,
  KAMIS:4,
  JUMAT:5,
  SABTU:6

};


/* =====================================================
   ESCAPE
===================================================== */

function escapeHtml(value){

  return String(value ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");

}


/* =====================================================
   STATUS
===================================================== */

function setStatus(
  message,
  error=false
){

  statusText.textContent =
    message;

  statusDot.classList.toggle(
    "error",
    error
  );

}


/* =====================================================
   SPECIAL
===================================================== */

function isSpecial(kode){

  if(!kode){

    return false;

  }

  return specialList.includes(
    String(kode)
      .trim()
      .toUpperCase()
  );

}


/* =====================================================
   MASTER MAPEL
===================================================== */

async function loadMapel(opt = {}){

  /* sekali baca + cache; opt.force membaca ulang dari server */
  mapelData =
    await getMasterData("mapel", opt) || {};



  renderMapel();

  refreshJadwalSelects();

}


/* =====================================================
   MASTER GURU
===================================================== */

async function loadGuru(opt = {}){

  /* sekali baca + cache; opt.force membaca ulang dari server */
  guruData =
    await getMasterData("guru", opt) || {};



  renderGuru();

  refreshJadwalSelects();

}


/* =====================================================
   RENDER MAPEL
===================================================== */

function renderMapel(){

  const entries =
    Object.entries(
      mapelData
    ).sort(
      ([a],[b]) =>
        a.localeCompare(b)
    );


  if(!entries.length){

    mapelBody.innerHTML = `

      <tr>

        <td
          colspan="4"
          class="empty"
        >

          Belum ada master mata pelajaran.

        </td>

      </tr>

    `;

    return;

  }


  mapelBody.innerHTML = "";


  entries.forEach(
    ([kode,nama],index)=>{

      const tr =
        document.createElement(
          "tr"
        );


      tr.innerHTML = `

        <td class="text-center">
          ${index + 1}
        </td>

        <td class="text-center">

          <span class="code">
            ${escapeHtml(kode)}
          </span>

        </td>

        <td>
          ${escapeHtml(nama)}
        </td>

        <td>

          <div class="action-buttons">

            <button
              class="btn btn-warning"
              data-edit-mapel="${escapeHtml(kode)}"
            >

              <i class="fa-solid fa-pen"></i>

              Edit

            </button>

            <button
              class="btn btn-danger"
              data-delete-mapel="${escapeHtml(kode)}"
            >

              <i class="fa-solid fa-trash"></i>

              Hapus

            </button>

          </div>

        </td>

      `;


      mapelBody.appendChild(
        tr
      );

    }
  );


  document
    .querySelectorAll(
      "[data-edit-mapel]"
    )
    .forEach(button=>{

      button.addEventListener(
        "click",
        ()=>{

          openEditMaster(
            "mapel",
            button.dataset.editMapel
          );

        }
      );

    });


  document
    .querySelectorAll(
      "[data-delete-mapel]"
    )
    .forEach(button=>{

      button.addEventListener(
        "click",
        ()=>{

          hapusMaster(
            "mapel",
            button.dataset.deleteMapel
          );

        }
      );

    });

}


/* =====================================================
   RENDER GURU
===================================================== */

function renderGuru(){

  const entries =
    Object.entries(
      guruData
    ).sort(
      ([a],[b]) =>
        a.localeCompare(b)
    );


  if(!entries.length){

    guruBody.innerHTML = `

      <tr>

        <td
          colspan="4"
          class="empty"
        >

          Belum ada master guru.

        </td>

      </tr>

    `;

    return;

  }


  guruBody.innerHTML = "";


  entries.forEach(
    ([kode,nama],index)=>{

      const tr =
        document.createElement(
          "tr"
        );


      tr.innerHTML = `

        <td class="text-center">
          ${index + 1}
        </td>

        <td class="text-center">

          <span class="code">
            ${escapeHtml(kode)}
          </span>

        </td>

        <td>
          ${escapeHtml(nama)}
        </td>

        <td>

          <div class="action-buttons">

            <button
              class="btn btn-warning"
              data-edit-guru="${escapeHtml(kode)}"
            >

              <i class="fa-solid fa-pen"></i>

              Edit

            </button>

            <button
              class="btn btn-danger"
              data-delete-guru="${escapeHtml(kode)}"
            >

              <i class="fa-solid fa-trash"></i>

              Hapus

            </button>

          </div>

        </td>

      `;


      guruBody.appendChild(
        tr
      );

    }
  );


  document
    .querySelectorAll(
      "[data-edit-guru]"
    )
    .forEach(button=>{

      button.addEventListener(
        "click",
        ()=>{

          openEditMaster(
            "guru",
            button.dataset.editGuru
          );

        }
      );

    });


  document
    .querySelectorAll(
      "[data-delete-guru]"
    )
    .forEach(button=>{

      button.addEventListener(
        "click",
        ()=>{

          hapusMaster(
            "guru",
            button.dataset.deleteGuru
          );

        }
      );

    });

}


/* =====================================================
   MASTER MODAL
===================================================== */

const masterModal =
document.getElementById(
  "masterModal"
);

const masterModalTitle =
document.getElementById(
  "masterModalTitle"
);

const masterKode =
document.getElementById(
  "masterKode"
);

const masterNama =
document.getElementById(
  "masterNama"
);


/* =====================================================
   OPEN TAMBAH MASTER
===================================================== */

function openTambahMaster(
  tipe
){

  masterMode =
    tipe;

  masterOldCode =
    "";


  masterModalTitle.textContent =
    tipe === "mapel"
      ? "Tambah Mata Pelajaran"
      : "Tambah Guru";


  masterKode.value = "";

  masterNama.value = "";


  masterKode.disabled =
    false;


  masterModal.classList.add(
    "show"
  );

}


/* =====================================================
   OPEN EDIT MASTER
===================================================== */

function openEditMaster(
  tipe,
  kode
){

  masterMode =
    tipe;

  masterOldCode =
    kode;


  const data =
    tipe === "mapel"
      ? mapelData
      : guruData;


  masterModalTitle.textContent =
    tipe === "mapel"
      ? "Edit Mata Pelajaran"
      : "Edit Guru";


  masterKode.value =
    kode;

  masterNama.value =
    data[kode] || "";


  /*
    Kode boleh diubah.
    Jadi admin dapat mengatur ulang
    kode lama jika diperlukan.
  */

  masterKode.disabled =
    false;


  masterModal.classList.add(
    "show"
  );

}


/* =====================================================
   CLOSE MASTER
===================================================== */

function closeMasterModal(){

  masterModal.classList.remove(
    "show"
  );

}


/* =====================================================
   SIMPAN MASTER
===================================================== */

async function simpanMaster(){

  const kode =
    masterKode.value
      .trim()
      .toUpperCase();


  const nama =
    masterNama.value
      .trim();


  if(!kode){

    alert(
      "Kode harus diisi."
    );

    return;

  }


  if(!nama){

    alert(
      "Nama harus diisi."
    );

    return;

  }


  const target =
    masterMode === "mapel"
      ? mapelData
      : guruData;


  /*
    Jika tambah dan kode sudah ada
  */

  if(
    !masterOldCode &&
    Object.prototype.hasOwnProperty.call(
      target,
      kode
    )
  ){

    alert(
      "Kode tersebut sudah ada."
    );

    return;

  }


  /*
    Jika edit kode menjadi kode baru
  */

  if(
    masterOldCode &&
    masterOldCode !== kode &&
    Object.prototype.hasOwnProperty.call(
      target,
      kode
    )
  ){

    alert(
      "Kode baru tersebut sudah digunakan."
    );

    return;

  }


  try{

    /*
      Tambah / update nama
    */

    const updateData = {
      [kode]: nama
    };

    const hapusKode = [];


    /*
      Kalau kode lama diganti,
      hapus field kode lama.
    */

    if(
      masterOldCode &&
      masterOldCode !== kode
    ){

      hapusKode.push(masterOldCode);

    }


    await ubahMasterData(
      masterMode,
      updateData,
      hapusKode
    );


    alert(
      masterOldCode
        ? "Data berhasil diperbarui."
        : "Data berhasil ditambahkan."
    );


    closeMasterModal();


    if(masterMode === "mapel"){

      await loadMapel();

    }
    else{

      await loadGuru();

    }

  }
  catch(error){

    console.error(
      error
    );


    /*
      Jika dokumen belum ada,
      buat dokumen baru.
    */

    try{

      await ubahMasterData(
        masterMode,
        { [kode]: nama }
      );


      closeMasterModal();


      if(masterMode === "mapel"){

        await loadMapel();

      }
      else{

        await loadGuru();

      }

      alert(
        "Data berhasil disimpan."
      );

    }
    catch(error2){

      console.error(
        error2
      );

      alert(
        "Gagal menyimpan:\n\n"
        + error2.message
      );

    }

  }

}


/* =====================================================
   HAPUS MASTER
===================================================== */

async function hapusMaster(
  tipe,
  kode
){

  const data =
    tipe === "mapel"
      ? mapelData
      : guruData;


  const nama =
    data[kode] || kode;


  const yakin =
    confirm(

      `Hapus data berikut?\n\n` +
      `${kode} — ${nama}\n\n` +
      `Yang dihapus hanya kode "${kode}".\n` +
      `Dokumen master lainnya tetap aman.`

    );


  if(!yakin){

    return;

  }


  try{

    await hapusKodeMasterData(tipe, kode);


    /*
      Update lokal
    */

    delete data[kode];


    if(tipe === "mapel"){

      renderMapel();

    }
    else{

      renderGuru();

    }


    refreshJadwalSelects();


    alert(
      "Data berhasil dihapus."
    );

  }
  catch(error){

    console.error(
      error
    );


    alert(
      "Gagal menghapus:\n\n"
      + error.message
    );

  }

}


/* =====================================================
   JADWAL SELECT
===================================================== */

function buildMapelOptions(){

  let html = `

    <option value="">
      -- Pilih Mapel --
    </option>

  `;


  Object.entries(
    mapelData
  )
  .sort(
    ([a],[b]) =>
      a.localeCompare(b)
  )
  .forEach(
    ([kode,nama])=>{

      html += `

        <option value="${escapeHtml(kode)}">

          ${escapeHtml(nama)}
          (${escapeHtml(kode)})

        </option>

      `;

    }
  );


  html += `

    <optgroup label="Kegiatan Khusus">

      ${specialList.map(
        item=>`

          <option value="${escapeHtml(item)}">

            ${escapeHtml(item)}

          </option>

        `
      ).join("")}

    </optgroup>

  `;


  return html;

}


/* =====================================================
   GURU OPTIONS
===================================================== */

function buildGuruOptions(){

  let html = `

    <option value="">
      -- Pilih Guru --
    </option>

  `;


  Object.entries(
    guruData
  )
  .sort(
    ([a],[b]) =>
      a.localeCompare(b)
  )
  .forEach(
    ([kode,nama])=>{

      html += `

        <option value="${escapeHtml(kode)}">

          ${escapeHtml(nama)}
          (${escapeHtml(kode)})

        </option>

      `;

    }
  );


  return html;

}


/* =====================================================
   REFRESH SELECT
===================================================== */

function refreshJadwalSelects(){

  kelasList.forEach(
    kelas=>{

      const mapel =
        document.getElementById(
          `${kelas}_mapel`
        );

      const guru =
        document.getElementById(
          `${kelas}_guru`
        );


      if(mapel){

        const old =
          mapel.value;

        mapel.innerHTML =
          buildMapelOptions();

        mapel.value =
          old;

      }


      if(guru){

        const old =
          guru.value;

        guru.innerHTML =
          buildGuruOptions();

        guru.value =
          old;

      }

    }
  );

}


/* =====================================================
   KODE JADWAL
===================================================== */

function getMapelKode(kode){

  if(!kode){

    return "";

  }


  if(isSpecial(kode)){

    return kode.trim();

  }


  return kode
    .split("/")[0]
    .trim();

}


function getGuruKode(kode){

  if(!kode){

    return "";

  }


  if(isSpecial(kode)){

    return "";

  }


  return kode
    .split("/")[1]
    ?.trim() || "";

}


function makeJadwalKode(
  mapel,
  guru
){

  mapel =
    (mapel || "")
      .trim();

  guru =
    (guru || "")
      .trim();


  if(!mapel){

    return "";

  }


  if(
    isSpecial(mapel)
  ){

    return mapel;

  }


  if(!guru){

    return mapel;

  }


  return `${mapel}/${guru}`;

}


/* =====================================================
   TAMPIL JADWAL
===================================================== */

function translateKode(kode){

  if(!kode){

    return `

      <div class="jadwal-box">

        <b>-</b>

        <small>
          Belum diisi
        </small>

      </div>

    `;

  }


  if(
    isSpecial(kode)
  ){

    return `

      <div class="special-box">

        ${escapeHtml(kode)}

      </div>

    `;

  }


  const kodeMapel =
    getMapelKode(kode);

  const kodeGuru =
    getGuruKode(kode);


  const namaMapel =
    mapelData[kodeMapel]
    || `Kode: ${kodeMapel}`;


  const namaGuru =
    guruData[kodeGuru]
    || `Kode: ${kodeGuru}`;


  return `

    <div class="jadwal-box">

      <b>
        ${escapeHtml(namaMapel)}
      </b>

      <small>
        ${escapeHtml(namaGuru)}
      </small>

    </div>

  `;

}


/* =====================================================
   LOAD JADWAL
===================================================== */

async function loadJadwal(opt = {}){

  jadwalBody.innerHTML = `

    <tr>

      <td
        colspan="9"
        class="loading"
      >

        <i
          class="fa-solid fa-spinner fa-spin"
        ></i>

        Memuat semua jadwal...

      </td>

    </tr>

  `;


  try{

    const data = (await ambilJadwal(opt)).map(
      ({ id, ...isi }) => ({ id, data: isi })
    );


    data.sort(
      (a,b)=>{

        const hariA =
          urutanHari[
            String(
              a.data.hari || ""
            ).toUpperCase()
          ] || 99;


        const hariB =
          urutanHari[
            String(
              b.data.hari || ""
            ).toUpperCase()
          ] || 99;


        if(
          hariA !== hariB
        ){

          return hariA - hariB;

        }


        return String(
          a.data.jam || ""
        ).localeCompare(
          String(
            b.data.jam || ""
          )
        );

      }
    );


    if(!data.length){

      jadwalBody.innerHTML = `

        <tr>

          <td
            colspan="9"
            class="empty"
          >

            Belum ada data jadwal.

          </td>

        </tr>

      `;

      return;

    }


    jadwalBody.innerHTML = "";


    let index = 0;


    while(
      index < data.length
    ){

      const hari =
        String(
          data[index]
            .data.hari || ""
        ).toUpperCase();


      let end =
        index;


      while(
        end < data.length &&
        String(
          data[end]
            .data.hari || ""
        ).toUpperCase()
        === hari
      ){

        end++;

      }


      const rowspan =
        end - index;


      for(
        let i=index;
        i<end;
        i++
      ){

        const item =
          data[i];

        const d =
          item.data;


        const tr =
          document.createElement(
            "tr"
          );


        if(i === index){

          const td =
            document.createElement(
              "td"
            );

          td.className =
            "hari-cell";

          td.rowSpan =
            rowspan;

          td.textContent =
            hari || "-";

          tr.appendChild(
            td
          );

        }


        const jam =
          document.createElement(
            "td"
          );

        jam.className =
          "jam-cell";

        jam.textContent =
          d.jam || "-";

        tr.appendChild(
          jam
        );


        kelasList.forEach(
          kelas=>{

            const td =
              document.createElement(
                "td"
              );

            td.innerHTML =
              translateKode(
                d[kelas]
              );

            tr.appendChild(
              td
            );

          }
        );


        const aksi =
          document.createElement(
            "td"
          );


        const buttons =
          document.createElement(
            "div"
          );

        buttons.className =
          "action-buttons";


        const edit =
          document.createElement(
            "button"
          );

        edit.className =
          "btn btn-warning";

        edit.innerHTML = `

          <i class="fa-solid fa-pen"></i>

          Edit

        `;


        edit.addEventListener(
          "click",
          ()=>{

            openEditJadwal(
              item.id,
              d
            );

          }
        );


        const hapus =
          document.createElement(
            "button"
          );

        hapus.className =
          "btn btn-danger";

        hapus.innerHTML = `

          <i class="fa-solid fa-trash"></i>

          Hapus

        `;


        hapus.addEventListener(
          "click",
          ()=>{

            hapusJadwal(
              item.id,
              d
            );

          }
        );


        buttons.appendChild(
          edit
        );

        buttons.appendChild(
          hapus
        );


        aksi.appendChild(
          buttons
        );


        tr.appendChild(
          aksi
        );


        jadwalBody.appendChild(
          tr
        );

      }


      index = end;

    }

  }
  catch(error){

    console.error(
      error
    );


    jadwalBody.innerHTML = `

      <tr>

        <td
          colspan="9"
          class="empty"
        >

          Gagal membaca data jadwal.

          <br><br>

          ${escapeHtml(
            error.message
          )}

        </td>

      </tr>

    `;

  }

}


/* =====================================================
   JADWAL MODAL
===================================================== */

const jadwalModal =
document.getElementById(
  "jadwalModal"
);

const jadwalModalTitle =
document.getElementById(
  "jadwalModalTitle"
);

const jadwalHari =
document.getElementById(
  "jadwalHari"
);

const jadwalJam =
document.getElementById(
  "jadwalJam"
);


/* =====================================================
   OPEN TAMBAH JADWAL
===================================================== */

function openTambahJadwal(){

  editJadwalId =
    null;


  jadwalModalTitle.textContent =
    "Tambah Jadwal";


  jadwalHari.value =
    "SENIN";


  jadwalJam.value =
    "";


  kelasList.forEach(
    kelas=>{

      document.getElementById(
        `${kelas}_mapel`
      ).value = "";

      document.getElementById(
        `${kelas}_guru`
      ).value = "";

    }
  );


  jadwalModal.classList.add(
    "show"
  );

}


/* =====================================================
   SET KELAS
===================================================== */

function setKelasValue(
  kelas,
  kode
){

  const mapel =
    document.getElementById(
      `${kelas}_mapel`
    );

  const guru =
    document.getElementById(
      `${kelas}_guru`
    );


  mapel.value = "";

  guru.value = "";


  if(!kode){

    return;

  }


  if(
    isSpecial(kode)
  ){

    mapel.value =
      kode.trim();

    return;

  }


  mapel.value =
    getMapelKode(kode);


  guru.value =
    getGuruKode(kode);

}


/* =====================================================
   OPEN EDIT JADWAL
===================================================== */

function openEditJadwal(
  id,
  data
){

  editJadwalId =
    id;


  jadwalModalTitle.textContent =
    "Edit Jadwal";


  jadwalHari.value =
    data.hari || "SENIN";


  jadwalJam.value =
    data.jam || "";


  kelasList.forEach(
    kelas=>{

      setKelasValue(
        kelas,
        data[kelas] || ""
      );

    }
  );


  jadwalModal.classList.add(
    "show"
  );

}


/* =====================================================
   CLOSE JADWAL
===================================================== */

function closeJadwalModal(){

  jadwalModal.classList.remove(
    "show"
  );

  editJadwalId =
    null;

}


/* =====================================================
   GET FORM JADWAL
===================================================== */

function getJadwalForm(){

  const data = {

    hari:
      jadwalHari.value
        .trim()
        .toUpperCase(),

    jam:
      jadwalJam.value
        .trim()

  };


  kelasList.forEach(
    kelas=>{

      const mapel =
        document.getElementById(
          `${kelas}_mapel`
        ).value;

      const guru =
        document.getElementById(
          `${kelas}_guru`
        ).value;


      data[kelas] =
        makeJadwalKode(
          mapel,
          guru
        );

    }
  );


  return data;

}


/* =====================================================
   SIMPAN JADWAL
===================================================== */

async function simpanJadwal(){

  const data =
    getJadwalForm();


  if(!data.hari){

    alert(
      "Hari harus dipilih."
    );

    return;

  }


  if(!data.jam){

    alert(
      "Jam harus diisi."
    );

    return;

  }


  if(
    !kelasList.some(
      kelas =>
        data[kelas]
    )
  ){

    alert(
      "Minimal satu kelas harus diisi."
    );

    return;

  }


  const btn =
    document.getElementById(
      "btnSimpanJadwal"
    );


  btn.disabled =
    true;


  btn.innerHTML = `

    <i
      class="fa-solid fa-spinner fa-spin"
    ></i>

    Menyimpan...

  `;


  try{

    if(editJadwalId){

      /* dilewati bila isi sama dengan data tersimpan */
      await repoSimpanJadwal(
        editJadwalId,
        data,
        { merge:true }
      );

    }
    else{

      await repoTambahJadwal(data);

    }


    alert(
      editJadwalId
        ? "Jadwal berhasil diperbarui."
        : "Jadwal berhasil ditambahkan."
    );


    closeJadwalModal();

    await loadJadwal();

  }
  catch(error){

    console.error(
      error
    );


    alert(
      "Gagal menyimpan jadwal:\n\n"
      + error.message
    );

  }
  finally{

    btn.disabled =
      false;

    btn.innerHTML = `

      <i class="fa-solid fa-floppy-disk"></i>

      Simpan Jadwal

    `;

  }

}


/* =====================================================
   HAPUS JADWAL
===================================================== */

async function hapusJadwal(
  id,
  data
){

  const yakin =
    confirm(

      `Hapus jadwal?\n\n` +
      `${data.hari || ""} - ${data.jam || ""}`

    );


  if(!yakin){

    return;

  }


  try{

    await repoHapusJadwal(id);


    alert(
      "Jadwal berhasil dihapus."
    );


    await loadJadwal();

  }
  catch(error){

    console.error(
      error
    );


    alert(
      "Gagal menghapus jadwal:\n\n"
      + error.message
    );

  }

}


/* =====================================================
   TAB
===================================================== */

document
  .querySelectorAll(
    ".tab-btn"
  )
  .forEach(button=>{

    button.addEventListener(
      "click",
      ()=>{

        const tab =
          button.dataset.tab;


        document
          .querySelectorAll(
            ".tab-btn"
          )
          .forEach(
            item =>
              item.classList.remove(
                "active"
              )
          );


        document
          .querySelectorAll(
            ".panel"
          )
          .forEach(
            panel =>
              panel.classList.remove(
                "active"
              )
          );


        button.classList.add(
          "active"
        );


        document
          .getElementById(
            `panel-${tab}`
          )
          .classList.add(
            "active"
          );

      }
    );

  });


/* =====================================================
   BUTTON MASTER
===================================================== */

document
  .getElementById(
    "btnTambahMapel"
  )
  .addEventListener(
    "click",
    ()=>{
      openTambahMaster(
        "mapel"
      );
    }
  );


document
  .getElementById(
    "btnTambahGuru"
  )
  .addEventListener(
    "click",
    ()=>{
      openTambahMaster(
        "guru"
      );
    }
  );


document
  .getElementById(
    "closeMasterModal"
  )
  .addEventListener(
    "click",
    closeMasterModal
  );


document
  .getElementById(
    "btnBatalMaster"
  )
  .addEventListener(
    "click",
    closeMasterModal
  );


document
  .getElementById(
    "btnSimpanMaster"
  )
  .addEventListener(
    "click",
    simpanMaster
  );


/* =====================================================
   BUTTON JADWAL
===================================================== */

document
  .getElementById(
    "btnTambahJadwal"
  )
  .addEventListener(
    "click",
    openTambahJadwal
  );


document
  .getElementById(
    "closeJadwalModal"
  )
  .addEventListener(
    "click",
    closeJadwalModal
  );


document
  .getElementById(
    "btnBatalJadwal"
  )
  .addEventListener(
    "click",
    closeJadwalModal
  );


document
  .getElementById(
    "btnSimpanJadwal"
  )
  .addEventListener(
    "click",
    simpanJadwal
  );


/* =====================================================
   KLIK LUAR MODAL
===================================================== */

masterModal.addEventListener(
  "click",
  event=>{

    if(
      event.target === masterModal
    ){

      closeMasterModal();

    }

  }
);


jadwalModal.addEventListener(
  "click",
  event=>{

    if(
      event.target === jadwalModal
    ){

      closeJadwalModal();

    }

  }
);


/* =====================================================
   REFRESH
===================================================== */

document
  .getElementById(
    "btnRefreshAll"
  )
  .addEventListener(
    "click",
    async()=>{

      setStatus(
        "Memuat ulang semua data..."
      );


      try{

        await loadMapel({ force:true });
        await loadGuru({ force:true });
        await loadJadwal({ force:true });
        setStatus(
          "Semua data berhasil dimuat dari Firebase."
        );

      }
      catch(error){

        console.error(
          error
        );

        setStatus(
          "Gagal memuat data Firebase.",
          true
        );

      }

    }
  );


/* =====================================================
   START
===================================================== */

async function start(){

  try{

    setStatus(
      "Membaca master mata pelajaran..."
    );

    await loadMapel();


    setStatus(
      "Membaca master guru..."
    );

    await loadGuru();


    setStatus(
      "Membaca semua jadwal..."
    );

    await loadJadwal();


    setStatus(
      "Semua data berhasil dimuat dari Firebase."
    );

  }
  catch(error){

    console.error(
      "START ERROR:",
      error
    );


    setStatus(
      "Gagal membaca Firebase: "
      + error.message,
      true
    );

  }

}


start();
