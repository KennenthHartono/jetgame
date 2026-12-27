// Isi permainan: jet, upgrade, misi, tutorial. Ubah angka di sini untuk menyetel keseimbangan.
export const JETS=[
 {nm:'Elang',ds:'Seimbang. Mudah dikendalikan dan cocok untuk semua misi.',cost:0,sp:170,hp:1,dmg:1,hand:7,msl:0,fl:[[.95,-.05,9.1,.5],[-.95,-.05,9.1,.5]],tip:[6.4,-.05,5.4],gun:1.6,st:[3,3,3]},
 {nm:'Walet',ds:'Kecil, cepat, dan lincah, tapi armornya tipis.',cost:2200,sp:184,hp:.8,dmg:.95,hand:9.5,msl:0,fl:[[0,0,8.05,.6]],tip:[5.4,-.25,6.4],gun:.9,st:[5,2,3]},
 {nm:'Garuda',ds:'Berat, bersenjata penuh, dan bawa dua rudal ekstra.',cost:5200,sp:160,hp:1.45,dmg:1.3,hand:5.6,msl:2,fl:[[1.25,-.05,9.5,.62],[-1.25,-.05,9.5,.62]],tip:[7.6,.05,3],gun:2.2,st:[2,5,5]}];
export const PAINTS=[['Abu tempur','#ffffff','#c81f18'],['Laut dalam','#5f98a6','#f4f1ea'],['Arang','#4a4d55','#ff5b3a'],['Pasir','#e6c79a','#7a2f1c'],['Merah putih','#f0503c','#ffffff'],['Zamrud','#5fae86','#ffd34d']];
export const COST=[400,900,1800,3200];
export const UPG={
 gun:{nm:'Meriam',ds:'daya rusak peluru',v:[1,1.25,1.55,1.9,2.4],f:v=>Math.round(v*100)+'%'},
 msl:{nm:'Rudal',ds:'jumlah dan isi ulang',v:[4,5,6,7,8],f:v=>v+' rudal'},
 arm:{nm:'Armor',ds:'daya tahan jet',v:[100,125,155,190,230],f:v=>v},
 bst:{nm:'Boost',ds:'lama dan pemulihan',v:[1,1.25,1.5,1.8,2.2],f:v=>Math.round(v*100)+'%'},
 rep:{nm:'Perbaikan otomatis',ds:'pulih saat tak tertembak',v:[0,1.5,2.6,4,6],f:v=>v?v+'/detik':'belum ada'}};
export const DIFF=[{nm:'Santai',dmg:.5,fire:1.45,aim:1.7,cr:.8},{nm:'Normal',dmg:1,fire:1,aim:1,cr:1},{nm:'Veteran',dmg:1.45,fire:.72,aim:.6,cr:1.35}];

/* penyusun gelombang: [detik muncul, jenis, opsi] */
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)),sg=i=>i%2?1:-1;
export const drones=(n,pat=0,t=0)=>rep(n,i=>[t+i*.28,'drone',{i,n,pat}]);
export const foes=(n,t=0)=>rep(n,i=>[t+i*.9,'foe',{slot:i}]);
export const heads=(n,t=0)=>rep(n,i=>[t+i*.8,'head',{u:sg(i)*(8+i*11),y:35+(i*17)%45}]);
export const boats=(n,t=0)=>rep(n,i=>[t+i*1.1,'boat',{u:sg(i)*(26+(i*19)%42)}]);
export const sams=(n,t=0)=>rep(n,i=>[t+i*1.7,'sam',{u:sg(i)*(38+(i*23)%40)}]);
export const helis=(n,t=0)=>rep(n,i=>[t+i*.8,'heli',{slot:i}]);
export const aces=(n,t=0)=>rep(n,i=>[t+i*1.3,'ace',{slot:i}]);
const gates=n=>({gates:n});

