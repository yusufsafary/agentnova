(function(){
"use strict";
var SPAN=4*3600*1000,EPOCH=Date.UTC(2026,10,13);
var CLASSES=[
 {name:"Faint",color:"#6ea8ff",bonus:"2,500",supply:"1,666",bag:48},
 {name:"Radiant",color:"#c8ff1e",bonus:"10,000",supply:"999",bag:28},
 {name:"Supernova",color:"#ff4fd8",bonus:"25,000",supply:"555",bag:16},
 {name:"Singularity",color:"#ffc21e",bonus:"100,000",supply:"113",bag:4}
];
function cycleAt(offset){
 var start=Math.floor(Date.now()/SPAN)*SPAN+(offset||0)*SPAN;
 var no=Math.floor((start-EPOCH)/SPAN)+1;
 return {no:no,start:start,seal:start+SPAN,remain:start+SPAN-Date.now(),
  frac:Math.min(1,Math.max(0,(Date.now()-start)/SPAN))};
}
function pad(n){return String(n).padStart(2,"0")}
function fmtClock(ms){var s=Math.max(0,Math.floor(ms/1000));
 return pad(Math.floor(s/3600))+":"+pad(Math.floor(s%3600/60))+":"+pad(s%60)}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;
 var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296}}
function hexFrom(R,n){var s="";for(var i=0;i<n;i++)s+="0123456789abcdef"[Math.floor(R()*16)];return s}
function verdictFor(count){return count<50?0:count<101?1:count<181?2:3}
function cycleStats(no){
 var R=rng(no*2654435761>>>0);
 var count=34+Math.floor(R()*214);
 return {no:no,count:count,verdict:verdictFor(count),
  glow:(count*(2.1+R()*3.4)).toFixed(1),
  seal:new Date(EPOCH+(no)*SPAN)};
}
function makeStars(no){
 var R=rng(9000+no*97),bag=[],serial=[0,0,0,0],stars=[];
 CLASSES.forEach(function(c,ci){for(var i=0;i<c.bag;i++)bag.push(ci)});
 for(var i=bag.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),tmp=bag[i];bag[i]=bag[j];bag[j]=tmp}
 bag.forEach(function(ci,i){
  var a=R()*Math.PI*2,d=.14+Math.pow(R(),.72)*.82;
  serial[ci]++;
  stars.push({i:i,cls:ci,serial:((serial[ci]*37+((no*13)%29))%[1666,999,555,113][ci])+1,
   x:.5+Math.cos(a)*d*.46,y:.46+Math.sin(a)*d*.40,
   r:ci===3?3.1:ci===2?2.4:ci===1?1.9:1.5,
   phase:R()*6.28,holder:"0x"+hexFrom(R,40),orbit:1+Math.floor(R()*3),
   mag:(3.2+R()*4.6).toFixed(2)});
 });
 return stars;
}
function star(ctx,x,y,r,color,glow,alpha){
 ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
 ctx.globalCompositeOperation="lighter";
 var g=ctx.createRadialGradient(x,y,0,x,y,r*7);
 g.addColorStop(0,color);g.addColorStop(.25,color+"55");g.addColorStop(1,"transparent");
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*7,0,7);ctx.fill();
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 if(glow){ctx.strokeStyle=color;ctx.globalAlpha*=.75;ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x-r*6,y);ctx.lineTo(x+r*6,y);
  ctx.moveTo(x,y-r*6);ctx.lineTo(x,y+r*6);ctx.stroke();}
 ctx.restore();
}

