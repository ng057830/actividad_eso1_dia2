// Utilidades cortas
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const sumDigits = n => String(Math.abs(n)).split('').reduce((a,d)=>a+Number(d),0);
const last = (n,k)=> Number(String(Math.abs(n)).slice(-k) || 0);
const rng = (a,b)=> Math.floor(Math.random()*(b-a+1))+a;
const fmtFactors = map => map.length ? map.map(([p,e])=> e===1? `${p}` : `${p}^${e}`).join(' × ') : '—';

// ===================== 1) Criterios de divisibilidad =====================
const divN = $('#div-n'), divCheck = $('#div-check'), divRandom = $('#div-random'), divOut = $('#div-out'), divRulesBtn = $('#div-rules');

function divisibilityReport(n){
  const s = sumDigits(n), l1 = last(n,1), l2 = last(n,2), l3 = last(n,3);
  const alt = String(Math.abs(n)).split('').reduce((acc,d,i)=> acc + (i%2===0? Number(d): -Number(d)), 0);

  const tests = [
    {k:2, ok: l1%2===0, why: `Último dígito ${l1} ${l1%2===0?'par':'impar'}`},
    {k:3, ok: s%3===0, why: `Suma de cifras = ${s} ${s%3===0?'múltiplo de 3':'no es múltiplo de 3'}`},
    {k:4, ok: l2%4===0, why: `Últimas 2 cifras ${String(l2).padStart(2,'0')} ${l2%4===0?'múltiplo de 4':'no múltiplo de 4'}`},
    {k:5, ok: [0,5].includes(l1), why: `Acaba en ${l1}`},
    {k:6, ok: (l1%2===0) && (s%3===0), why: `Divisible por 2 (${l1%2===0?'sí':'no'}) y por 3 (${s%3===0?'sí':'no'})`},
    {k:8, ok: l3%8===0, why: `Últimas 3 cifras ${String(l3).padStart(3,'0')} ${l3%8===0?'múltiplo de 8':'no múltiplo de 8'}`},
    {k:9, ok: s%9===0, why: `Suma de cifras = ${s} ${s%9===0?'múltiplo de 9':'no es múltiplo de 9'}`},
    {k:10, ok: l1===0, why: `Acaba en 0`},
    {k:11, ok: Math.abs(alt)%11===0, why: `|(suma alterna)| = ${Math.abs(alt)} ${Math.abs(alt)%11===0?'múltiplo de 11':'no múltiplo de 11'}`},
  ];

  if(n===0){
    divOut.innerHTML = `⚠️ Por convenio, 0 es múltiplo de cualquier entero distinto de 0.\n\n` +
      tests.map(t=>`• ${n} ${t.ok?'sí':'no'} pasa la <b>prueba</b> de ${t.k} (${t.why}).`).join('\n');
    return;
  }
  if(n===1){
    divOut.innerHTML = `ℹ️ 1 tiene un único divisor (1) y no es primo.\n\n` +
      tests.map(t=>`• ${n} ${t.ok?'sí':'no'} pasa la prueba de ${t.k} (${t.why}).`).join('\n');
    return;
  }
  divOut.innerHTML = tests.map(t=>{
    return `${t.ok? '✅' : '❌'} <b>Divisible por ${t.k}</b>: ${t.why}.`;
  }).join('\n');
}

divCheck.addEventListener('click', ()=> divisibilityReport(Number(divN.value||0)));
divRandom.addEventListener('click', ()=>{ divN.value = rng(2,9999); divisibilityReport(Number(divN.value)); });
divRulesBtn.addEventListener('click', ()=> {
  // abre/cierra el <details>
  const det = document.querySelector('.rules');
  det.open = !det.open;
});

// ===================== 2) Primos <= 50 (Criba visual) =====================
const sieveGrid = $('#sieve-grid'), sieveInfo = $('#sieve-info');
const sieveReveal = $('#sieve-reveal'), sieveStep = $('#sieve-step'), sieveReset = $('#sieve-reset');

let gridData = []; // {n, mark, cross, prime}
let stepState = {primeIndex:0, order:[2,3,5,7], running:false, timer:null};

