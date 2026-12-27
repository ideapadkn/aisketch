/* Winter extras: falling snow, snow on the cast, seasonal lines and the "qorxat" (snow letter) a visitor sends to a friend.
   Runs after the main script in index.html and does nothing unless <html> has class "winter". */
(function(){
"use strict";
if(!root.classList.contains("winter"))return;
const $=(s,p=document)=>p.querySelector(s),ru=()=>lang==="ru";
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const md=today().slice(5),newYear=md>="12-15"||md<="01-10";

/* ===== Falling snow on a canvas; stops when off screen or in a hidden tab ===== */
function snowfall(host,{per=8500,max=150}={}){
  const cv=el("canvas","w-snow"),cx=cv.getContext("2d");cv.setAttribute("aria-hidden","true");host.append(cv);
  let W=0,H=0,flakes=[],bits=[],raf=0,last=0,wind=6,gust=0,seen=false;
  const flake=top=>{const z=Math.random()**1.7;return{x:Math.random()*(W+80)-40,y:top?-6:Math.random()*H,z,r:.8+z*2.6,v:20+z*52,p:Math.random()*6.3,s:.5+Math.random()};};
  function size(){
    const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);
    if(!w||!h||(w===W&&h===H))return;
    W=w;H=h;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
    flakes=Array.from({length:Math.min(max,Math.round(W*H/per))},()=>flake(false));
    draw();
  }
  function draw(){
    cx.clearRect(0,0,W,H);cx.fillStyle="#fff";
    for(const [lo,hi,a] of [[0,.2,.55],[.2,.6,.78],[.6,1.01,.95]]){
      cx.globalAlpha=a;cx.beginPath();
      for(const f of flakes) if(f.z>=lo&&f.z<hi){cx.moveTo(f.x+f.r,f.y);cx.arc(f.x,f.y,f.r,0,6.29);}
      cx.fill();
    }
    cx.globalAlpha=1;cx.beginPath();
    for(const b of bits){const r=b.r*Math.min(1,b.life*2.2);cx.moveTo(b.x+r,b.y);cx.arc(b.x,b.y,r,0,6.29);}
    cx.fill();
  }
  function frame(t){
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;gust*=.97;
    for(const f of flakes){
      f.p+=dt*f.s;f.y+=f.v*dt;f.x+=((wind+gust)*(.4+f.z)+Math.sin(f.p)*13)*dt;
      if(f.y>H+6) Object.assign(f,flake(true));
      if(f.x>W+44) f.x=-40; else if(f.x<-44) f.x=W+40;
    }
    for(const b of bits){b.vy+=520*dt;b.vx*=.985;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;}
    bits=bits.filter(b=>b.life>0);
    draw();raf=requestAnimationFrame(frame);
  }
  const run=()=>{cancelAnimationFrame(raf);if(seen&&!document.hidden&&!reduce){last=performance.now();raf=requestAnimationFrame(frame);}};
  new ResizeObserver(size).observe(cv);size();
  new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;run();}).observe(cv);
  document.addEventListener("visibilitychange",run);
  return{
    blow(v){gust=Math.max(-170,Math.min(170,gust+v));},
    // Clumps fly off the top of a character
    burst(node,n=60){
      if(reduce)return;
      const r=node.getBoundingClientRect(),c=cv.getBoundingClientRect();
      for(let i=0;i<n;i++){const u=Math.random();
        bits.push({x:r.left-c.left+r.width*(.14+.72*u),y:r.top-c.top+r.height*(.03+Math.random()*.3),vx:(u-.5)*330+(Math.random()-.5)*150,vy:-90-Math.random()*200,r:1.4+Math.random()**2*5,life:.7+Math.random()*.8});}
    }
  };
}