/* ---------- live clock, board, verdict ---------- */
function tick(){
 var c=cycleAt(0),now=new Date();
 var stats=cycleStats(c.no);
 var liveCount=Math.round(stats.count*(.25+.75*c.frac));
 document.querySelectorAll("[data-cycle]").forEach(function(e){e.textContent=c.no});
 document.querySelectorAll("[data-countdown]").forEach(function(e){e.textContent=fmtClock(c.remain)});
 document.querySelectorAll("[data-clock]").forEach(function(e){
  e.textContent=pad(now.getUTCHours())+":"+pad(now.getUTCMinutes())+":"+pad(now.getUTCSeconds())});
 document.querySelectorAll("[data-progress]").forEach(function(e){e.style.width=(c.frac*100).toFixed(2)+"%"});
 document.querySelectorAll("[data-participants]").forEach(function(e){e.textContent=liveCount});
 document.querySelectorAll("[data-verdict-now]").forEach(function(e){
  e.textContent=CLASSES[verdictFor(liveCount)].name.toUpperCase()});
 document.querySelectorAll("[data-seal-time]").forEach(function(e){
  var d=new Date(c.seal);e.textContent=pad(d.getUTCHours())+":00 UTC"});
 document.querySelectorAll(".verdictbar span[data-v]").forEach(function(e){
  e.classList.toggle("on",+e.dataset.v===verdictFor(liveCount))});
 var strip=document.querySelector("[data-sealed-strip]");
 if(strip&&strip.dataset.done!=String(c.no)){
  strip.dataset.done=String(c.no);strip.innerHTML="";
  for(var k=1;k<=4;k++){var s=cycleStats(c.no-k),a=document.createElement("a");
   a.href="/cycles?cycle="+(c.no-k);a.className="sealchip";
   a.innerHTML="<small>CYCLE "+s.no+"</small><b style='color:"+CLASSES[s.verdict].color+"'>"+
    CLASSES[s.verdict].name+"</b><span>"+s.count+" preview stars</span>";
   strip.appendChild(a);}
 }
}
tick();setInterval(tick,1000);

