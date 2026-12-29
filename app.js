let tg=null,state={score:0,power:1,upgradeCost:10,autoLevel:0,autoCost:50,totalTaps:0,totalSpins:0},saveTimer=null;
const sectors=[{l:"0x",m:0},{l:"1.5x",m:1.5},{l:"0x",m:0},{l:"2x",m:2},{l:"0x",m:0},{l:"1.5x",m:1.5},{l:"2x",m:2},{l:"5x",m:5}];
let currentBet=10,isSpinning=false,currentRotation=0;

function buildWheel(){
  const w=document.getElementById("wheel");
  sectors.forEach((s,i)=>{
    const el=document.createElement("div");
    el.className="wheel-label";el.textContent=s.l;
    el.style.transform=`rotate(${i*45-67.5}deg) translate(68px) rotate(90deg) translate(-50%,-50%)`;
    w.appendChild(el);
  });
}

function updateUI(){
  document.getElementById("score").textContent=state.score;
  document.getElementById("wheelBalance").textContent=state.score;
  document.getElementById("powerText").textContent=state.power;
  document.getElementById("autoText").textContent=state.autoLevel||0;
  document.getElementById("btnPower").textContent=state.power;
  document.getElementById("lvlText").textContent=state.power;
  document.getElementById("autoLvlText").textContent=state.autoLevel||0;
  document.getElementById("profTaps").textContent=state.totalTaps;
  document.getElementById("profSpins").textContent=state.totalSpins||0;
  const b=document.getElementById("buyPowerBtn");
  b.textContent=state.upgradeCost+" 💎";b.disabled=state.score<state.upgradeCost;
  const ab=document.getElementById("buyAutoBtn");
  ab.textContent=(state.autoCost||50)+" 💎";ab.disabled=state.score<(state.autoCost||50);
  const sp=document.getElementById("spinBtn");
  sp.textContent=`КРУТИТИ ЗА ${currentBet} 💎`;sp.disabled=isSpinning||state.score<currentBet;
}

function saveProgress(){
  const raw=JSON.stringify(state);
  try{localStorage.setItem("app_save_v1",raw)}catch(e){}
  if(tg?.CloudStorage){clearTimeout(saveTimer);saveTimer=setTimeout(()=>tg.CloudStorage.setItem("app_save_v1",raw),400)}
}

function loadProgress(cb){
  let loc=null;try{const r=localStorage.getItem("app_save_v1");if(r)loc=JSON.parse(r)}catch(e){}
  if(tg?.CloudStorage){
    tg.CloudStorage.getItem("app_save_v1",(err,val)=>{
      if(!err&&val){try{Object.assign(state,JSON.parse(val))}catch(e){}}else if(loc)Object.assign(state,loc);
      cb();
    });
  }else{if(loc)Object.assign(state,loc);cb()}
}

function switchTab(t,el){
  if(isSpinning)return;
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.remove("active"));
  document.getElementById("tab-"+t).classList.add("active");el.classList.add("active");
  if(tg?.HapticFeedback)tg.HapticFeedback.selectionChanged();
}

function setBet(a,el){
  if(isSpinning)return;currentBet=a;
  document.querySelectorAll(".bet-chip").forEach(c=>c.classList.remove("active"));
  el.classList.add("active");updateUI();
  if(tg?.HapticFeedback)tg.HapticFeedback.selectionChanged();
}

document.getElementById("spinBtn").addEventListener("click",()=>{
  if(isSpinning||state.score<currentBet)return;
  isSpinning=true;state.score-=currentBet;state.totalSpins=(state.totalSpins||0)+1;
  updateUI();saveProgress();
  const box=document.getElementById("wheelResult");
  box.style.color="#9ca3af";box.textContent="Колесо крутиться...";
  const idx=Math.floor(Math.random()*sectors.length);
  const target=(360-(idx*45+22.5))%360;
  const cur=((currentRotation%360)+360)%360;
  currentRotation+=1800+((target-cur+360)%360);
  document.getElementById("wheel").style.transform=`rotate(${currentRotation}deg)`;
  if(tg?.HapticFeedback)tg.HapticFeedback.impactOccurred("light");
  setTimeout(()=>{
    const won=sectors[idx],prize=Math.round(currentBet*won.m);
    if(prize>0){
      state.score+=prize;box.style.color="#34d399";box.textContent=`Випало ${won.l}! Виграш: +${prize} 💎`;
      if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("success");
    }else{
      box.style.color="#f87171";box.textContent="Випало 0x. Спробуйте ще раз!";
      if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("error");
    }
    isSpinning=false;updateUI();saveProgress();
  },3550);
});

setInterval(()=>{
  if((state.autoLevel||0)>0){
    state.score+=state.autoLevel;
    updateUI();saveProgress();
  }
},3000);

window.addEventListener("load",()=>{
  buildWheel();tg=window.Telegram?.WebApp;
  if(tg){
    tg.ready();tg.expand();
    const u=tg.initDataUnsafe?.user;
    document.getElementById("user").textContent=u?`Привіт, ${u.first_name}!`:"Привіт, гравцю!";
    if(u){document.getElementById("profName").textContent=u.first_name;document.getElementById("profId").textContent=u.id}
  }
  loadProgress(()=>updateUI());
});

document.getElementById("tapBtn").addEventListener("click",()=>{
  state.score+=state.power;state.totalTaps+=1;updateUI();saveProgress();
  if(tg?.HapticFeedback)tg.HapticFeedback.impactOccurred("medium");
});

document.getElementById("buyPowerBtn").addEventListener("click",()=>{
  if(state.score>=state.upgradeCost){
    state.score-=state.upgradeCost;state.power+=1;state.upgradeCost=Math.round(state.upgradeCost*1.8);
    updateUI();saveProgress();
    if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("success");
  }
});

document.getElementById("buyAutoBtn").addEventListener("click",()=>{
  const cost=state.autoCost||50;
  if(state.score>=cost){
    state.score-=cost;state.autoLevel=(state.autoLevel||0)+1;state.autoCost=Math.round(cost*2.2);
    updateUI();saveProgress();
    if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("success");
  }
});

document.getElementById("resetBtn").addEventListener("click",()=>{
  if(isSpinning)return;
  state={score:0,power:1,upgradeCost:10,autoLevel:0,autoCost:50,totalTaps:0,totalSpins:0};
  updateUI();saveProgress();
  if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred("warning");
});
