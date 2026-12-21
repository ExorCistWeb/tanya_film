'use strict';
const $=q=>document.querySelector(q);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro=$('#intro');
try {
  if(sessionStorage.getItem('tanya16')) intro.remove();
  else sessionStorage.setItem('tanya16','1');
} catch {}
if(intro.isConnected){
  setTimeout(()=>$('#clock').textContent='16:00',470);
  setTimeout(()=>intro.remove(),1580);
}
const song=$('#song'),boom=$('#boom'),mini=$('.mini'),promptText=$('#prompt');
let started=false,away=false;
function refreshMusic(){
  const on=!song.paused;
  document.body.classList.toggle('playing',on);
  for(const button of [boom,mini]){
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',(on?'Пауза':'Включить')+' • Neverlove — Альтушка');
  }
  promptText.textContent=on?'На паузу?':'Врубай звук!';
  mini.hidden=!started||!away;
}
for(const button of [boom,mini])button.onclick=()=>{
  if(song.paused) song.play().catch(()=>{promptText.textContent='Жми ещё раз!'});
  else song.pause();
};
song.onplaying=()=>{started=true;refreshMusic()};
song.onpause=refreshMusic;
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{away=!entry.isIntersecting;refreshMusic()}).observe(boom);
  if(!reduced){
    document.body.classList.add('anim');
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    },{threshold:.08});
    document.querySelectorAll('[data-in]').forEach(el=>observer.observe(el));
  }
}
const frames=[
[1339,'Фирменный прищур','Вот так ты ищешь хороший свет. А мы стоим где сказали и боимся моргнуть.','Таня прикрывает глаза рукой на солнце'],
[1423,'Свет ты поймала','Желаем, чтобы заказчики так же быстро ловили твой замысел. И сразу переводили предоплату.','Портрет в красном свете'],
[1317,'За сильную Таню','Тянуть штангу, которая весит столько же, сколько ты, — это мощно. Всё остальное тащить на себе необязательно. У тебя есть мы.','Таня на скамейке в лесу'],
[1324,'Курс на отпуск','Пусть почаще получается уехать туда, где из рабочих вопросов только «Кто меня сфоткает?».','На катере в тёмных очках'],
[1329,'Посадка открыта','А если кто-то спросит, куда ты собралась, говори, что у тебя выездная съёмка.','Таня на посадке в самолёт'],
[1746,'Те самые стрелки','Идеально ровные. Даже три питбуля сидят смирно.','Селфи у зеркала в гримёрной'],
[1309,'Крупным планом','Ты и сама знаешь, как это красиво. Просто мы хотели сказать ещё раз.','Портрет с ярким макияжем'],
[1733,'Почти кино','Желаем снимать то, от чего у тебя самой мурашки, и получать за это неприлично много денег.','Кадр из машины в красном свете'],
[1528,'Вечерний выход','Пусть тебя чаще зовут на праздники просто танцевать. Камеру можешь оставить дома.','В чёрном платье у огней города'],
[1544,'Мягкий свет','Хочется, чтобы к тебе относились так же бережно, как ты выбираешь свет для чужих портретов.','Таня в белой рубашке'],
[1740,'Не удаляй этот кадр','Немножко не в фокусе, зато ты так улыбаешься. Побольше бы нам всем вот таких фотографий.','Улыбка на мосту вечером']
];
const strip=$('.strip'),dots=$('.dots');
let active=-1;
function choose(i){
  if(i===active)return;
  active=i;
  [strip,dots].forEach(parent=>Array.from(parent.children).forEach((btn,j)=>{
    btn.classList.toggle('active',i===j);
    btn.setAttribute('aria-current',String(i===j));
  }));
  $('.copy h3').textContent=frames[i][1];
  $('.copy p').textContent=frames[i][2];
  if(!reduced)$('.copy').animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:280});
}
function go(i,instant=false){
  const btn=strip.children[i];
  if(!btn)return;
  const left=btn.offsetLeft+(btn.offsetWidth-strip.clientWidth)/2;
  strip.scrollTo({left,behavior:(instant||reduced)?'instant':'smooth'});
  if(instant)choose(i);
}
frames.forEach(([file,title,,alt],i)=>{
  const photo=document.createElement('button'),dot=document.createElement('button');
  const img=new Image();
  img.alt=alt; img.src='assets/'+file+'.webp'; img.draggable=false;
  if(file===1740)img.style.objectPosition='50% 93%';
  photo.append(img);photo.setAttribute('aria-label',title);
  dot.setAttribute('aria-label','Показать кадр «'+title+'»');
  photo.onclick=()=>go(active===i?(i+1)%frames.length:i);
  dot.onclick=()=>go(i);
  strip.append(photo);dots.append(dot);
});
go(0,true);
let queued=false;
strip.addEventListener('scroll',()=>{
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{
    queued=false;
    const middle=strip.scrollLeft+strip.clientWidth/2;
    let dist=Infinity,index=0;
    Array.from(strip.children).forEach((btn,i)=>{
      const d=Math.abs(btn.offsetLeft+btn.offsetWidth/2-middle);
      if(d<dist){dist=d;index=i}
    });
    choose(index);
  });
},{passive:true});
strip.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();go((active+(e.key==='ArrowRight'?1:-1)+frames.length)%frames.length);
  }
};
let prevWidth=innerWidth;
window.addEventListener('resize',()=>{if(innerWidth!==prevWidth){prevWidth=innerWidth;go(active,true)}});
function confetti(){
  if(reduced)return;
  for(let i=0;i<78;i++){
    const c=document.createElement('i');c.className='confetti';
    c.style.left=Math.random()*100+'%';c.style.background=['#e3ff35','#ff248a','#caadff','#fff8e6'][i%4];
    document.body.append(c);
    c.animate([{transform:'translateY(-28px)'},{transform:'translate('+(Math.random()*320-160)+'px,110vh) rotate('+(Math.random()*970+180)+'deg) rotateY(510deg)'}],{duration:1450+Math.random()*1550,delay:Math.random()*450,fill:'both'}).onfinish=()=>c.remove();
  }
}
$('#cheat').onclick=function(){
  this.disabled=true;
  const cash=$('#cash');cash.classList.remove('win');
  let i=0;
  const timer=setInterval(()=>{
    cash.textContent='> '+'motherlode'.slice(0,++i)+'_';
    if(i===12){
      clearInterval(timer);cash.textContent='+50 000 § на новый объектив!';
      cash.classList.add('win'); confetti();this.disabled=false;this.textContent='Ещё 50 000 §';
    }
  },reduced?5:86);
};
const shoot=$('#shoot'),direction=$('.direction'),secret=$('#secret'),age=$('.age');
const first=direction.innerHTML;
let state=0;
shoot.onclick=()=>{
  if(state===0){
    shoot.disabled=true;
    const flash=$('#flash');
    flash.classList.add('snap');
    setTimeout(()=>{
      direction.innerHTML='<h2>Ой. <em>Таня!</em></h2><p>Ищи эту фотографию в «Файлах». И лучше открывай, когда рядом никого нет.</p>';
      age.hidden=secret.hidden=false;
      $('#shoot span').textContent='Снять блюр';
      state=1;if(innerWidth<=760) $(".studio").scrollIntoView({block:"center",behavior:reduced?"instant":"smooth"});
    },95);
    setTimeout(()=>{flash.classList.remove('snap');shoot.disabled=false},reduced?120:1130);
  }else if(state===1){
    secret.classList.add('clear');age.hidden=true;secret.alt='Микки в панамке';
    direction.innerHTML='<h2>18+ <em>котиков</em></h2><p>Столько ты успела прислать, пока мы делали сайт. Шутим, Тань. В «Файлах» ничего нет. Микки сам залез в кадр.</p>';
    $('#shoot span').textContent='Ещё дубль';state=2;
  }else{
    direction.innerHTML=first;secret.hidden=true;secret.classList.remove('clear');secret.alt='Сюрприз за блюром';
    $('#shoot span').textContent='Сфотать';state=0;
  }
};
$('#translate').onclick=function(){
  const note=$('#note');note.hidden=!note.hidden;
  this.setAttribute('aria-expanded',String(!note.hidden));
  this.textContent=note.hidden?'Перевести с кошачьего':'Скрыть перевод';
};
$('#blow').onclick=function(){
  const cake=$('.cake'),out=cake.classList.toggle('out');
  this.textContent=out?'Зажечь ещё раз':'Задуть свечи';
  cake.setAttribute('aria-label',out?'Свечи погасли':'Торт с тремя горящими свечами');
  $('#wishText').textContent=out?'Пусть сбудется, Танюш! Любим тебя ♡':'';
  if(out)confetti();
};