/* ---------- interactive sky ---------- */
var skies=[];
function Sky(cv){
 this.cv=cv;this.offset=0;this.filter=-1;this.selected=null;this.user=null;
 this.visible=true;this.load();
 var self=this;
 cv.addEventListener("pointerdown",function(ev){self.pick(ev)});
 cv.addEventListener("pointermove",function(ev){
  if(ev.pointerType!=="mouse")return;
  cv.style.cursor=self.nearest(ev,30)?"pointer":"crosshair";});
 if("IntersectionObserver" in window){
  new IntersectionObserver(function(en){self.visible=en[0].isIntersecting}).observe(cv);}
 skies.push(this);
}
Sky.prototype.load=function(){
 this.cycle=cycleAt(this.offset);this.stars=makeStars(this.cycle.no);
 this.selected=null;this.syncUI();
};
Sky.prototype.syncUI=function(){
 var root=this.cv.closest("[data-sky-ui]")||document;
 var self=this;
 root.querySelectorAll("[data-sky-cycle-label]").forEach(function(e){
  e.textContent="CYCLE "+self.cycle.no});
 root.querySelectorAll("[data-sky-mode]").forEach(function(e){
  e.textContent=self.offset===0?"LIVE SKY":"ARCHIVE SKY";
  e.classList.toggle("arch",self.offset!==0)});
 root.querySelectorAll("[data-sky-live]").forEach(function(e){
  e.disabled=self.offset===0});
 var card=root.querySelector("[data-star-detail]");
 if(card&&!this.selected)card.classList.remove("show");
};
Sky.prototype.pos=function(s){
 return [s.x*this.cv.clientWidth,s.y*this.cv.clientHeight];
};
Sky.prototype.nearest=function(ev,maxD){
 var r=this.cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
 var best=null,bd=maxD;
 for(var i=0;i<this.stars.length;i++){var s=this.stars[i];
  if(this.filter>=0&&s.cls!==this.filter)continue;
  var p=this.pos(s),d=Math.hypot(p[0]-x,p[1]-y);
  if(d<bd){bd=d;best=s}}
 return best;
};
Sky.prototype.pick=function(ev){
 var s=this.nearest(ev,34);if(!s)return;
 this.selected=s;this.showDetail(s);
};
Sky.prototype.showDetail=function(s){
 var root=this.cv.closest("[data-sky-ui]")||document;
 var card=root.querySelector("[data-star-detail]");if(!card)return;
 var c=CLASSES[s.cls];
 card.style.setProperty("--cls",c.color);
 card.querySelector("[data-d-name]").textContent=c.name+" #"+String(s.serial).padStart(3,"0");
 card.querySelector("[data-d-class]").textContent=c.name.toUpperCase()+" · ORBIT "+s.orbit;
 card.querySelector("[data-d-holder]").textContent=s.holder.slice(0,10)+"…"+s.holder.slice(-6);
 card.querySelector("[data-d-mag]").textContent=s.mag;
 card.querySelector("[data-d-bonus]").textContent=c.bonus+" $NOVA";
 card.querySelector("[data-d-cycle]").textContent="Cycle "+this.cycle.no;
 card.classList.add("show");
};
Sky.prototype.draw=function(t){
 var cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;
 if(!w||!h)return;
 var dpr=Math.min(devicePixelRatio||1,1.75);
 if(cv.width!==Math.round(w*dpr)){cv.width=w*dpr;cv.height=h*dpr}
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,w,h);
 var cx=w/2,cy=h*.46,R=rng(4000+this.cycle.no);
 [[cx-w*.28,cy-h*.18,w*.34,"#ff4fd8"],[cx+w*.3,cy+h*.14,w*.38,"#5a3dff"],
  [cx+w*.05,cy-h*.3,w*.3,"#123a8f"]].forEach(function(n){
  var g=ctx.createRadialGradient(n[0],n[1],0,n[0],n[1],n[2]);
  g.addColorStop(0,n[3]+"30");g.addColorStop(1,"transparent");
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);});
 for(var i=0;i<300;i++){var x=R()*w,y=R()*h,r=R()*1.3+.3;
  ctx.globalAlpha=(.45+.55*Math.abs(Math.sin(t/900+i)))*(.35+R()*.65);
  ctx.fillStyle=R()>.9?"#c8ff1e":(R()>.82?"#ffb3ec":"#e9e4ff");
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 var self=this,bright=this.stars.filter(function(s){return s.cls>=2});
 ctx.strokeStyle="#8f7bff30";ctx.lineWidth=1;
 bright.forEach(function(s,i){var q=bright[(i+4)%bright.length];
  var p=self.pos(s),p2=self.pos(q);
  ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p2[0],p2[1]);ctx.stroke();});
 [.20,.30,.42].forEach(function(f,i){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.32+i*.14);
  ctx.strokeStyle=i===1?"#c8ff1e55":"#8f7bff3d";ctx.setLineDash(i===2?[3,7]:[]);
  ctx.beginPath();ctx.ellipse(0,0,Math.min(w,h)*f*1.55,Math.min(w,h)*f*.82,0,0,7);
  ctx.stroke();ctx.restore();});
 if(this.offset===0)for(var k=0;k<3;k++){
  var ph=((t/5200)+k/3)%1,rr=ph*Math.min(w,h)*.52;
  ctx.strokeStyle="rgba(255,79,216,"+(0.28*(1-ph)).toFixed(3)+")";ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(cx,cy,rr*1.3,rr*.78,-.2,0,7);ctx.stroke();}
 this.stars.forEach(function(s){
  var p=self.pos(s),dim=self.filter>=0&&s.cls!==self.filter;
  var tw=.8+.25*Math.sin(t/700+s.phase);
  star(ctx,p[0],p[1],s.r*tw,CLASSES[s.cls].color,s.cls>=2,dim?.13:1);});
 if(this.selected){
  var p=this.pos(this.selected),pr=16+3*Math.sin(t/300);
  ctx.strokeStyle=CLASSES[this.selected.cls].color;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(p[0],p[1],pr,0,7);ctx.stroke();
  ctx.globalAlpha=.5;ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.moveTo(p[0],0);ctx.lineTo(p[0],h);
  ctx.moveTo(0,p[1]);ctx.lineTo(w,p[1]);ctx.stroke();
  ctx.setLineDash([]);ctx.globalAlpha=1;}
 if(this.user){
  var ux=this.user.x*w,uy=this.user.y*h;
  star(ctx,ux,uy,3.4,this.user.color,true,1);
  ctx.strokeStyle="#fff";ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(ux,uy-15);ctx.lineTo(ux+11,uy);ctx.lineTo(ux,uy+15);
  ctx.lineTo(ux-11,uy);ctx.closePath();ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="700 10px Mono,monospace";ctx.textAlign="center";
  ctx.fillText("YOUR PREVIEW STAR",ux,uy-22);}
 var pulse=1+.10*Math.sin(t/620);
 var beam=ctx.createLinearGradient(cx,cy-Math.min(w,h)*.46,cx,cy+Math.min(w,h)*.46);
 beam.addColorStop(0,"transparent");beam.addColorStop(.5,"#ffc21e77");beam.addColorStop(1,"transparent");
 ctx.fillStyle=beam;ctx.fillRect(cx-2.5,cy-Math.min(w,h)*.46,5,Math.min(w,h)*.92);
 star(ctx,cx,cy,7*pulse,"#ffc21e",true,1);
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(cx,cy,3.4*pulse,0,7);ctx.fill();
 if(this.offset===0){
  var frac=cycleAt(0).frac;
  ctx.strokeStyle="#ffffff22";ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.135,0,7);ctx.stroke();
  ctx.strokeStyle="#c8ff1e";ctx.lineCap="round";
  ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.135,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();}
};
document.querySelectorAll("canvas[data-sky]").forEach(function(cv){new Sky(cv)});
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function loop(t){
 skies.forEach(function(s){if(s.visible&&!document.hidden)s.draw(t||0)});
 if(!reduced)requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* sky controls: filters, archive stepping, random star */
document.querySelectorAll("[data-sky-ui]").forEach(function(root){
 var cv=root.querySelector("canvas[data-sky]");
 var sky=skies.filter(function(s){return s.cv===cv})[0];if(!sky)return;
 root.querySelectorAll("[data-filter]").forEach(function(btn){
  btn.addEventListener("click",function(){
   sky.filter=+btn.dataset.filter;
   root.querySelectorAll("[data-filter]").forEach(function(b){
    b.classList.toggle("on",b===btn)});});});
 root.querySelectorAll("[data-sky-prev]").forEach(function(b){
  b.addEventListener("click",function(){sky.offset--;sky.load()})});
 root.querySelectorAll("[data-sky-next]").forEach(function(b){
  b.addEventListener("click",function(){
   if(sky.offset<0){sky.offset++;sky.load()}})});
 root.querySelectorAll("[data-sky-live]").forEach(function(b){
  b.addEventListener("click",function(){sky.offset=0;sky.load()})});
 root.querySelectorAll("[data-sky-random]").forEach(function(b){
  b.addEventListener("click",function(){
   var pool=sky.stars.filter(function(s){return sky.filter<0||s.cls===sky.filter});
   sky.selected=pool[Math.floor(Math.random()*pool.length)];
   sky.showDetail(sky.selected);});});
 var close=root.querySelector("[data-star-close]");
 if(close)close.addEventListener("click",function(){
  sky.selected=null;sky.syncUI();});
});

/* ---------- checker ---------- */
function hashAddr(addr){
 var h=2166136261;
 for(var i=0;i<addr.length;i++){h^=addr.charCodeAt(i);h=Math.imul(h,16777619)}
 return h>>>0;
}
document.querySelectorAll("[data-checker]").forEach(function(form){
 var input=form.querySelector("input"),out=form.querySelector("[data-check-out]");
 form.addEventListener("submit",function(ev){
  ev.preventDefault();
  var addr=input.value.trim().toLowerCase();
  if(!/^0x[0-9a-f]{40}$/.test(addr)){
   out.innerHTML="<p class='chkerr'>Enter a valid wallet address, 0x plus 40 hex characters.</p>";
   out.classList.add("show");return;}
  var h=hashAddr(addr),R=rng(h),roll=R()*100;
  var ci=roll<50?0:roll<80?1:roll<96.6?2:3,c=CLASSES[ci];
  var x=.14+R()*.72,y=.16+R()*.62,score=40+Math.floor(R()*60);
  out.style.setProperty("--cls",c.color);
  out.innerHTML=
   "<div class='chkhead'><span>PREVIEW RESULT</span><b>"+addr.slice(0,8)+"…"+addr.slice(-6)+"</b></div>"+
   "<div class='chkgrid'>"+
   "<div><span>Whitelist</span><b>$NOVA holders</b><p>Whitelist follows $NOVA holdings at Orynth launch. No seat is promised here.</p></div>"+
   "<div><span>Preview star class</span><b style='color:"+c.color+"'>"+c.name+"</b><p>Deterministic preview from wallet hash. Mint assigns a real class.</p></div>"+
   "<div><span>Bonus if minted</span><b>"+c.bonus+" $NOVA</b><p>One claim per supernova after sold out.</p></div>"+
   "<div><span>Sky position</span><b>"+(x*360).toFixed(1)+"° / "+(y*180-90).toFixed(1)+"°</b><p>Priority score preview "+score+" / 100.</p></div>"+
   "</div>";
  out.classList.add("show");
  skies.forEach(function(s){s.user={x:x,y:y,color:c.color};s.offset=0;s.load();
   s.user={x:x,y:y,color:c.color};});
  var skyEl=document.querySelector("[data-sky-ui]");
  if(skyEl&&form.dataset.scroll!=="no")
   skyEl.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});
 });
});

