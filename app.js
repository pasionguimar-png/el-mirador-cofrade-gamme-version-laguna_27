const LEVELS = [
  ["Primeras huellas laguneras","Historia y tradición"],
  ["El Cristo de La Laguna","El Señor de la Ciudad"],
  ["Cristos de La Laguna","Imágenes y parroquias"],
  ["Las Vírgenes laguneras","Dolorosas y advocaciones"],
  ["Lunes Santo","La Oración en el Huerto y otros pasos"],
  ["Martes Santo","La Concepción y sus pasos"],
  ["Hermandades y cofradías","Quienes mantienen la tradición"],
  ["Los días grandes","Procesiones y traslados"],
  ["Arte e imaginería","Escultores, tallas y orfebrería"],
  ["El gran reto lagunero","Conocimiento avanzado"]
];
const $ = id => document.getElementById(id);
let level = 1, questionIndex = 0, score = 0, correctThisLevel = 0, answered = false;
const byLevel = n => window.PREGUNTAS.filter(q => q.level === n);

function renderLevelList(){
  $("levelList").innerHTML = LEVELS.map((l,i)=>`<div class="level-item"><span class="level-number">${i+1}</span><div><strong>${l[0]}</strong><small>${l[1]}</small></div></div>`).join("");
}
function show(id){$(id).classList.remove("hidden")}
function hide(id){$(id).classList.add("hidden")}
function startGame(){
  level=1; questionIndex=0; score=0; correctThisLevel=0;
  hide("welcome"); hide("result"); show("game"); renderQuestion();
}
function renderQuestion(){
  const qs=byLevel(level), q=qs[questionIndex]; answered=false;
  $("levelKicker").textContent=`NIVEL ${level} DE 10`;
  $("levelTitle").textContent=LEVELS[level-1][0];
  $("levelSubtitle").textContent=LEVELS[level-1][1];
  $("score").textContent=score;
  $("questionCount").textContent=`Pregunta ${questionIndex+1} de ${qs.length}`;
  $("levelProgress").textContent=`${correctThisLevel} / 5 correctas`;
  $("progressBar").style.width=`${((level-1)*5+questionIndex)/50*100}%`;
  $("questionText").textContent=q.question;
  $("answers").innerHTML="";
  q.options.forEach((option,i)=>{
    const b=document.createElement("button");
    b.className="answer"; b.textContent=String.fromCharCode(65+i)+". "+option;
    b.addEventListener("click",()=>chooseAnswer(i,b)); $("answers").appendChild(b);
  });
  hide("feedback"); hide("nextBtn"); hide("questionImageWrap");
}
function chooseAnswer(index,button){
  if(answered)return; answered=true;
  const q=byLevel(level)[questionIndex], buttons=[...$("answers").children];
  buttons.forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add("correct");});
  if(index===q.answer){score++;correctThisLevel++;button.classList.add("correct");}
  else button.classList.add("wrong");
  $("score").textContent=score;
  $("levelProgress").textContent=`${correctThisLevel} / 5 correctas`;
  const result=index===q.answer?"¡Correcto!":"No era esa. La respuesta correcta está marcada.";
  $("feedback").innerHTML=`<strong>${result}</strong><br>${q.explanation}<br><br><span>Fuente: <a href="${q.source}" target="_blank" rel="noopener noreferrer">consultar documentación</a></span>`;
  show("feedback"); $("nextBtn").textContent=questionIndex===4?(level===10?"Ver resultado final":"Pasar al siguiente nivel"):"Siguiente pregunta →"; show("nextBtn");
}
function nextQuestion(){
  if(!answered)return;
  if(questionIndex<4){questionIndex++;renderQuestion();return;}
  if(level<10){level++;questionIndex=0;correctThisLevel=0;renderQuestion();return;}
  finishGame();
}
function finishGame(){
  hide("game");show("result");$("finalScore").textContent=score;
  $("resultTitle").textContent=score>=45?"¡Conoces muy bien la Semana Santa lagunera!":score>=30?"¡Buen recorrido cofrade!":"¡Has dado tus primeros pasos por la historia lagunera!";
  $("resultText").textContent=`Has completado los diez niveles y conseguido ${score} de 50 puntos. Puedes volver a jugar y consultar las fuentes de cada pregunta para seguir aprendiendo.`;
}
$("startBtn").addEventListener("click",startGame);
$("nextBtn").addEventListener("click",nextQuestion);
$("restartBtn").addEventListener("click",()=>{hide("result");show("welcome");});
renderLevelList();
