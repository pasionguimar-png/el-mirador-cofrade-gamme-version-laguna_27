(() => {
const $ = id => document.getElementById(id);
const screens = ['welcome','quiz','break','finish'];
let level = 0, question = 0, score = 0, answered = false;
const total = GAME_LEVELS.reduce((n,l)=>n+l.questions.length,0);
function show(id){screens.forEach(s=>$(s).classList.toggle('hidden',s!==id));window.scrollTo({top:0,behavior:'smooth'});}
function renderRail(){
  $('levelList').innerHTML = GAME_LEVELS.map((l,i)=>`<li class="${i===level?'active ':''}${i<level?'done':''}">${i<level?'✦':String(i+1).padStart(2,'0')} · ${l.title}</li>`).join('');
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
  $('answers').innerHTML='';
  $('feedback').classList.add('hidden');
  $('score').textContent=`ACIERTOS: ${score}`;
  $('photoBox').classList.add('hidden');
  if(item.image){$('photo').src=item.image;$('photo').alt=item.caption||'Fotografía cofrade';$('credit').textContent=item.credit||'';$('photoBox').classList.remove('hidden');}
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
    const data=GAME_LEVELS[level];$('medal').textContent=level%2===0?'✝':'MC';
    $('breakTitle').textContent='¡Reto superado!';
    $('breakText').textContent=`Has completado «${data.title}». Ya tienes una nueva insignia en tu recorrido por la Semana Santa lagunera.`;
    $('awardName').textContent=data.badge;
    $('gallery').innerHTML='<div class="gallery-note">✦ &nbsp; EDICIÓN LAGUNERA &nbsp; ✦</div>';
    show('break');
  } else {
    $('finalText').textContent=`Has completado los diez retos y conseguido todas las insignias. Resultado: ${score} aciertos de ${total} preguntas.`;
    show('finish');
  }
}
$('start').addEventListener('click',()=>{level=0;question=0;score=0;renderQuestion();});
$('next').addEventListener('click',()=>{level++;question=0;renderQuestion();});
$('again').addEventListener('click',()=>{level=0;question=0;score=0;renderQuestion();});
$('home').addEventListener('click',e=>{e.preventDefault();show('welcome');});
show('welcome');
})();