/* ---------- cycles archive ---------- */
var arch=document.querySelector("[data-archive]");
if(arch){
 var cur=cycleAt(0).no,detail=document.querySelector("[data-archive-detail]");
 function showCycle(no){
  var s=cycleStats(no),c=CLASSES[s.verdict];
  var d=s.seal;
  detail.style.setProperty("--cls",c.color);
  detail.innerHTML="<div class='archhead'><div><small>SEALED CYCLE</small>"+
   "<h3>Cycle "+no+"</h3></div><b style='color:"+c.color+"'>"+c.name+"</b></div>"+
   "<canvas class='archsky' width='720' height='300' aria-label='Cycle "+no+" preview sky'></canvas>"+
   "<div class='chkgrid'>"+
   "<div><span>Sealed</span><b>"+pad(d.getUTCDate())+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()]+" "+pad(d.getUTCHours())+":00 UTC</b></div>"+
   "<div><span>Preview stars</span><b>"+s.count+"</b></div>"+
   "<div><span>Verdict</span><b style='color:"+c.color+"'>"+c.name+"</b></div>"+
   "<div><span>Glow index</span><b>"+s.glow+"</b></div></div>"+
   "<div class='archnav'><button type='button' data-arch-go='"+(no-1)+"'>← Cycle "+(no-1)+"</button>"+
   "<a href='/sky?cycle="+no+"'>Open in Observatory</a>"+
   (no<cur-1?"<button type='button' data-arch-go='"+(no+1)+"'>Cycle "+(no+1)+" →</button>":"<span>Latest sealed</span>")+"</div>"+
   "<p class='note'>Preview archive. Onchain archive begins at mint, with real holder stars.</p>";
  var cv=detail.querySelector(".archsky"),ctx=cv.getContext("2d");
  var w=cv.width,h=cv.height;
  var g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.6);
  g.addColorStop(0,"#1d1145");g.addColorStop(1,"#05030f");
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  makeStars(no).forEach(function(st){
   star(ctx,(.05+st.x*.9)*w,(.06+st.y*.88)*h,st.r*1.15,CLASSES[st.cls].color,st.cls>=2,1)});
  star(ctx,w/2,h*.46,7,"#ffc21e",true,1);
  detail.querySelectorAll("[data-arch-go]").forEach(function(b){
   b.addEventListener("click",function(){showCycle(+b.dataset.archGo);
    detail.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});});});
  arch.querySelectorAll(".archcard").forEach(function(card){
   card.classList.toggle("on",+card.dataset.no===no)});
 }
 for(var k=1;k<=24;k++){
  (function(no){var s=cycleStats(no),c=CLASSES[s.verdict];
   var b=document.createElement("button");b.type="button";
   b.className="archcard";b.dataset.no=no;
   b.style.setProperty("--cls",c.color);
   b.innerHTML="<small>CYCLE "+no+"</small><b style='color:"+c.color+"'>"+c.name+"</b>"+
    "<span>"+s.count+" preview stars</span>";
   b.addEventListener("click",function(){showCycle(no)});
   arch.appendChild(b);})(cur-k);
 }
 var q=new URLSearchParams(location.search).get("cycle");
 showCycle(q&&+q>0&&+q<cur?+q:cur-1);
 var jump=document.querySelector("[data-cycle-jump]");
 if(jump)jump.addEventListener("submit",function(ev){
  ev.preventDefault();
  var v=+jump.querySelector("input").value;
  if(v>0&&v<cur)showCycle(v);});
}