function buildGrid(){
  sieveGrid.innerHTML='';
  gridData = [];
  for(let n=1;n<=50;n++){
    const div = document.createElement('div');
    div.className='num';
    div.textContent=n;
    div.setAttribute('data-n', n);
    div.addEventListener('click', ()=>{
      div.classList.toggle('mark');
    });
    sieveGrid.appendChild(div);
    gridData.push({n, el:div, cross:false, prime:false});
  }
  sieveInfo.textContent = 'Haz “Revelar primos” para mostrar todos, o “Criba paso a paso” para ver cómo se tachan múltiplos.';
}
function revealPrimes(){
  const primes = sieve(50);
  for(const cell of gridData){
    cell.el.classList.remove('cross','prime');
    if(primes.has(cell.n)) cell.el.classList.add('prime');
    if(cell.n===1) cell.el.classList.add('cross'); // 1 no es primo
  }
  sieveInfo.textContent = 'Primos resaltados en verde. (1 no es primo).';
}
function resetGrid(){
  if(stepState.timer){ clearInterval(stepState.timer); }
  stepState = {primeIndex:0, order:[2,3,5,7], running:false, timer:null};
  buildGrid();
}
function sieveStepRun(){
  if(stepState.running) return;
  stepState.running = true;
  const primesOrder = stepState.order.slice();
  const primesSet = new Set([2,3,5,7]);
  sieveInfo.textContent = 'Criba iniciada: tachando múltiplos de 2, luego 3, 5 y 7…';
  stepState.timer = setInterval(()=>{
    if(stepState.primeIndex >= primesOrder.length){
      clearInterval(stepState.timer);
      stepState.running=false;
      // Marcar en verde lo que no está tachado y es >1
      for(const c of gridData){
        c.el.classList.remove('prime');
        if(c.n>1 && !c.el.classList.contains('cross')) c.el.classList.add('prime');
      }
      sieveInfo.textContent = 'Criba terminada. Los no tachados (>1) son primos.';
      return;
    }
    const p = primesOrder[stepState.primeIndex++];
    sieveInfo.textContent = `Tachando múltiplos de ${p}…`;
    for(const c of gridData){
      if(c.n!==p && c.n%p===0) c.el.classList.add('cross');
    }
  }, 900);
}
function sieve(limit){
  const arr = Array(limit+1).fill(true);
  arr[0]=false; arr[1]=false;
  for(let p=2;p*p<=limit;p++){
    if(arr[p]){
      for(let k=p*p; k<=limit; k+=p) arr[k]=false;
    }
  }
  const set = new Set();
  for(let i=2;i<=limit;i++) if(arr[i]) set.add(i);
  return set;
}

sieveReveal.addEventListener('click', revealPrimes);
sieveReset.addEventListener('click', resetGrid);
sieveStep.addEventListener('click', sieveStepRun);

// ===================== 3) Factorización, divisores, m.c.d. / m.c.m. =====================
const factN = $('#fact-n'), factDo = $('#fact-do'), factOut = $('#fact-out'), factRandom = $('#fact-random');
const divisorsOut = $('#divisors-out');
const gcdA = $('#gcd-a'), gcdB = $('#gcd-b'), gcdGo = $('#gcd-go'), gcdSwap = $('#gcd-swap'), gcdOut = $('#gcd-out');

function primeFactors(n){
  n = Math.floor(Math.abs(n));
  const res = [];
  if(n<2) return res;
  let d=2;
  while(d*d<=n){
    if(n%d===0){
      let e=0;
      while(n%d===0){ n/=d; e++; }
      res.push([d,e]);
    }
    d===2? d=3 : d+=2; // intentar solo impares tras 2
  }
  if(n>1) res.push([n,1]);
  return res;
}
function allDivisors(factors){
  // factors: [[p,e],...]
  let divs=[1];
  for(const [p,e] of factors){
    const next=[];
    for(const d of divs){
      for(let k=0;k<=e;k++) next.push(d * p**k);
    }
    divs = next;
  }
  return divs.sort((a,b)=>a-b);
}
function gcdLcmFromFactors(a,b){
  const fa = primeFactors(a), fb = primeFactors(b);
  const mapA = new Map(fa), mapB = new Map(fb);
  const primes = new Set([...mapA.keys(), ...mapB.keys()]);
  let g=1, l=1;
  const fG=[], fL=[];
  for(const p of Array.from(primes).sort((x,y)=>x-y)){
    const ea = mapA.get(p)||0, eb = mapB.get(p)||0;
    const eg = Math.min(ea,eb), el = Math.max(ea,eb);
    if(eg>0){ g *= p**eg; fG.push([p,eg]); }
    if(el>0){ l *= p**el; fL.push([p,el]); }
  }
  return {g,l, fG, fL, fa, fb};
}
function renderFactorization(n){
  const f = primeFactors(n);
  const txt = `${n} = ${fmtFactors(f)}`;
  const chips = f.length ? f.map(([p,e])=> `<li class="tag mono">${p}<sup>${e}</sup></li>`).join('') : `<li class="tag mono">—</li>`;
  factOut.innerHTML = `${txt}\n\nFactores:`;
  factOut.insertAdjacentHTML('beforeend', `\n<ul class="inline">${chips}</ul>`);
  const divs = allDivisors(f);
  divisorsOut.innerHTML = `Divisores (${divs.length}):\n${divs.join(', ')}`;
}
factDo.addEventListener('click', ()=> renderFactorization(Number(factN.value||0)));
factRandom.addEventListener('click', ()=>{ factN.value = rng(20, 999); renderFactorization(Number(factN.value)); });