/* ===== Hero ===== */
const wrap=$(".hero-wrap"),stage=$("#stage"),sky=snowfall(wrap);
if(matchMedia("(hover: hover)").matches) wrap.addEventListener("pointermove",e=>sky.blow(e.movementX*.5));
for(const side of ["l","r"]){
  const t=Object.assign(el("img","w-archa "+side),{src:"assets/winter/archa.webp",alt:"",width:542,height:760});stage.prepend(t);
}
// A fringe of snow along the round front edge of the stage
const rim=(()=>{
  let d="M0 0A300 50 0 0 0 600 0",x=600;const drops=[7,13,6,16,9,12,5,15,8,14,6,11,8,13],w=600/drops.length;
  const y=x=>50*Math.sqrt(Math.max(0,1-((x-300)/300)**2));
  d="M0 0";for(let i=0;i<=40;i++) d+=`L${i*15} ${(y(i*15)-9).toFixed(1)}`;
  for(const k of drops){const m=x-w/2;d+=`Q${m.toFixed(1)} ${(y(m)+k*1.7).toFixed(1)} ${(x-w).toFixed(1)} ${(y(x-w)+2).toFixed(1)}`;x-=w;}
  return `<svg class="w-rim" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d="${d}Z" fill="#E4EDFA"/></svg>`;
})();
document.querySelectorAll(".deck").forEach(d=>d.insertAdjacentHTML("beforeend",rim));

/* ===== Snow on the characters ===== */
const SNOWY=["gorilla","ordak","sher","quyon","yolbars","kapibara","tovuq"];
function cover(fig,id){
  let s=$(".w-on",fig);
  if(!SNOWY.includes(id)){s?.remove();return;}
  if(!s){s=Object.assign(el("img","w-on"),{alt:"",loading:"lazy"});fig.append(s);}
  s.srcset=`assets/winter/cast/${id}-sm.webp 1x, assets/winter/cast/${id}.webp 2x`;s.src=`assets/winter/cast/${id}-sm.webp`;
}
function shake(node,snow){node.classList.add("shaken");clearTimeout(node._s);node._s=setTimeout(()=>node.classList.remove("shaken"),400);snow?.burst($(".fig",node)||node);}
stage.querySelectorAll(".actor").forEach(a=>{cover($(".fig",a),a.dataset.who);a.addEventListener("click",()=>shake(a,sky));});
document.querySelectorAll('[data-who="mascot"]').forEach(a=>{cover($(".fig",a),"kapibara");a.addEventListener("click",()=>shake(a));});

/* ===== Seasonal lines ===== */
const lines=(who,uz,r)=>{CAST[who].uz=uz;CAST[who].ru=r;};
lines("sher",[...(newYear?["Yangi yilingiz muborak!"]:[]),"Qor yog'di! Reklama kerakmi?","{views} ko'rish — {days} kunda!","Qo'l-oyoq muzlasa ham, kuylayman!"],
             [...(newYear?["С Новым годом!"]:[]),"Снег пошёл! Нужна реклама?","{views} просмотров за {days}!","Лапы мёрзнут, а я пою!"]);
lines("ordak",["Qimmat, aka!","Sovuqmi? Menda pat bor!","Ko'zoynagim terlab ketdi!"],["Дорого, ака!","Холодно? А у меня пух!","Очки запотели!"]);
lines("quyon",["Qulog'im muzladi!","Sahnada joy bor — siz uchun!"],["Уши замёрзли!","На сцене есть место — для вас!"]);
lines("gorilla",["Baraban chalsam — isib ketaman!","Brendingizni barabanda chalamiz!"],["Барабаню, чтобы согреться!","Отстучим ваш бренд на барабане!"]);
lines("yolbars",["Barmog'im muzladi, lekin chalaman!","Gitara tayyor — brendingiz qani?"],["Лапы мёрзнут, но играю!","Гитара готова — где ваш бренд?"]);
lines("kapibara",["Choy ichamiz!","Mandarin kimga?"],["Пьём чай!","Кому мандаринку?"]);
lines("mascot",["Assalomu alaykum! Mandarin oling!","Men — saytingiz qahramoni!"],["Здравствуйте! Угощайтесь мандаринкой!","Я — герой вашего сайта!"]);
lines("tipratikan",["Qor kurayman, qor kurayman…","Oxirigacha o'qidingizmi? Rahmat!"],["Мету снег, мету снег…","Дочитали до конца? Спасибо!"]);
renderPhrases(["Qor yog'yapti!","Shapkangni kiy!","Qimmat, aka!","Eshikni yop, sovuq!","Yo'ldaman!","Qorbo'ron o'ynaymizmi?","Paypog'ing ho'l-ku!","Choy ichamiz!","Hozir, besh minut!","Bugun dars yo'q ekan!"]);

