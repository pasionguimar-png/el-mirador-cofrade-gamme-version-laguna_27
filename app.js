(() => {
const $ = id => document.getElementById(id);
const screens = ['welcome','quiz','break','finish'];
let level = 0, question = 0, score = 0, answered = false, photoIndex = 0, currentPhotos = [];
const total = GAME_LEVELS.reduce((n,l)=>n+l.questions.length,0);
function show(id){screens.forEach(s=>$(s).classList.toggle('hidden',s!==id));window.scrollTo({top:0,behavior:'smooth'});}
function renderRail(){
  $('levelList').innerHTML = GAME_LEVELS.map((l,i)=>`<li class="${i===level?'active ':''}${i<level?'done':''}">${i<level?'✦':String(i+1).padStart(2,'0')} · ${l.title}</li>`).join('');
}
function setPhoto(index){
  if(!currentPhotos.length){$('questionGallery').classList.add('hidden');return;}
  photoIndex=(index+currentPhotos.length)%currentPhotos.length;
  const p=currentPhotos[photoIndex];
  $('photo').onerror=()=>{
    const failed=currentPhotos.splice(photoIndex,1);
    if(currentPhotos.length) setPhoto(photoIndex%currentPhotos.length);
    else $('questionGallery').classList.add('hidden');
  };
  $('photo').src=p.src; $('photo').alt=p.alt||'Semana Santa de La Laguna'; $('credit').textContent=p.credit||'Wikimedia Commons';
  $('photoCount').textContent=`${photoIndex+1} / ${currentPhotos.length}`;
  $('photoDots').innerHTML=currentPhotos.map((_,i)=>`<button type="button" class="photo-dot ${i===photoIndex?'active':''}" data-photo="${i}" aria-label="Ver fotografía ${i+1}"></button>`).join('');
  $('photoDots').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setPhoto(Number(b.dataset.photo))));
  $('questionGallery').classList.remove('hidden');
}
function renderQuestion(){
  const data=GAME_LEVELS[level], item=data.questions[question];
  $('levelNo').textContent=`RETO ${String(level+1).padStart(2,'0')} / 10`;
  $('levelTitle').textContent=data.title;
  $('counter').textContent=`${question+1} / ${data.questions.length}`;
  $('bar').style.width=`${((level*5+question)/total)*100}%`;
  $('category').textContent=data.category;
  $('qnum').textContent=`PREGUNTA ${String(level*5+question+1).padStart(2,'0')} / ${total}`;
  $('question').textContent=item.q;
  $('answers').innerHTML=''; $('feedback').classList.add('hidden'); $('score').textContent=`ACIERTOS: ${score}`;
  currentPhotos=(item.images&&item.images.length?item.images:(data.galleryImages||[]));
  if(!currentPhotos.length&&data.image) currentPhotos=[{src:data.image,alt:data.caption,credit:data.credit}];
  setPhoto(0);
  item.a.forEach((answer,i)=>{
    const b=document.createElement('button');b.className='answer';b.textContent=answer;b.addEventListener('click',()=>choose(i));$('answers').appendChild(b);
  });
  renderRail();answered=false;show('quiz');
}
function choose(index){
  if(answered)return;answered=true;
  const item=GAME_LEVELS[level].questions[question], buttons=[...$('answers').children], good=index===item.correct;
  if(good)score++;
  buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add('correct');else if(i===index)b.classList.add('wrong');});
  $('feedback').innerHTML=`<strong>${good?'¡Muy bien!':'Vamos aprendiendo.'}</strong> ${item.why}`;
  $('feedback').classList.remove('hidden');$('score').textContent=`ACIERTOS: ${score}`;
  const next=document.createElement('button');next.className='primary';next.style.marginTop='16px';next.textContent=question===4?(level===9?'Ver resultado final':'Conseguir mi insignia'):'Siguiente pregunta →';
  next.addEventListener('click',advance);$('feedback').appendChild(document.createElement('br'));$('feedback').appendChild(next);
}
function advance(){
  if(question<4){question++;renderQuestion();return;}
  if(level<9){
    const data=GAME_LEVELS[level];$('medal').innerHTML=`<img src="${data.badgeImage}" alt="Insignia ${level+1}" class="badge-art">`;
    $('breakTitle').textContent='¡Reto superado!';
    $('breakText').textContent=`Has completado «${data.title}». Ya tienes una nueva insignia en tu recorrido por la Semana Santa lagunera.`;
    $('awardName').textContent=data.badge;
    $('gallery').innerHTML=(data.galleryImages||[]).map(p=>`<figure class="gallery-item"><img src="${p.src}" alt="${p.alt}" loading="lazy" onerror="this.closest('figure').remove()"><figcaption>${p.credit||''}</figcaption></figure>`).join('');
    show('break');
  } else {
    $('finalText').textContent=`Has completado los diez retos y conseguido todas las insignias. Resultado: ${score} aciertos de ${total} preguntas.`;
    show('finish');
  }
}
$('photoPrev').addEventListener('click',()=>setPhoto(photoIndex-1));
$('photoNext').addEventListener('click',()=>setPhoto(photoIndex+1));
$('start').addEventListener('click',()=>{level=0;question=0;score=0;renderQuestion();});
$('next').addEventListener('click',()=>{level++;question=0;renderQuestion();});
$('again').addEventListener('click',()=>{level=0;question=0;score=0;renderQuestion();});
$('home').addEventListener('click',e=>{e.preventDefault();show('welcome');});
show('welcome');
})();