/* observatory deep link: /sky?cycle=N opens archive mode */
if(skies.length){
 var qc=new URLSearchParams(location.search).get("cycle");
 if(qc&&+qc>0){
  var off=+qc-cycleAt(0).no;
  if(off<0){skies[0].offset=off;skies[0].load();}
 }
}

/* ---------- registry ---------- */
var reg=document.querySelector("[data-registry]");
if(reg){
 var stars=makeStars(cycleAt(0).no),filter=-1,query="";
 var list=reg.querySelector("[data-reg-list]"),
     count=reg.querySelector("[data-reg-count]"),
     search=reg.querySelector("[data-reg-search]");
 function render(){
  var rows=stars.filter(function(s){
   if(filter>=0&&s.cls!==filter)return false;
   if(!query)return true;
   var hay=(CLASSES[s.cls].name+" #"+s.serial+" "+s.holder).toLowerCase();
   return hay.indexOf(query)>=0;});
  count.textContent=rows.length+" preview stars · Cycle "+cycleAt(0).no;
  list.innerHTML=rows.slice(0,60).map(function(s){
   var c=CLASSES[s.cls];
   return "<a class='regrow' href='/sky' style='--cls:"+c.color+"'>"+
    "<i></i><div><b>"+c.name+" #"+String(s.serial).padStart(3,"0")+"</b>"+
    "<span>"+s.holder.slice(0,10)+"…"+s.holder.slice(-6)+"</span></div>"+
    "<div class='regright'><b>"+c.bonus+" $NOVA</b><span>Orbit "+s.orbit+" · mag "+s.mag+"</span></div></a>";
  }).join("")||"<p class='note'>No preview star matches. Try a class name, serial or address fragment.</p>";
 }
 reg.querySelectorAll("[data-reg-filter]").forEach(function(b){
  b.addEventListener("click",function(){filter=+b.dataset.regFilter;
   reg.querySelectorAll("[data-reg-filter]").forEach(function(x){
    x.classList.toggle("on",x===b)});render();});});
 if(search)search.addEventListener("input",function(){
  query=search.value.trim().toLowerCase();render();});
 render();
}