/* ===== Songs for the demo ===== */
const winterJingles=[
  {uz:"Qor yog'di",ru:"Снег пошёл",l:B=>`Qor yog'di tunda — hamma yoq oppoq,\n${B} bor joyda sovuq yo'q, o'rtoq!\nShapka unutildi, qo'lqop yo'qoldi,\n${B} esa doim yonimda qoldi!`},
  {uz:"Qorbo'ron",ru:"Снежки",l:B=>`Bir, ikki, uch — qorbo'ron boshlandi!\nQo'shni ham chiqdi, hammasi shoshdi.\nKim yutsa, unga sovg'a tayyor:\n${B}, ${B} — bundan zo'ri bormi, yor?`}
];
const winterSongs=[
  {uz:"Shapkangni kiy!",ru:"Шапку надень!",l:N=>`Oyisi dedi: «Shapkangni kiy!»\n${N} dedi: «Sovuqmas, qo'y!»\nBurni qizardi, qulog'i muzladi,\n${N} o'zi shapka izladi!`},
  {uz:"Chana",ru:"Санки",l:N=>`${N}, ${N}, uyg'on, qor yog'di!\nKo'cha-ko'y oppoq, daraxtlar qotdi.\nChanani olib chopdi-yu,\n${N} qorga sho'ng'ib botdi!`}
];
if(newYear){
  winterJingles.unshift({uz:"Yangi yil",ru:"Новый год",l:B=>`Archa yasandi, chiroqlar yondi,\nMehmonlar keldi, dasturxon to'ldi.\nQorbobo so'radi: «Sovg'ang qani?»\nMen dedim: «${B} — eng zo'ri, mana!»`});
  winterSongs.unshift({uz:"Qorboboga xat",ru:"Письмо Корбобо",l:N=>`Archa yonida ${N} turibdi,\nQorboboga xat yozib qo'yibdi:\n«Mashina, telefon, yana bir uy!»\nQorbobo kuldi: «${N}, bu-ku to'y!»`});
}
LISTS.brand=[...winterJingles,JINGLES[0],JINGLES[1]];
LISTS.name=[...winterSongs,SONGS[0],SONGS[5]];

/* ===== Qorxat. An Uzbek first-snow custom: you hand a friend a playful letter with a condition, and whoever takes it is "caught".
   Links carry the verse by its number, so keep the order and only add new ones at the end. ===== */