gcdGo.addEventListener('click', ()=>{
  const a = Number(gcdA.value||0), b = Number(gcdB.value||0);
  if(a<1 || b<1){ gcdOut.textContent='Introduce a y b ≥ 1.'; return; }
  const {g,l,fG,fL,fa,fb} = gcdLcmFromFactors(a,b);
  gcdOut.innerHTML =
    `<div class="kv"><div>a</div><div>${a} = ${fmtFactors(fa)}</div>`+
    `<div>b</div><div>${b} = ${fmtFactors(fb)}</div>`+
    `<div>m.c.d.(a,b)</div><div>${g} = ${fmtFactors(fG)}</div>`+
    `<div>m.c.m.(a,b)</div><div>${l} = ${fmtFactors(fL)}</div></div>`;
});
gcdSwap.addEventListener('click', ()=>{
  const t = gcdA.value; gcdA.value = gcdB.value; gcdB.value = t;
});


// ===================== 4) Retos rápidos (2 minutos) =====================
const challengeNew = $('#challenge-new'), challengeTimer = $('#challenge-timer');
const challengeQ = $('#challenge-q'), challengeAns = $('#challenge-ans');
const challengeOK = $('#challenge-ok'), challengeHint = $('#challenge-hint');
const challengeRes = $('#challenge-res');

let currentChallenge = null, timer = null, tLeft = 0;

function newChallenge(){
  // Tipos: 'divisores', 'primerMC', 'factoriza', 'primo?'
  const types = ['divisores','primerMC','factoriza','primo?'];
  const type = types[rng(0,types.length-1)];

  if(type==='divisores'){
    const n = rng(24, 120);
    const divs = allDivisors(primeFactors(n));
    currentChallenge = {
      type, n, question: `Lista TODOS los divisores de ${n} separados por comas.`,
      check: (txt)=>{
        const proposed = txt.split(',').map(s=>s.trim()).filter(Boolean).map(Number).sort((a,b)=>a-b);
        return JSON.stringify(proposed) === JSON.stringify(divs);
      },
      hint: `Tiene ${divs.length} divisores. Prueba factorizar ${n} primero.`
    };
  }
  if(type==='primerMC'){
    const a = rng(4,14), b = rng(5,15);
    const {l} = gcdLcmFromFactors(a,b);
    currentChallenge = {
      type, a,b, question: `¿Cuál es el PRIMER múltiplo común (m.c.m.) de ${a} y ${b}?`,
      check: (txt)=> Number(txt.trim()) === l,
      hint: `Descompón en primos: toma los exponentes MÁXIMOS de ambos.`
    };
  }
  if(type==='factoriza'){
    const n = rng(50, 300);
    const f = fmtFactors(primeFactors(n));
    currentChallenge = {
      type, n, question: `Escribe la factorización prima de ${n} (formato: 2^a × 3^b × ...).`,
      check: (txt)=> txt.replace(/\s/g,'') === f.replace(/\s/g,''),
      hint: `Divide por 2, luego por 3, luego 5, etc. hasta llegar a 1.`
    };
  }
  if(type==='primo?'){
    const n = rng(2, 97);
    const pf = primeFactors(n);
    const isPrime = pf.length===1 && pf[0][1]===1;
    currentChallenge = {
      type, n, question: `¿${n} es primo o compuesto? (responde: "primo" o "compuesto")`,
      check: (txt)=> {
        const s = txt.trim().toLowerCase();
        return (isPrime && s==='primo') || (!isPrime && s==='compuesto');
      },
      hint: `Prueba divisores hasta √${n}.`
    };
  }

  challengeQ.textContent = currentChallenge.question;
  challengeRes.textContent = '';
  challengeAns.value = '';
  startTimer(120);
}
function startTimer(s){
  if(timer) clearInterval(timer);
  tLeft = s;
  challengeTimer.textContent = `${tLeft}s`;
  timer = setInterval(()=>{
    tLeft--;
    challengeTimer.textContent = `${tLeft}s`;
    if(tLeft<=0){ clearInterval(timer); challengeRes.innerHTML = '⏰ Tiempo: intenta otro reto o pide pista.'; }
  }, 1000);
}

challengeNew.addEventListener('click', newChallenge);
challengeOK.addEventListener('click', ()=>{
  if(!currentChallenge) return;
  if(currentChallenge.check(challengeAns.value)){
    challengeRes.innerHTML = '✅ ¡Correcto! Puedes lanzar otro reto.';
    if(timer) clearInterval(timer);
  }else{
    challengeRes.innerHTML = '❌ Aún no. Revisa tu procedimiento o pide una pista.';
  }
});
challengeHint.addEventListener('click', ()=>{
  if(!currentChallenge) return;
  challengeRes.innerHTML = `💡 Pista: ${currentChallenge.hint}`;
});

// Inicializaciones
buildGrid();
divisibilityReport(Number(divN.value||0));
renderFactorization(Number(factN.value||0));
