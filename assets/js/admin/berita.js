import { pagerBerita, simpanBerita, stamp } from "../data/berita.repo.js";
import { createLoadMore } from "../core/load-more.js";


const btnSimpan = document.getElementById("btnSimpan");
const listBerita = document.getElementById("listBerita");


/* ================================
   MEMBUAT ID BERITA
================================ */

function buatId(judul){

    return judul
        .toLowerCase()
        .trim()
        .replace(/\s+/g,"-")
        .replace(/[^a-z0-9-]/g,"");

}


/* ================================
   MENAMPILKAN BERITA
================================ */

let pager = null;
let nomor = 1;

function barisBerita(data){
    return `
                <tr>
                    <td>${nomor++}</td>
                    <td>
                        ${data.judul || "-"}
                    </td>
                    <td>
                        ${data.penulis || "-"}
                    </td>
                    <td>
                        ${data.tanggal || "-"}
                    </td>
                </tr>
            `;
}

/* 20 berita per halaman (limit + startAfter) + tombol "Muat Lagi" */
const muat = createLoadMore(listBerita.closest("table") || listBerita, async () => {
    const rows = await pager.next();
    rows.forEach((data)=>{ listBerita.innerHTML += barisBerita(data); });
    muat.show(!pager.done);
});

async function tampilBerita({ force = false } = {}){

    listBerita.innerHTML = `
        <tr>
            <td colspan="4">
                Memuat berita...
            </td>
        </tr>
    `;

    try{

        pager = pagerBerita({ size: 20, orderBy: ["createdAt","desc"] });
        pager.reset({ force });
        nomor = 1;

        const rows = await pager.next();

        listBerita.innerHTML = "";

        if(rows.length === 0){

            listBerita.innerHTML = `
                <tr>
                    <td colspan="4">
                        Belum ada berita
                    </td>
                </tr>
            `;

            muat.show(false);

            return;

        }

        rows.forEach((data)=>{
            listBerita.innerHTML += barisBerita(data);
        });

        muat.show(!pager.done);

    }catch(error){

        console.error(error);

        listBerita.innerHTML = `
            <tr>
                <td colspan="4" style="color:red">
                    Gagal memuat berita
                </td>
            </tr>
        `;

    }

}

/* ================================
   SIMPAN BERITA
================================ */

btnSimpan.addEventListener("click",async()=>{

    const judul =
        document.getElementById("judul").value.trim();

    const tanggal =
        document.getElementById("tanggal").value;

    const penulis =
        document.getElementById("penulis").value.trim();

    const kategori =
        document.getElementById("kategori").value.trim();

    const gambar1 =
        document.getElementById("gambar1").value.trim();

    const gambar2 =
        document.getElementById("gambar2").value.trim();

    const isi =
        document.getElementById("isi").value
        .split("\n")
        .map(i => i.trim())
        .filter(i => i !== "");


    /* VALIDASI */

    if(
        !judul ||
        !tanggal ||
        !penulis ||
        !kategori ||
        isi.length === 0
    ){

        alert(
            "Lengkapi Judul, Tanggal, Penulis, Kategori, dan Isi Berita."
        );

        return;

    }


    try{

        btnSimpan.disabled = true;

        btnSimpan.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            Menyimpan...
        `;


        await simpanBerita(
            buatId(judul),
            {

                judul,
                tanggal,
                penulis,
                kategori,
                gambar1,
                gambar2,
                isi,

                createdAt: stamp()
            }
        );


        alert(
            "Berita berhasil disimpan!"
        );


        /* RESET FORM */

        document.getElementById("judul").value = "";

        document.getElementById("tanggal").value = "";

        document.getElementById("penulis").value = "";

        document.getElementById("kategori").value = "";

        document.getElementById("gambar1").value = "";

        document.getElementById("gambar2").value = "";

        document.getElementById("isi").value = "";


        tampilBerita();


    }catch(error){

        console.error(error);

        alert(
            "Gagal menyimpan berita: " +
            error.message
        );

    }


    btnSimpan.disabled = false;

    btnSimpan.innerHTML = `
        <i class="fas fa-save"></i>
        Simpan Berita
    `;

});


/* ================================
   LOAD BERITA
================================ */

tampilBerita();