LISTS.qorxat=[
  {uz:"Qorxat: osh",ru:"Письмо про плов",l:N=>ru()
    ?`Снег повалил — белым-бело!\n${N}, письмо тебя нашло.\nПисьмо открыто — не убежать:\nПлов за тобой, идём доедать!`
    :`Qor yog'di, qor yog'di — lapa-lapa,\n${N}, kiyib ol tezroq shapka!\nXat qo'lingda — qochib bo'lmaydi,\nOsh damlaysan — bahona o'tmaydi!`},
  {uz:"Qorxat: somsa",ru:"Письмо про самсу",l:N=>ru()
    ?`${N}, письмо — и дело с концом:\nС тебя самса за круглым столом!\nСпрячешься — всё равно найдём:\nПо следам на снегу придём!`
    :`${N}, senga qorxat — oldingmi, bo'ldi!\nKo'chalar oppoq, qor bilan to'ldi.\nEndi bir tandir somsa sendan,\nQochsang topamiz: izing qorda qoldi!`},
  {uz:"Qorxat: choy",ru:"Письмо про чай",l:N=>ru()
    ?`За окном мороз, на столе — чай,\n${N}, гостей скорей встречай!\nУсловие одно: накрывай на стол,\nА то снежками закидаем двор!`
    :`Tashqarida sovuq, ichkarida choy,\n${N}, qorxat keldi — voy-voy-voy!\nShart bitta: dasturxon yozasan,\nBo'lmasa qorbo'ron qilamiz, hoy!`},
  {uz:"Qorxat: mehmon",ru:"Письмо про гостей",l:N=>ru()
    ?`Корбобо спросил: «${N} где?»\nМы сказали: «Дома, в тепле!»\nПисьмо дошло, отговорок нет:\nВ эти выходные ждём обед!`
    :`Qorbobo so'radi: «${N} qayerda?»\nMen aytdim: «Uyda, ko'rpa tagida!»\nXatni oldingmi — bo'ldi, tutilding,\nMehmonga boramiz shu haftada!`}
];
DEMO_T.uz.qorxat={label:"Do'stingizning ismi",ph:"Sardor",send:"Telegram'da yuborish",ex:["Dilshod","Sevara","Jasur","Malika","Bobur"]};
DEMO_T.ru.qorxat={label:"Имя друга",ph:"Sardor",send:"Отправить в Telegram",ex:["Dilshod","Sevara","Jasur","Malika","Bobur"]};
const W_T={
  uz:{w_pill:"Do'stingizga qorxat yuboring",w_tab:"Qorxat",w_singer:"Xatni kim yetkazadi?",w_song:"Xat",w_next:"Boshqa xat",
    w_note:"Qorxat — birinchi qorda do'stga yuboriladigan hazil xat: kim ochsa, shart o'shandan! Ismini yozing, xatni qahramonimiz yetkazadi.",
    q_e2:"Qorxat",q_open:"Xatni ochish",q_rule:"Ochdingizmi — qo'lga tushdingiz: shart sizdan! Endi siz ham boshqa do'stingizga qorxat yuboring.",q_back:"Men ham yuboraman",q_close:"Sahnani ko'rish"},
  ru:{w_pill:"Отправьте другу снежное письмо",w_tab:"Кор хат",w_singer:"Кто доставит письмо?",w_song:"Письмо",w_next:"Другое письмо",
    w_note:"Кор хат — шуточное письмо другу на первый снег: кто открыл, с того и угощение! Напишите имя, а письмо доставит наш герой.",
    q_e2:"Кор хат · снежное письмо",q_open:"Открыть письмо",q_rule:"Письмо открыто — значит, угощение за вами! Теперь ваша очередь: отправьте такое же другу.",q_back:"Отправить своё",q_close:"Посмотреть сцену"}
};
Object.assign(T.uz,W_T.uz);Object.assign(T.ru,W_T.ru);
const FLAKE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6 9.5 3.5M12 6l2.5-2.5M12 18l-2.5 2.5M12 18l2.5 2.5"/></svg>';
const pill=el("a","w-pill in",FLAKE+'<span data-i18n="w_pill"></span>');pill.href="#sinab";
$(".hero h1").before(pill);
const tab=el("button","",'<span data-i18n="w_tab"></span>');
tab.type="button";tab.dataset.mode="qorxat";tab.setAttribute("role","tab");tab.setAttribute("aria-selected","false");
$(".tabs").append(tab);
const note=el("p","w-note");note.dataset.i18n="w_note";note.hidden=true;$(".tabs").after(note);
// In letter mode the demo talks about a letter, not a song
const asLetter={d_singer:"w_singer",d_song:"w_song",g_next:"w_next"},relabel=Object.keys(asLetter).map(k=>[$(`#sinab [data-i18n="${k}"]`),k]);
new MutationObserver(()=>{
  const on=tab.getAttribute("aria-selected")==="true";note.hidden=!on;
  for(const [e,k] of relabel){e.dataset.i18n=on?asLetter[k]:k;e.textContent=T[lang][e.dataset.i18n];}
}).observe(tab,{attributeFilter:["aria-selected"]});
pill.addEventListener("click",()=>setMode("qorxat"));

