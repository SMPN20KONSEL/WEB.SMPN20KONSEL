
const XLSX=require("xlsx");
const wb=XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet([
 {nis:"1390",nama:"__SAMA__",gender:"L",kelas:"VII A"},
 {nis:"1391",nama:"Nama Diubah",gender:"P",kelas:"VII B"},
 {nis:"9999",nama:"Siswa Baru",gender:"L",kelas:"VII C"}]),"Siswa");
XLSX.writeFile(wb,"siswa_uji.xlsx");
const wb2=XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb2,XLSX.utils.json_to_sheet([
 {nis:"1390",nisn:"001",nomorUjian:"24-0001-0001",status:"LULUS"},
 {nis:"1391",nisn:"002",nomorUjian:"24-0001-0002",status:"TIDAK LULUS"},
 {nis:"0000",nisn:"003",nomorUjian:"24-0001-0003",status:"LULUS"}]),"K");
XLSX.writeFile(wb2,"kelulusan_uji.xlsx");
