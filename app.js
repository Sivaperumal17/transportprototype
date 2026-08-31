/* TN-SMART Transit — prototype behaviour. All data illustrative. */

/* ------------------------- routing ------------------------- */
const PAGES = ["home","live","plan","pass","report","cc","allocate","depot","pdm","headway","impact"];
function route(){
  let id = (location.hash || "#/home").replace("#/","");
  if(!PAGES.includes(id)) id = "home";
  PAGES.forEach(p => document.getElementById(p).classList.toggle("hide", p !== id));
  document.querySelectorAll(".navg a").forEach(a =>
    a.classList.toggle("on", a.getAttribute("href") === "#/" + id));
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);

/* ------------------------- QR placeholder ------------------------- */
(function qr(){
  const el = document.getElementById("qr"); if(!el) return;
  const N = 21, cell = 100/N;
  let s = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`;
  // deterministic pseudo-random pattern
  let seed = 20260831;
  const rnd = () => (seed = (seed*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
  const finder = (r,c) => (r<7&&c<7)||(r<7&&c>=N-7)||(r>=N-7&&c<7);
  for(let r=0;r<N;r++) for(let c=0;c<N;c++){
    if(finder(r,c)) continue;
    if(rnd() > 0.52) s += `<rect x="${(c*cell).toFixed(2)}" y="${(r*cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="#123437"/>`;
  }
  [[0,0],[0,N-7],[N-7,0]].forEach(([r,c])=>{
    const x=(c*cell).toFixed(2), y=(r*cell).toFixed(2), w=(7*cell).toFixed(2);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="#123437"/>`;
    s += `<rect x="${(c*cell+cell).toFixed(2)}" y="${(r*cell+cell).toFixed(2)}" width="${(5*cell).toFixed(2)}" height="${(5*cell).toFixed(2)}" fill="#fff"/>`;
    s += `<rect x="${(c*cell+2*cell).toFixed(2)}" y="${(r*cell+2*cell).toFixed(2)}" width="${(3*cell).toFixed(2)}" height="${(3*cell).toFixed(2)}" fill="#123437"/>`;
  });
  el.innerHTML = s + "</svg>";
})();

/* ------------------------- report form ------------------------- */
document.querySelectorAll("[data-p]").forEach(p => p.addEventListener("click", () => {
  p.parentElement.querySelectorAll("[data-p]").forEach(x => x.classList.remove("on"));
  p.classList.add("on");
}));
const rb = document.getElementById("rptBtn");
if(rb) rb.addEventListener("click", () => {
  document.getElementById("rptBody").classList.add("hide");
  document.getElementById("rptDone").classList.remove("hide");
});
const ra = document.getElementById("rptAgain");
if(ra) ra.addEventListener("click", () => {
  document.getElementById("rptDone").classList.add("hide");
  document.getElementById("rptBody").classList.remove("hide");
});

/* ------------------------- corporation cards ------------------------- */
const STUS = [
  ["MTC Chennai",       3861, 92.1, 78.1, 251, "watch"],
  ["SETC",              1214, 94.6, 65.3, 356, "ok"],
  ["TNSTC Villupuram",  3402, 93.8, 68.3, 369, "ok"],
  ["TNSTC Salem",       2708, 92.4, 69.2, 331, "ok"],
  ["TNSTC Coimbatore",  2966, 95.9, 84.1, 301, "ok"],
  ["TNSTC Kumbakonam",  2551, 88.9, 59.4, 363, "bad"],
  ["TNSTC Madurai",     2903, 95.8, 61.9, 338, "watch"],
  ["TNSTC Tirunelveli", 1922, 91.5, 66.1, 316, "ok"],
];
const COL = {ok:"#437A22", watch:"#FFC553", bad:"#A84B2F"};
(function stus(){
  const g = document.getElementById("stuGrid"); if(!g) return;
  g.innerHTML = STUS.map(([n,f,u,o,k,st], i) => {
    let seed = 7 + i*13;
    const rnd = () => (seed = (seed*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
    const bars = Array.from({length:14}, (_,j) => {
      const h = 42 + rnd()*52;
      return `<i style="height:${h.toFixed(0)}%" class="${j===13?"hi":""}"></i>`;
    }).join("");
    return `<div class="stu">
      <div class="n">${n}<span class="dot" style="background:${COL[st]}"></span></div>
      <div class="g">
        <div>Buses<b class="num">${f.toLocaleString("en-IN")}</b></div>
        <div>Fleet util.<b class="num">${u}%</b></div>
        <div>Occupancy<b class="num">${o}%</b></div>
        <div>Km/bus/day<b class="num">${k}</b></div>
      </div>
      <div class="spark">${bars}</div>
    </div>`;
  }).join("");
})();

/* ------------------------- allocation table ------------------------- */
const ALLOC = [
  ["29C","MTC Chennai","12 / 96","1,184","41%","over","Withdraw 2 trips 11:00–15:00 and redeploy to the 08:00–10:00 peak on 21G",
   "−184 dead km/day<br>−4 bunched trips"],
  ["570","MTC Chennai","18 / 108","4,922","118%","under","Add 3 trips 08:00–10:00 using buses released at Ukkadam re-blocking",
   "+Rs 1.4 lakh/month<br>−7 min average wait"],
  ["Velachery–Tambaram","MTC Chennai","14 / 84","4,110","121%","under","Add 4 peak trips; extend 2 trips to Perungalathur",
   "+Rs 1.9 lakh/month<br>−9 min average wait"],
  ["47D","MTC Chennai","9 / 72","806","38%","over","Retime 6 trips to even out headway; no trip withdrawal",
   "−0 km<br>headway σ 248s → 121s"],
  ["Coimbatore–Pollachi","TNSTC Coimbatore","11 / 46","3,318","96%","bal","No change. Monitor Friday evening peak",
   "—"],
  ["Ukkadam–Kuniyamuthur","TNSTC Coimbatore","8 / 64","742","36%","over","Withdraw 3 midday trips; shift 2 buses to Sulur corridor",
   "−97 dead km/day<br>+Rs 0.6 lakh/month"],
  ["Madurai–Usilampatti","TNSTC Madurai","10 / 40","2,880","92%","bal","No change",
   "—"],
  ["Madurai city 77A","TNSTC Madurai","7 / 56","588","33%","over","Withdraw 4 trips 12:00–16:00; retain all early-morning trips",
   "−121 dead km/day"],
  ["Arani–Poosimalaikuppam","TNSTC Villupuram","1 / 2","96","64%","soc","Add 1 evening trip at 19:30. Route is protected — withdrawal not permitted",
   "143 citizen reports<br>+1 habitation served"],
  ["Tirunelveli–Nanguneri","TNSTC Tirunelveli","6 / 24","1,704","88%","bal","No change",
   "—"],
];
const VERD = {over:["t-over","Over-supplied"], under:["t-under","Under-supplied"],
              bal:["t-bal","Balanced"], soc:["t-soc","Social route"]};
(function alloc(){
  const tb = document.querySelector("#allocTable tbody"); if(!tb) return;
  tb.innerHTML = ALLOC.map(([r,c,bt,bd,oc,v,act,eff], i) => {
    const [cls,lab] = VERD[v];
    const decidable = v !== "bal";
    return `<tr data-i="${i}">
      <td><b>${r}</b></td><td>${c}</td><td class="r num">${bt}</td>
      <td class="r num">${bd}</td><td class="r num">${oc}</td>
      <td><span class="tag ${cls}">${lab}</span></td>
      <td class="act">${act}</td><td class="gain">${eff}</td>
      <td>${decidable
        ? `<div class="btns"><button class="btn sm" data-ok>Approve</button>
             <button class="btn sm dn" data-no>Reject</button></div>`
        : `<span class="expl">No action required</span>`}</td>
    </tr>`;
  }).join("");

  let pending = ALLOC.filter(a => a[5] !== "bal").length;
  const stat = document.getElementById("planStat");
  const upd = () => stat.textContent = pending === 0
    ? "All decisions recorded" : `${pending} of ${ALLOC.length} pending`;
  upd();
  tb.addEventListener("click", e => {
    const ok = e.target.closest("[data-ok]"), no = e.target.closest("[data-no]");
    if(!ok && !no) return;
    const tr = e.target.closest("tr");
    const cell = tr.lastElementChild;
    if(ok){
      cell.innerHTML = `<span class="tag t-bal">Approved 09:41</span>
        <div class="expl">by K. Raghavan, Divisional Manager</div>`;
    } else {
      cell.innerHTML = `<span class="tag t-under">Rejected 09:41</span>
        <div class="expl">Reason: crew unavailable this week</div>`;
      tr.classList.add("gone");
    }
    pending--; upd();
  });
})();

/* ------------------------- depot gantt ------------------------- */
(function gantt(){
  const el = document.getElementById("gantt"); if(!el) return;
  const H0 = 4, H1 = 23, span = H1 - H0;
  const pct = h => ((h - H0) / span) * 100;
  const BLOCKS = [
    ["TN 38 N 1204", [[4.3,4.6,"dk"],[4.6,8.1,"rv","Ukkadam–Pollachi ×2"],[8.1,8.5,"br"],[8.5,12.4,"rv","Pollachi–Ukkadam ×2"],[12.4,13.1,"br"],[13.1,17.2,"rv","Ukkadam–Sulur ×3"],[17.2,17.5,"dk"]]],
    ["TN 38 N 1187", [[4.5,4.7,"dk"],[4.7,9.2,"rv","City 12 ×4"],[9.2,9.9,"br"],[9.9,14.6,"rv","City 12 ×4"],[14.6,15.1,"br"],[15.1,20.3,"rv","City 12 ×5"],[20.3,20.6,"dk"]]],
    ["TN 38 N 1341", [[5.1,5.3,"dk"],[5.3,10.4,"rv","Ukkadam–Mettupalayam ×2"],[10.4,11.2,"br"],[11.2,16.1,"rv","Ukkadam–Mettupalayam ×2"],[16.1,16.6,"br"],[16.6,21.4,"rv","Ukkadam–Annur ×2"],[21.4,21.7,"dk"]]],
    ["TN 38 N 1409", [[5.6,5.8,"dk"],[5.8,9.7,"rv","City 70 ×5"],[9.7,10.3,"br"],[10.3,15.2,"rv","City 70 ×6"],[15.2,15.7,"br"],[15.7,21.9,"rv","City 70 ×7"],[21.9,22.2,"dk"]]],
    ["TN 38 N 1512", [[6.2,6.4,"dk"],[6.4,11.1,"rv","Ukkadam–Palladam ×3"],[11.1,12.0,"br"],[12.0,17.4,"rv","Ukkadam–Palladam ×3"],[17.4,17.8,"br"],[17.8,22.4,"rv","Ukkadam–Tiruppur ×2"],[22.4,22.7,"dk"]]],
    ["TN 38 N 1633", [[6.8,7.0,"dk"],[7.0,10.8,"rv","City 44 ×5"],[10.8,13.4,"br"],[13.4,18.2,"rv","City 44 ×6"],[18.2,18.6,"br"],[18.6,22.6,"rv","City 44 ×5"],[22.6,22.9,"dk"]]],
    ["TN 38 N 1704", [[7.4,7.6,"dk"],[7.6,12.2,"rv","Ukkadam–Karamadai ×2"],[12.2,13.0,"br"],[13.0,18.1,"rv","Ukkadam–Karamadai ×2"],[18.1,18.5,"br"],[18.5,22.1,"rv","City 18 ×4"],[22.1,22.4,"dk"]]],
    ["TN 38 N 1810", [[8.1,8.3,"dk"],[8.3,12.6,"rv","City 33 ×6"],[12.6,14.1,"br"],[14.1,19.4,"rv","City 33 ×7"],[19.4,19.8,"br"],[19.8,22.8,"rv","City 33 ×4"],[22.8,23.0,"dk"]]],
  ];
  const hours = [4,7,10,13,16,19,22];
  el.innerHTML =
    `<div class="hdr"><span style="flex:0 0 83px"></span><span class="axis">` +
      hours.map(h => `<b style="left:${pct(h).toFixed(2)}%">${String(h).padStart(2,"0")}:00</b>`).join("") +
      `</span></div>` +
    BLOCKS.map(([id, bs]) => `<div class="lane"><span class="id">${id}</span><div class="track">` +
      bs.map(([s,e,t,lab]) => {
        const w = pct(e) - pct(s);
        const txt = (t === "rv" && lab && w > 11) ? lab : "";
        return `<div class="blk ${t === "dk" ? "dk" : t === "br" ? "br" : ""}"
          style="left:${pct(s).toFixed(2)}%;width:${w.toFixed(2)}%"
          title="${lab || (t==="dk"?"Dead running":"Layover")}">${txt}</div>`;
      }).join("") + `</div></div>`).join("");
})();

/* ------------------------- predictive maintenance ------------------------- */
const PDM = [
  ["TN 59 N 2841","Madurai — Anna Bus Stand","11 yr","148,220",0.91,"Air compressor","4","Delivery pressure falling 0.4 bar/week; duty cycle up 22%","Tue 01 Sep, 06:00"],
  ["TN 45 N 1176","Salem — Central","9 yr","96,410",0.86,"Brake actuator","6","Actuator response time up 180 ms over 21 days","Tue 01 Sep, 09:30"],
  ["TN 38 N 1341","Coimbatore — Ukkadam","12 yr","171,905",0.83,"Wheel bearing","7","Vibration amplitude at hub up 31%; temperature +9°C","Wed 02 Sep, 06:00"],
  ["TN 01 N 4471","Chennai — Ambattur","8 yr","112,660",0.78,"Alternator","9","Charging voltage variance rising; 3 restart events logged","Wed 02 Sep, 14:00"],
  ["TN 59 N 3092","Madurai — Periyar","10 yr","134,780",0.74,"Radiator / cooling","11","Coolant temperature trend +7°C over 14 days at same load","Thu 03 Sep, 06:00"],
  ["TN 72 N 0884","Tirunelveli — Palayamkottai","13 yr","188,340",0.71,"Clutch assembly","12","Engagement travel up 14 mm; slip detected on 4 gradients","Thu 03 Sep, 10:00"],
  ["TN 38 N 1512","Coimbatore — Ukkadam","7 yr","78,120",0.68,"Air compressor","14","Duty cycle up 15%; within tolerance but trending","Fri 04 Sep, 06:00"],
  ["TN 45 N 2205","Salem — Suramangalam","11 yr","159,470",0.64,"Suspension airbag","16","Ride-height correction frequency doubled since 12 Aug","Fri 04 Sep, 13:00"],
];
(function pdm(){
  const tb = document.getElementById("pdmBody"); if(!tb) return;
  tb.innerHTML = PDM.map(([bus,dep,age,km,r,comp,days,ev,slot]) => {
    const col = r >= 0.85 ? "#A84B2F" : r >= 0.72 ? "#FFC553" : "#20808D";
    return `<tr>
      <td><b>${bus}</b></td><td>${dep}</td><td class="r num">${age}</td>
      <td class="r num">${km}</td>
      <td><div class="risk"><span class="rbar"><i style="width:${(r*100).toFixed(0)}%;background:${col}"></i></span>
        <span class="num" style="font-weight:700">${r.toFixed(2)}</span></div></td>
      <td>${comp}</td><td class="r num">${days}</td>
      <td class="expl">${ev}</td><td class="num">${slot}</td>
    </tr>`;
  }).join("");
})();

/* ------------------------- headway control ------------------------- */
(function headway(){
  const corr = document.getElementById("corr"); if(!corr) return;
  const STOPS = [["Broadway",4],["Central",20],["Purasawalkam",38],["Otteri",57],
                 ["Vyasarpadi",76],["Perambur",95]];
  const BEFORE = [
    ["4471", 36.5, true],  ["4498", 34.0, true],
    ["4382", 60.0, false], ["4517", 58.0, true],
    ["4260", 78.0, false], ["4633", 12.0, false],
  ];
  const AFTER = [
    ["4471", 38.0, false], ["4498", 27.5, false],
    ["4382", 60.5, false], ["4517", 49.5, false],
    ["4260", 71.5, false], ["4633", 16.0, false],
  ];
  const ROWS_B = [
    ["4633","approaching Central","6.0 min","No action","Running to plan"],
    ["4498","approaching Purasawalkam","2.0 min","Hold 90 s at Purasawalkam","Issued 09:41"],
    ["4471","past Purasawalkam","—","Proceed, do not hold","Issued 09:41"],
    ["4517","approaching Otteri","14.0 min","Skip-stop not permitted; maintain speed","Advisory"],
    ["4382","at Vyasarpadi","3.0 min","Hold 60 s at Vyasarpadi","Issued 09:41"],
    ["4260","approaching Perambur","9.0 min","No action","Running to plan"],
  ];
  const ROWS_A = [
    ["4633","past Central","6.5 min","Complete","Headway restored"],
    ["4498","past Purasawalkam","5.5 min","Held 90 s","Complete"],
    ["4471","approaching Otteri","6.0 min","No action","Running to plan"],
    ["4517","past Otteri","6.5 min","No action","Running to plan"],
    ["4382","approaching Perambur","6.0 min","Held 60 s","Complete"],
    ["4260","at Perambur","5.5 min","No action","Running to plan"],
  ];
  const GAPS_B = [2.0, 2.0, 14.0, 3.0, 9.0];
  const GAPS_A = [6.5, 5.5, 6.0, 6.5, 6.0];

  corr.innerHTML = `<div class="line"></div>` +
    STOPS.map(([n,x]) => `<div class="stp" style="left:${x}%">${n}</div>`).join("") +
    BEFORE.map(([id]) => `<div class="bs" id="bs${id}">${id}</div>`).join("");

  function paint(buses, gaps, rows, msgHTML, subHTML){
    buses.forEach(([id,x,bun]) => {
      const el = document.getElementById("bs"+id);
      el.style.left = `calc(${x}% - 15px)`;
      el.classList.toggle("bun", bun);
    });
    document.getElementById("gaps").innerHTML =
      `<span class="gap" style="background:#123437;color:#fff">Target headway 6.0 min</span>` +
      gaps.map(g => {
        const c = (g < 4.5 || g > 8) ? "bad" : "good";
        return `<span class="gap ${c}">${g.toFixed(1)} min</span>`;
      }).join("");
    document.querySelector("#hwTable tbody").innerHTML = rows.map(r =>
      `<tr><td><b>TN 01 N ${r[0]}</b></td><td>${r[1]}</td><td class="r num">${r[2]}</td>
       <td class="act">${r[3]}</td><td><span class="expl">${r[4]}</span></td></tr>`).join("");
    const m = document.getElementById("hwMsg");
    m.className = msgHTML.ok ? "ok" : "warn";
    m.innerHTML = msgHTML.html;
    document.getElementById("hwSub").innerHTML = subHTML;
  }

  const MSG_B = {ok:false, html:`<b>Bunching detected.</b> Buses 4471 and 4498 are 2 minutes apart
    approaching Purasawalkam, with a 14-minute gap behind them. Passengers at Otteri and Perambur
    will wait more than twice the advertised headway.`};
  const MSG_A = {ok:true, html:`<b>Headway restored.</b> After 30 minutes of two-way holding control,
    gaps range from 5.5 to 6.5 minutes against a 6.0 minute target. Total holding applied: 150 seconds
    across two buses. No additional bus was deployed and no trip was cancelled.`};

  paint(BEFORE, GAPS_B, ROWS_B, MSG_B,
    "Live at 09:41 &middot; 6 buses in service &middot; bunching detected at two points");

  let on = false;
  const btn = document.getElementById("hwBtn");
  if(/[?&]sim=1/.test(location.search)){
    on = true;
    paint(AFTER, GAPS_A, ROWS_A, MSG_A,
      "Simulated 10:11 &middot; 6 buses in service &middot; headway within tolerance at every point");
    btn.textContent = "Reset to 09:41";
  }
  btn.addEventListener("click", () => {
    on = !on;
    if(on){
      paint(AFTER, GAPS_A, ROWS_A, MSG_A,
        "Simulated 10:11 &middot; 6 buses in service &middot; headway within tolerance at every point");
      btn.textContent = "Reset to 09:41";
    } else {
      paint(BEFORE, GAPS_B, ROWS_B, MSG_B,
        "Live at 09:41 &middot; 6 buses in service &middot; bunching detected at two points");
      btn.textContent = "Simulate 30 minutes of control";
    }
  });
})();

/* ------------------------- impact levers ------------------------- */
const LEVERS = [
  ["Dead kilometres", "3.9% today", "target 3.3%", 62],
  ["Fuel per revenue kilometre", "−2.1% achieved", "target −3% to −6%", 48],
  ["Breakdowns per 10,000 km", "−11% achieved", "target −8% to −20%", 71],
  ["Trips cancelled for crew shortage", "162/day", "target under 90/day", 44],
  ["Excess wait on high-frequency corridors", "−24% achieved", "target −20% to −40%", 66],
  ["Fare-paying ridership", "+1.8% achieved", "target +2% to +5%", 55],
  ["Buses released for redeployment", "312 of 646–1,076", "Phase 2 in 4 cities", 39],
];
(function levers(){
  const el = document.getElementById("levers"); if(!el) return;
  el.innerHTML = LEVERS.map(([n,a,t,p]) => `<div class="prog">
    <div class="t"><b>${n}</b><span>${a} &middot; ${t}</span></div>
    <div class="bar"><i style="width:${p}%"></i></div></div>`).join("");
})();

route();

/* ---- screenshot capture mode: ?shot=1 / ?shot=2 ---- */
(function(){
  const m = /[?&]shot=(\d)/.exec(location.search);
  if(!m) return;
  document.body.classList.add("shot", "p" + m[1]);
  const id = (location.hash || "#/home").replace("#/","");
  if(["home","live","plan","pass","report"].includes(id)) document.body.classList.add("ph");
})();