export const MISSIONS=[
 {nm:'Selat Senja',env:'senja',goal:22000,brief:'Patroli musuh menyusup ke selat saat matahari turun. Usir mereka.',tut:true,waves:[
  {r:'Elang, ada drone dari depan. Bersihkan.',sp:drones(6)},{r:'Dua jet mengejar dari belakang.',sp:foes(2)},{sp:[...drones(7,1),...heads(2,2)]},{r:'Kapal patroli di air. Tembak dari atas.',sp:[...boats(3),...foes(2,2)]},{sp:[...drones(8,2),...foes(2,3)]},{r:'Mereka memanggil bantuan. Kumpulkan cincin untuk memulihkan jet.',sp:[...heads(3),...boats(3,2)]},{sp:[...foes(3),...drones(6,0,3)]},{r:'Itu pemimpinnya. Hati-hati, dia bawa rudal.',sp:[...aces(1),...foes(2,1)]}]},
 {nm:'Konvoi Fajar',env:'fajar',goal:36000,brief:'Konvoi kapal bersenjata bergerak di bawah kabut pagi. Tenggelamkan sebelum mendarat.',waves:[
  {r:'Konvoi terlihat. Kapal dan peluncur rudal.',sp:[...boats(4),...sams(1,3)]},{r:'Helikopter pengawal datang.',sp:helis(3)},{sp:[...boats(4),...drones(6,2,1)]},{r:'Kalau ada peringatan rudal, berguling atau tembak rudalnya.',sp:[...sams(3),...foes(2,1)]},{sp:[...helis(3),...heads(3,2)]},{r:'Kapal pengangkut di tengah konvoi.',sp:[...boats(5),...foes(3,2)]},{sp:[...drones(10,1),...sams(2,2)]},{sp:[...helis(4),...boats(3,2)]},{r:'Gelombang terakhir. Habiskan.',sp:[...boats(4),...aces(2,1)]}]},
 {nm:'Gerbang Karang',env:'siang',goal:26000,brief:'Terbang secepatnya melewati gerbang di antara karang, sambil membersihkan jalur.',waves:[
  {r:'Lewati gerbang emas. Pakai boost.',...gates(9),sp:[]},{sp:[...drones(8,1),...heads(2,2)]},{r:'Gerbang lagi, kali ini ada yang mengejar.',...gates(9),sp:foes(3,1)},{sp:[...sams(3),...helis(2,1)]},{sp:[...foes(3),...drones(8,0,2)]},{r:'Karang makin rapat.',sp:[...heads(5),...sams(2,2)]},{r:'Satu putaran lagi, terus tembak.',...gates(11),sp:[...drones(8,2,1),...boats(3,2)]},{sp:[...aces(2),...foes(2,1)]}]},
 {nm:'Mata Badai',env:'badai',goal:32000,brief:'Pengebom induk bersembunyi di dalam badai. Cari dan jatuhkan.',waves:[
  {r:'Jarak pandang buruk. Percaya pada kotak bidikmu.',sp:foes(4)},{sp:[...drones(9,2),...sams(2,1)]},{r:'Mereka menghadang dari depan.',sp:[...heads(5),...helis(2,3)]},{sp:[...aces(2),...boats(3,1)]},{r:'Petir dekat. Tetap rendah.',sp:[...drones(10,1),...foes(3,2)]},{sp:[...sams(4),...heads(3,2)]},{sp:[...helis(4),...foes(2,3)]},{r:'Radar penuh. Itu pengebom induknya!',boss:'Pengebom induk',sp:[[1,'boss',{}],...drones(5,0,14)]}]},
 {nm:'Pengawal Malam',env:'malam',goal:42000,escort:true,brief:'Pesawat kargo pembawa obat harus lewat malam ini. Jangan biarkan jatuh.',waves:[
  {r:'Kargo di depanmu. Musuh akan mengincarnya.',sp:foes(3,1)},{sp:[...drones(8,1),...heads(2,3)]},{r:'Peluncur rudal di depan. Lindungi kargo.',sp:[...sams(3),...foes(2,1)]},{sp:[...helis(4),...drones(6,2,2)]},{r:'Setengah jalan. Kargo masih utuh?',sp:[...foes(4),...boats(3,2)]},{sp:[...drones(11,1),...sams(2,3)]},{sp:[...heads(5),...foes(2,2)]},{r:'Sedikit lagi. Tahan mereka.',sp:[...aces(3),...drones(6,0,2)]}]},
 {nm:'Benteng Bara',env:'bara',goal:45000,brief:'Benteng terbang musuh mengudara di atas gunung api. Akhiri di sini.',waves:[
  {r:'Semua yang mereka punya ada di sini.',sp:[...foes(4),...drones(6,1,1)]},{sp:[...sams(3),...helis(3,1)]},{sp:[...heads(5),...boats(4,1)]},{r:'Kawah di depan. Awas abu.',sp:[...drones(11,2),...foes(3,2)]},{sp:[...sams(4),...helis(3,2)]},{r:'Tiga jagoan mereka turun.',sp:aces(3)},{r:'Benteng! Hancurkan menara senjatanya dulu, baru intinya.',boss:'Benteng Bara',sp:[[1,'fort',{}],...drones(6,2,22)]}]}];
export const endless=n=>{if(n%5===0)return n%10===0?{boss:'Benteng Bara',r:'Benteng terbang terdeteksi.',sp:[[1,'fort',{}]]}:{boss:'Pengebom induk',r:'Pengebom induk masuk jangkauan.',sp:[[1,'boss',{}],...drones(5,0,12)]};
 const k=Math.min(2+(n>>1),6),L=[()=>drones(Math.min(5+n,12),n%3),()=>foes(Math.min(k,5)),()=>boats(k),()=>heads(k),()=>helis(Math.min(k,4)),()=>sams(Math.min(k,4)),()=>aces(Math.min(1+(n>>3),3))];
 const s=[...L[(n-1)%7]()];if(n>2)s.push(...L[(n+2)%7]().map(([t,a,o])=>[t+1.5,a,o]));if(n>7)s.push(...L[(n+4)%7]().map(([t,a,o])=>[t+3,a,o]));return{sp:s}};
export const TUT=t=>[
 {tx:t?'Geser jari di layar untuk mengarahkan jet':'Gerakkan mouse (atau WASD) untuk mengarahkan jet',ok:g=>g.moved>2.2},
 {tx:t?'Tahan tombol Boost untuk ngebut':'Tahan Shift untuk ngebut',ok:g=>g.boosted>.7},
 {tx:t?'Arahkan lingkaran ke drone, tembakan jalan sendiri':'Arahkan ke drone, tahan klik kiri untuk menembak',sp:()=>drones(5).map(([a,b,o])=>[a,b,{...o,calm:1}]),ok:g=>g.kills>=2},
 {tx:t?'Dekatkan bidikan sampai kotaknya merah, lalu tekan Rudal':'Dekatkan bidikan sampai kotaknya merah, lalu klik kanan untuk rudal',sp:()=>foes(2).map(([a,b,o])=>[a,b,{...o,calm:1}]),ok:g=>g.fired>0},
 {tx:t?'Tekan Guling untuk menghindar. Saat berguling kamu kebal':'Tekan Q atau E untuk berguling. Saat berguling kamu kebal',ok:g=>g.rolls>0}];