/* ---------- class mini canvases ---------- */
function hex(h){var c=document.createElement("canvas").getContext("2d");
 c.fillStyle="hsl("+h+",100%,70%)";return c.fillStyle}
document.querySelectorAll("canvas.mini").forEach(function(cv){
 var dpr=Math.min(devicePixelRatio||1,1.75),w=cv.clientWidth||300,h=190;
 cv.width=w*dpr;cv.height=h*dpr;
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 var R=rng(+cv.dataset.seed*7919),hue=+cv.dataset.hue,cx=w/2,cy=h/2;
 var g=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.62);
 g.addColorStop(0,"hsla("+hue+",100%,62%,.34)");g.addColorStop(1,"transparent");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(var i=0;i<130;i++){ctx.globalAlpha=.3+R()*.7;
  ctx.fillStyle=R()>.85?"hsl("+hue+",100%,78%)":"#e9e4ff";
  ctx.beginPath();ctx.arc(R()*w,R()*h,R()*1.4+.3,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 for(var k=0;k<4;k++){ctx.strokeStyle="hsla("+hue+",100%,70%,"+(.55-k*.11)+")";
  ctx.lineWidth=1.6;ctx.beginPath();
  ctx.ellipse(cx,cy,26+k*22,(26+k*22)*.62,-.35,0,7);ctx.stroke();}
 for(var s2=0;s2<22;s2++){var a=R()*Math.PI*2,d=18+R()*74;
  star(ctx,cx+Math.cos(a)*d*1.25,cy+Math.sin(a)*d*.7,1.3,hex(hue),s2%7===0,1);}
 star(ctx,cx,cy,5.5,hex(hue),true,1);
});

/* ---------- scroll reveal ---------- */
if("IntersectionObserver" in window&&!reduced){
 var io=new IntersectionObserver(function(en){
  en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}});
 },{threshold:.12});
 document.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
}else{document.querySelectorAll(".rv").forEach(function(e){e.classList.add("in")})}
})();