SEND.qorxat=(c,st)=>{
  const url="https://aisketch.uz/qorxat/?"+new URLSearchParams({n:c.N,s:c.g[0],i:c.i,l:lang});
  const text=ru()?`${c.N}, вам снежное письмо! ❄️`:`${c.N}, sizga qorxat keldi! ❄️`;
  copyText(url);
  openChat(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
  st.textContent=ru()?"Выберите друга в Telegram. Ссылка тоже скопирована: её можно вставить в любой чат.":"Telegram'da do'stingizni tanlang. Havola ham nusxalandi: uni istalgan chatga qo'ysa bo'ladi.";
};

/* ===== The phone in the demo ===== */
const singer=$("#phoneSinger");
snowfall($(".screen"),{per:3600,max:46});
new MutationObserver(()=>cover(singer,singer.dataset.s)).observe(singer,{attributeFilter:["data-s"]});
cover(singer,singer.dataset.s||"sher");

/* ===== Snow on the arches of the reels ===== */
document.querySelectorAll(".reel .rim").forEach(r=>r.insertAdjacentHTML("beforeend",
  '<path class="w-arch" d="M0-5H100V60C97 47 95 42 92.500 44C90 46 88 40 86 36C83.500 31 81 33 78.500 31C75 28 73 22 69 21C65 20 63 23 60 20C56.500 16 54 11 50 12C46 13 45 20 41 20C37 20 35 17 31 20C27 23 26 30 22 29C18.500 28 16.500 30 14 35C11.500 41 9.500 46 7 44C4.500 42 2 48 0 60Z"/>'));

/* ===== Opening a letter: aisketch.uz/qorxat/?n=NAME redirects here as /?qorxat=NAME ===== */
function applyTexts(){document.querySelectorAll("[data-i18n]").forEach(e=>{const v=W_T[lang][e.dataset.i18n];if(v)e.textContent=v;});}
(function(){
  const q=new URLSearchParams(location.search),raw=q.get("qorxat");
  if(raw==null)return;
  const name=cleanName(raw.slice(0,24),false)||(q.get("l")==="ru"?"Друг":"Do'stim");
  const who=SINGERS.find(s=>s[0]===q.get("s"))||SINGERS[0],verse=LISTS.qorxat[+q.get("i")]||LISTS.qorxat[0];
  if((q.get("l")==="ru")!==ru()) setLang(q.get("l")==="ru"?"ru":"uz");
  const d=el("dialog","letter",`<div class="q-in"><span class="fig q-who"><img src="assets/cast/full/${who[0]}.webp" alt=""></span>
    <div class="q-paper"><p class="eyebrow" data-i18n="q_e2"></p><h3 id="qTitle"></h3>
    <button class="btn btn-solid q-open" type="button" data-i18n="q_open"></button>
    <div class="q-fold"><div><p class="q-verse"></p><p class="q-rule" data-i18n="q_rule"></p>
    <div class="btns"><button class="btn btn-solid q-back" type="button" data-i18n="q_back"></button><button class="link q-close" type="button" data-i18n="q_close"></button></div></div></div></div></div>`);
  if(!d.showModal)return;
  d.setAttribute("aria-labelledby","qTitle");
  $("h3",d).textContent=ru()?`${name}, вам письмо!`:`${name}, sizga xat keldi!`;
  $(".q-verse",d).textContent=verse.l(name);
  const fig=$(".q-who",d);cover(fig,who[0]);
  document.body.append(d);
  heroBrand=name;document.getElementById("bannerText").textContent=name;
  d.showModal();
  const snow=snowfall(d,{per:9000,max:110});d.prepend($(".w-snow",d));
  $(".q-open",d).onclick=()=>{d.classList.add("open");fig.classList.add("hop");shake(fig,snow);setTimeout(()=>fig.classList.remove("hop"),600);$(".q-back",d).focus({preventScroll:true});};
  $(".q-close",d).onclick=()=>d.close();
  $(".q-back",d).onclick=()=>{d.close();setMode("qorxat");$("#sinab").scrollIntoView();nameIn.focus({preventScroll:true});};
  d.addEventListener("click",e=>{if(e.target===d)d.close();});
  d.addEventListener("close",()=>{d.remove();history.replaceState(null,"",location.pathname);});
})();

applyTexts();castNames();renderDemo(false);
})();
