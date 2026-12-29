const CARS=[
  {id:"vaz",name:"ВАЗ-2101",icon:"🚗",rar:"common",inc:2},
  {id:"zaz",name:"ЗАЗ Таврія",icon:"🚙",rar:"common",inc:3},
  {id:"lanos",name:"Daewoo Lanos",icon:"🚕",rar:"common",inc:4},
  {id:"golf",name:"VW Golf",icon:"🚘",rar:"rare",inc:10},
  {id:"camry",name:"Toyota Camry",icon:"🚔",rar:"rare",inc:14},
  {id:"bmw",name:"BMW E34",icon:"🏎️",rar:"rare",inc:18},
  {id:"gelik",name:"Mercedes G63",icon:"🚙",rar:"epic",inc:40},
  {id:"porsche",name:"Porsche 911",icon:"🏎️",rar:"epic",inc:55},
  {id:"audi",name:"Audi RS6",icon:"🚘",rar:"epic",inc:70},
  {id:"lambo",name:"Lamborghini",icon:"🏎️",rar:"legend",inc:150},
  {id:"ferrari",name:"Ferrari SF90",icon:"🏎️",rar:"legend",inc:220},
  {id:"bugatti",name:"Bugatti Chiron",icon:"🚀",rar:"legend",inc:350}
];

function getCarsIncome(){
  let sum=0;
  CARS.forEach(c=>{const lvl=state.cars?.[c.id]||0;if(lvl>0)sum+=c.inc*lvl});
  return sum;
}

function renderGarage(){
  const grid=document.getElementById("carsGrid");
  grid.innerHTML="";
  let unlocked=0;
  CARS.forEach(c=>{
    const lvl=state.cars?.[c.id]||0;
    if(lvl>0)unlocked++;
    const div=document.createElement("div");
    div.className=`car-card r-${c.rar}${lvl>0?" unlocked":""}`;
    div.innerHTML=lvl>0
      ?`<div style="font-size:26px">${c.icon}</div><div style="font-weight:700;font-size:13px;margin:2px 0">${c.name}</div><div style="font-size:11px;color:#38bdf8">Ур.${lvl} (+${c.inc*lvl}/3с)</div>`
      :`<div style="font-size:24px">🔒</div><div style="font-weight:700;font-size:13px;margin:2px 0">???</div><div style="font-size:11px;color:#6b7280">+${c.inc}/3с</div>`;
    grid.appendChild(div);
  });
  document.getElementById("carsCount").textContent=unlocked;
}

function updateCasesUI(){
  const now=Date.now(),freeBtn=document.getElementById("caseFreeBtn");
  if(now>=(state.freeNext||0)){
    freeBtn.disabled=false;freeBtn.textContent="Відкрити";
  }else{
    freeBtn.disabled=true;
    const sec=Math.ceil((state.freeNext-now)/1000),m=Math.floor(sec/60),s=sec%60;
    freeBtn.textContent=`${m}:${s<10?"0"+s:s}`;
  }
  document.getElementById("caseSilverBtn").disabled=state.score<150;
  document.getElementById("caseDiaBtn").disabled=state.score<600;
  document.getElementById("caseGoldBtn").disabled=(state.gold||0)<15;
}

function showModal(icon,title,desc){
  document.getElementById("modalIcon").textContent=icon;
  document.getElementById("modalTitle").textContent=title;
  document.getElementById("modalDesc").textContent=desc;
  document.getElementById("rewardModal").classList.add("open");
  if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("success");
}
function closeModal(){document.getElementById("rewardModal").classList.remove("open")}

function pickCar(rarList){
  const pool=CARS.filter(c=>rarList.includes(c.rar));
  const car=pool[Math.floor(Math.random()*pool.length)];
  if(!state.cars)state.cars={};
  const isDup=(state.cars[car.id]||0)>0;
  state.cars[car.id]=(state.cars[car.id]||0)+1;
  showModal(car.icon,isDup?`${car.name} (Ур.${state.cars[car.id]})`:`Нове авто: ${car.name}!`,isDup?`Дублікат прокачав авто! Дохід: +${car.inc*state.cars[car.id]} 💎 / 3с`:`Додано в гараж! Пасивний дохід: +${car.inc} 💎 / 3с`);
}

function openCase(type){
  const r=Math.random()*100;
  if(type==="free"){
    if(Date.now()<(state.freeNext||0))return;
    state.freeNext=Date.now()+30*60*1000;
    if(r<15)pickCar(["common"]);
    else if(r<35){state.gold=(state.gold||0)+1;showModal("🪙","+1 Золото!","Збирай 15 🪙 для Золотого сейфу");}
    else{const d=15+Math.floor(Math.random()*26);state.score+=d;showModal("💎",`+${d} 💎`,"Непоганий старт із базової скрині!");}
  }else if(type==="silver"){
    if(state.score<150)return;
    state.score-=150;
    if(r<12)pickCar(["common"]);
    else if(r<20)pickCar(["rare"]);
    else if(r<50){const g=2+Math.floor(Math.random()*2);state.gold=(state.gold||0)+g;showModal("🪙",`+${g} Золота!`,"Рідкісна валюта для Золотого сейфу");}
    else{const d=80+Math.floor(Math.random()*141);state.score+=d;showModal("💎",`+${d} 💎`,"Діаманти з Тюнінг-кейсу!");}
  }else if(type==="dia"){
    if(state.score<600)return;
    state.score-=600;
    if(r<15)pickCar(["rare"]);
    else if(r<23)pickCar(["epic"]);
    else if(r<25)pickCar(["legend"]);
    else if(r<65){const g=5+Math.floor(Math.random()*4);state.gold=(state.gold||0)+g;showModal("🪙",`+${g} Золота!`,"Солідний запас для Золотого сейфу!");}
    else{const d=350+Math.floor(Math.random()*551);state.score+=d;showModal("💎",`+${d} 💎`,"Куш із Автосалон-кейсу!");}
  }else if(type==="gold"){
    if((state.gold||0)<15)return;
    state.gold-=15;
    if(r<35)pickCar(["epic"]);
    else if(r<60)pickCar(["legend"]);
    else{const d=1500+Math.floor(Math.random()*1501);state.score+=d;showModal("💎",`Джекпот +${d} 💎`,"Мега-нагорода із Золотого сейфу!");}
  }
  updateUI();saveProgress();
}
