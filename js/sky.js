(function(){
"use strict";
var SPAN=4*3600*1000,EPOCH=Date.UTC(2026,10,13);
var CLASSES=[
 {name:"Faint",color:"#46586a",bonus:"2,500",supply:"1,666",bag:48},
 {name:"Radiant",color:"#5c6b24",bonus:"10,000",supply:"999",bag:28},
 {name:"Supernova",color:"#a83a1c",bonus:"25,000",supply:"555",bag:16},
 {name:"Singularity",color:"#9a7414",bonus:"100,000",supply:"113",bag:4}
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
/* engraved star symbols, one mark per class */
function starMark(ctx,x,y,r,cls,color,alpha){
 ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=1;
 if(cls===0){ /* Faint: ringed point */
  ctx.beginPath();ctx.arc(x,y,r*1.9,0,7);ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,r*.75,0,7);ctx.fill();
 }else if(cls===1){ /* Radiant: four burin spikes */
  for(var k=0;k<4;k++){var a=k*Math.PI/2+Math.PI/4,L=r*4.4;
   ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);
   ctx.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);ctx.stroke();}
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 }else if(cls===2){ /* Supernova: eight uneven rays */
  for(var k2=0;k2<8;k2++){var a2=k2*Math.PI/4,L2=r*(k2%2?3.2:5.2);
   ctx.beginPath();ctx.moveTo(x+Math.cos(a2)*r*.9,y+Math.sin(a2)*r*.9);
   ctx.lineTo(x+Math.cos(a2)*L2,y+Math.sin(a2)*L2);ctx.stroke();}
  ctx.beginPath();ctx.arc(x,y,r*1.15,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(x,y,r*2.1,0,7);ctx.stroke();
 }else{ /* Singularity: gold diamond in ring */
  ctx.beginPath();ctx.arc(x,y,r*2.3,0,7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y-r*2.9);ctx.lineTo(x+r*1.5,y);
  ctx.lineTo(x,y+r*2.9);ctx.lineTo(x-r*1.5,y);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
var PCOLORS=["#9db4c6","#c8ff1e","#e87a4e","#e3b84e"];var LIME="#c8ff1e";
var PARCH="#f1e9d6",INKD="#171208";
function plateGround(ctx,w,h){
 var g=ctx.createRadialGradient(w*.42,h*.38,0,w/2,h/2,Math.max(w,h)*.78);
 g.addColorStop(0,"#2a2011");g.addColorStop(.55,"#1d160b");g.addColorStop(1,"#120d06");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
function graticule(ctx,w,h,step,labels){
 ctx.save();ctx.strokeStyle="rgba(241,233,214,.12)";ctx.lineWidth=1;
 ctx.fillStyle="rgba(201,187,156,.8)";ctx.font="9px Mono,monospace";
 var i,x,y;
 for(i=1;i*step<w;i++){x=Math.round(i*step)+.5;
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
  if(labels&&x<w-44)ctx.fillText(String(i*15).padStart(3,"0")+"°",x+3,12);}
 for(i=1;i*step<h;i++){y=Math.round(i*step)+.5;
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
  if(labels)ctx.fillText("+"+String(90-i*15).padStart(2,"0")+"°",4,y-3);}
 ctx.restore();
}
function tickRing(ctx,cx,cy,r,color,ticks,longEvery){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
 for(var i=0;i<ticks;i++){var a=i/ticks*Math.PI*2;
  var L=(i%longEvery===0)?9:4.5;
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a)*(r-L),cy+Math.sin(a)*(r-L));
  ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.stroke();}
 ctx.restore();
}

/* ---------- preview clock, board, simulated verdict ---------- */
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
   a.innerHTML="<small>PREVIEW CYCLE "+s.no+" · SIMULATION</small><b style='color:"+CLASSES[s.verdict].color+"'>"+
    CLASSES[s.verdict].name+"</b><span>"+s.count+" simulated stars</span>";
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
  var n=self.nearest(ev,30);self.hover=n;
  cv.style.cursor=n?"pointer":"crosshair";});
 cv.addEventListener("pointerleave",function(){self.hover=null});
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
  e.textContent="PREVIEW CYCLE "+self.cycle.no+" · SIMULATION"});
 root.querySelectorAll("[data-sky-mode]").forEach(function(e){
  e.textContent=self.offset===0?"PREVIEW SKY · SIMULATION":"ARCHIVE PREVIEW · SIMULATION";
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
 var cx=w/2,cy=h*.46,unit=Math.min(w,h);
 plateGround(ctx,w,h);
 graticule(ctx,w,h,72,true);
 /* faint field points, stippled ink */
 var R=rng(4000+this.cycle.no);
 ctx.fillStyle=PARCH;
 for(var i=0;i<420;i++){var x=R()*w,y=R()*h;
  ctx.globalAlpha=.1+R()*.45;
  ctx.beginPath();ctx.arc(x,y,R()*.9+.35,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 /* constellation hairlines between bright stars */
 var self=this,bright=this.stars.filter(function(s){return s.cls>=2});
 ctx.strokeStyle="rgba(241,233,214,.26)";ctx.lineWidth=1;
 bright.forEach(function(s,i){var q=bright[(i+4)%bright.length];
  var p=self.pos(s),p2=self.pos(q);
  ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p2[0],p2[1]);ctx.stroke();});
 /* instrument rings + ecliptic */
 tickRing(ctx,cx,cy,unit*.335,"rgba(241,233,214,.42)",72,6);
 ctx.strokeStyle="rgba(241,233,214,.3)";
 ctx.beginPath();ctx.arc(cx,cy,unit*.235,0,7);ctx.stroke();
 /* instrument sweep hand, slow rotation */
 var sa=t/14000%(Math.PI*2);
 ctx.strokeStyle="rgba(200,255,30,.6)";ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(cx,cy);
 ctx.lineTo(cx+Math.cos(sa)*unit*.335,cy+Math.sin(sa)*unit*.335);ctx.stroke();
 ctx.fillStyle=LIME;ctx.beginPath();
 ctx.arc(cx+Math.cos(sa)*unit*.335,cy+Math.sin(sa)*unit*.335,2.6,0,7);ctx.fill();
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-.32);
 ctx.strokeStyle="rgba(200,255,30,.5)";ctx.setLineDash([2,6]);
 ctx.beginPath();ctx.ellipse(0,0,unit*.46,unit*.2,0,0,7);ctx.stroke();
 ctx.restore();ctx.setLineDash([]);
 /* shooting star, one pass each few seconds */
 var shootT=(t/1000+this.cycle.no*7)%9;
 if(shootT<.9&&!reduced){var sf=shootT/.9,sx=w*(.12+sf*.62),sy=h*(.1+sf*.3);
  var sg=ctx.createLinearGradient(sx-70,sy-34,sx,sy);
  sg.addColorStop(0,"rgba(200,255,30,0)");sg.addColorStop(1,"rgba(247,241,223,.95)");
  ctx.strokeStyle=sg;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(sx-70,sy-34);ctx.lineTo(sx,sy);ctx.stroke();
  ctx.fillStyle=PARCH;ctx.beginPath();ctx.arc(sx,sy,1.8,0,7);ctx.fill();}
 /* hover preview ring */
 if(this.hover&&this.hover!==this.selected){
  var hp=this.pos(this.hover);
  ctx.strokeStyle="rgba(200,255,30,.75)";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(hp[0],hp[1],12,0,7);ctx.stroke();
  ctx.fillStyle="rgba(200,255,30,.9)";ctx.font="9px Mono,monospace";ctx.textAlign="left";
  ctx.fillText(CLASSES[this.hover.cls].name.toUpperCase()+" #"+String(this.hover.serial).padStart(3,"0"),hp[0]+16,hp[1]+3);}
 /* stars as engraved marks */
 this.stars.forEach(function(s){
  var p=self.pos(s),dim=self.filter>=0&&s.cls!==self.filter;
  var tw=.88+.14*Math.sin(t/900+s.phase);
  starMark(ctx,p[0],p[1],s.r*1.25*tw,s.cls,PCOLORS[s.cls],dim?.13:1);});
 /* selected: reticle + coordinate hairlines */
 if(this.selected){
  var p=this.pos(this.selected),pr=17+2.5*Math.sin(t/340);
  ctx.strokeStyle=LIME;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(p[0],p[1],pr,0,7);ctx.stroke();
  ctx.globalAlpha=.45;ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.moveTo(p[0],0);ctx.lineTo(p[0],h);
  ctx.moveTo(0,p[1]);ctx.lineTo(w,p[1]);ctx.stroke();
  ctx.setLineDash([]);ctx.globalAlpha=1;
  ctx.fillStyle=LIME;ctx.font="9px Mono,monospace";ctx.textAlign="left";
  ctx.fillText((p[0]/w*360).toFixed(1)+"°",p[0]+5,12);
  ctx.fillText((90-p[1]/h*180).toFixed(1)+"°",4,p[1]-5);}
 /* checker star: vermilion stamp */
 if(this.user){
  var ux=this.user.x*w,uy=this.user.y*h;
  starMark(ctx,ux,uy,3.8,2,LIME,1);
  ctx.strokeStyle=LIME;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(ux,uy,16,0,7);ctx.stroke();
  ctx.lineWidth=.8;ctx.beginPath();ctx.arc(ux,uy,19.5,0,7);ctx.stroke();
  ctx.fillStyle=LIME;ctx.font="700 9px Mono,monospace";ctx.textAlign="center";
  ctx.fillText("YOUR PREVIEW STAR",ux,uy-26);}
 /* core: engraved sun, dense burin rays */
 var pulse=1+.05*Math.sin(t/700),cr=unit*.052;
 var halo=ctx.createRadialGradient(cx,cy,0,cx,cy,cr*4.6);
 halo.addColorStop(0,"rgba(227,184,78,.30)");halo.addColorStop(1,"rgba(227,184,78,0)");
 ctx.fillStyle=halo;ctx.beginPath();ctx.arc(cx,cy,cr*4.6,0,7);ctx.fill();
 ctx.save();ctx.strokeStyle="#e3b84e";ctx.lineWidth=1;
 for(var k=0;k<96;k++){var a=k/96*Math.PI*2;
  var L=cr*(k%6===0?2.5:(k%2?1.45:1.9))*pulse;
  ctx.globalAlpha=k%6===0?.85:.5;
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a)*cr*.72,cy+Math.sin(a)*cr*.72);
  ctx.lineTo(cx+Math.cos(a)*L,cy+Math.sin(a)*L);ctx.stroke();}
 ctx.restore();ctx.globalAlpha=1;
 var cg=ctx.createRadialGradient(cx,cy,0,cx,cy,cr*.72);
 cg.addColorStop(0,"#f3d98a");cg.addColorStop(1,"#c9932c");
 ctx.fillStyle=cg;ctx.beginPath();ctx.arc(cx,cy,cr*.72,0,7);ctx.fill();
 ctx.strokeStyle="#f1e9d6";ctx.lineWidth=1.4;
 ctx.beginPath();ctx.arc(cx,cy,cr*.72,0,7);ctx.stroke();
 ctx.lineWidth=.8;ctx.beginPath();ctx.arc(cx,cy,cr*.5,0,7);ctx.stroke();
 ctx.fillStyle="#a83a1c";ctx.beginPath();ctx.arc(cx,cy,cr*.2,0,7);ctx.fill();
 /* cycle progress arc on inner ring */
 if(this.offset===0){
  var frac=cycleAt(0).frac;
  ctx.strokeStyle=LIME;ctx.lineWidth=2.6;ctx.lineCap="butt";
  ctx.beginPath();ctx.arc(cx,cy,unit*.235,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();}
};
document.querySelectorAll("canvas[data-sky]").forEach(function(cv){new Sky(cv)});
/* populate star card with brightest preview star, no empty card */
skies.forEach(function(sky){var pool=sky.stars.slice().sort(function(a,b){return b.cls-a.cls||b.r-a.r});if(pool.length){sky.selected=pool[0];sky.showDetail(pool[0]);}});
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
   "<div class='chkhead'><span>PREVIEW RESULT · SIMULATION, NO SEAT PROMISED</span><b>"+addr.slice(0,8)+"…"+addr.slice(-6)+"</b></div>"+
   "<div class='chkgrid'>"+
   "<div><span>Planned whitelist</span><b>$NOVA holders after launch</b><p>Whitelist will follow $NOVA holdings at Orynth launch. Token has not launched. No seat is promised here.</p></div>"+
   "<div><span>Preview star class</span><b style='color:"+c.color+"'>"+c.name+"</b><p>Deterministic simulation from wallet hash. Planned mint will assign a real class.</p></div>"+
   "<div><span>Planned bonus if minted</span><b>"+c.bonus+" $NOVA</b><p>Planned one claim per supernova after sold out and pool funding.</p></div>"+
   "<div><span>Sky position</span><b>"+(x*360).toFixed(1)+"° / "+(y*180-90).toFixed(1)+"°</b><p>Glow index preview "+score+" / 100.</p></div>"+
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
  detail.innerHTML="<div class='archhead'><div><small>PREVIEW SEALED CYCLE · SIMULATION</small>"+
   "<h3>Preview Cycle "+no+"</h3></div><b style='color:"+c.color+"'>"+c.name+"</b></div>"+
   "<canvas class='archsky' width='720' height='300' aria-label='Cycle "+no+" preview sky'></canvas>"+
   "<div class='chkgrid'>"+
   "<div><span>Simulated seal</span><b>"+pad(d.getUTCDate())+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()]+" "+pad(d.getUTCHours())+":00 UTC</b></div>"+
   "<div><span>Simulated stars</span><b>"+s.count+"</b></div>"+
   "<div><span>Simulated verdict</span><b style='color:"+c.color+"'>"+c.name+"</b></div>"+
   "<div><span>Simulated glow index</span><b>"+s.glow+"</b></div></div>"+
   "<div class='archnav'><button type='button' data-arch-go='"+(no-1)+"'>← Cycle "+(no-1)+"</button>"+
   "<a href='/sky?cycle="+no+"'>Open preview in Observatory</a>"+
   (no<cur-1?"<button type='button' data-arch-go='"+(no+1)+"'>Cycle "+(no+1)+" →</button>":"<span>Latest preview sealed</span>")+"</div>"+
   "<p class='note'><b>Preview simulation.</b> Onchain archive will begin at mint, with real holder stars.</p>";
  var cv=detail.querySelector(".archsky"),ctx=cv.getContext("2d");
  var w=cv.width,h=cv.height;
  plateGround(ctx,w,h);graticule(ctx,w,h,60,false);
  var FR=rng(7000+no);ctx.fillStyle=PARCH;
  for(var fi=0;fi<260;fi++){ctx.globalAlpha=.1+FR()*.45;
   ctx.beginPath();ctx.arc(FR()*w,FR()*h,FR()*.9+.35,0,7);ctx.fill();}
  ctx.globalAlpha=1;
  tickRing(ctx,w/2,h*.46,Math.min(w,h)*.36,"rgba(241,233,214,.42)",72,6);
  makeStars(no).forEach(function(st){
   starMark(ctx,(.05+st.x*.9)*w,(.06+st.y*.88)*h,st.r*1.5,st.cls,PCOLORS[st.cls],1)});
  starMark(ctx,w/2,h*.46,6,3,"#e3b84e",1);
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
   b.innerHTML="<small>PREVIEW CYCLE "+no+" · SIMULATION</small><b style='color:"+c.color+"'>"+c.name+"</b>"+
    "<span>"+s.count+" simulated stars</span>";
   b.addEventListener("click",function(){showCycle(no)});
   arch.appendChild(b);})(cur-k);
 }
 var q=new URLSearchParams(location.search).get("cycle");
 showCycle(q&&+q>0&&+q<cur?+q:cur-1);
 var jump=document.querySelector("[data-cycle-jump]");
 if(jump)jump.addEventListener("submit",function(ev){
  ev.preventDefault();
  var v=+jump.querySelector("input").value;
  var note=document.querySelector("[data-jump-note]");
  if(v>0&&v<cur){if(note)note.textContent="";showCycle(v);}
  else if(note)note.textContent="Enter a preview Cycle number from 1 to "+(cur-1)+". Current preview Cycle "+cur+" is still gathering in simulation.";});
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
  count.textContent=rows.length+" simulated preview stars · Preview Cycle "+cycleAt(0).no+" · premint simulation";
  list.innerHTML=rows.slice(0,60).map(function(s){
   var c=CLASSES[s.cls];
   return "<a class='regrow' href='/sky' style='--cls:"+c.color+"'>"+
    "<i></i><div><b>"+c.name+" #"+String(s.serial).padStart(3,"0")+"</b>"+
    "<span>"+s.holder.slice(0,10)+"…"+s.holder.slice(-6)+"</span></div>"+
    "<div class='regright'><b>Planned bonus "+c.bonus+" $NOVA</b><span>Orbit "+s.orbit+" · mag "+s.mag+"</span></div></a>";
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

/* ---------- class plates: procedural 3D supernova objects ---------- */
function makeObject(cls,seed){
 var R=rng(seed*7919+cls*104729),pts=[],rings=[],i,a,th,ph,r;
 function sphere(n,rMin,rMax,flat,cone){
  for(i=0;i<n;i++){th=R()*Math.PI*2;ph=Math.acos(2*R()-1);
   if(cone&&Math.cos(ph)<cone)ph=Math.acos(cone+R()*(1-cone));
   r=rMin+Math.pow(R(),.7)*(rMax-rMin);
   pts.push({x:r*Math.sin(ph)*Math.cos(th),y:r*Math.cos(ph)*(flat||1),
    z:r*Math.sin(ph)*Math.sin(th),s:.8+R()*2.1,a:.3+R()*.7});}}
 function ring(n,rad,tilt,warp,thick){
  var rp=[];for(i=0;i<n;i++){a=i/n*Math.PI*2;
   rp.push({x:Math.cos(a)*rad,y:Math.sin(a)*rad*Math.sin(tilt)+(warp?Math.sin(a*3)*warp:0),
    z:Math.sin(a)*rad*Math.cos(tilt),s:thick||1,a:.8});}
  rings.push(rp);}
 function filament(arms,n,rMax,flat,twist){
  for(var arm=0;arm<arms;arm++){var base=arm/arms*Math.PI*2+R()*.5;
   for(i=0;i<n;i++){var f=i/n,a=base+f*twist+(R()-.5)*.22;
    r=.1+f*(rMax-.1);
    pts.push({x:Math.cos(a)*r,y:(R()-.5)*.07*(1-f*.5)+(flat?Math.sin(a)*r*flat*.32:0),
     z:Math.sin(a)*r,s:.7+R()*1.7,a:.35+R()*.65});}}}
 if(cls===0){sphere(850,.16,.34,1);filament(2,150,.4,0,2.4);ring(90,.42,.5,0,1.1);ring(70,.3,1.1,0,.8);}
 else if(cls===1){sphere(1600,.12,.44,.82,.05);sphere(600,.1,.3,1);filament(3,220,.48,1,3.1);ring(110,.46,.42,0,1.2);ring(90,.36,1.2,0,.9);}
 else if(cls===2){sphere(2400,.18,.5,.9);sphere(850,.08,.26,1);filament(4,240,.52,1,3.8);
  for(i=0;i<130;i++){a=R()*Math.PI*2;ph=Math.acos(2*R()-1);r=.3+R()*.24;
   pts.push({x:r*Math.sin(ph)*Math.cos(a),y:r*Math.cos(ph)*.9,z:r*Math.sin(ph)*Math.sin(a),
    s:1+R()*2,a:.9,streak:.1+R()*.16});}
  ring(120,.48,.6,.02,1.1);}
 else{sphere(1900,.2,.5,.55);sphere(700,.1,.3,.8);filament(2,260,.5,1,4.4);ring(140,.2,.32,.015,1.6);ring(150,.3,.32,.025,1.3);
  ring(160,.42,.32,.04,1.1);ring(90,.52,.9,0,.8);}
 return {pts:pts,rings:rings};
}
function plateFrame(ctx,w,h){
 ctx.strokeStyle="rgba(241,233,214,.85)";ctx.lineWidth=1.4;ctx.strokeRect(7.5,7.5,w-15,h-15);
 ctx.lineWidth=.7;ctx.strokeRect(12.5,12.5,w-25,h-25);
 ctx.strokeStyle="rgba(227,184,78,.8)";
 [[22,22],[w-22,22],[22,h-22],[w-22,h-22]].forEach(function(c){
  ctx.beginPath();ctx.moveTo(c[0]-6,c[1]);ctx.lineTo(c[0]+6,c[1]);
  ctx.moveTo(c[0],c[1]-6);ctx.lineTo(c[0],c[1]+6);ctx.stroke();});
}
function drawPlate3D(cv,st,t){
 var cls=+cv.dataset.class;
 var dpr=Math.min(devicePixelRatio||1,1.75);
 var w=cv.clientWidth||300,h=cv.clientHeight||w;
 if(!w)return;
 if(cv.width!==Math.round(w*dpr)){cv.width=w*dpr;cv.height=h*dpr}
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 var cx=w/2,cy=h/2,u=Math.min(w,h),color=PCOLORS[cls];
 plateGround(ctx,w,h);
 var g=ctx.createRadialGradient(cx,cy,0,cx,cy,u*.46);
 g.addColorStop(0,cls===1?"rgba(200,255,30,.16)":"rgba(227,184,78,.18)");
 g.addColorStop(.6,"rgba(200,255,30,.05)");g.addColorStop(1,"rgba(0,0,0,0)");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 var WR=rng(cls*331+17);
 for(var wi=0;wi<5;wi++){var wx=cx+(WR()-.5)*u*.62,wy=cy+(WR()-.5)*u*.62,wr=u*(.16+WR()*.2);
  var wg=ctx.createRadialGradient(wx,wy,0,wx,wy,wr);
  wg.addColorStop(0,cls===1?"rgba(200,255,30,.10)":cls===2?"rgba(232,122,78,.11)":"rgba(227,184,78,.10)");
  wg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=wg;
  ctx.beginPath();ctx.arc(wx,wy,wr,0,7);ctx.fill();}
 var ry=st.ry+ (reduced?0:t/9000),rx=st.rx;
 var cyaw=Math.cos(ry),syaw=Math.sin(ry),cpit=Math.cos(rx),spit=Math.sin(rx);
 function proj(p){
  var x=p.x*cyaw+p.z*syaw,z=-p.x*syaw+p.z*cyaw;
  var y=p.y*cpit-z*spit;z=p.y*spit+z*cpit;
  var f=2.6/(2.6+z);
  return {x:cx+x*u*f,y:cy+y*u*f,z:z,f:f,s:p.s,a:p.a,streak:p.streak};}
 /* depth shadow ellipse */
 ctx.save();ctx.fillStyle="rgba(0,0,0,.45)";
 ctx.beginPath();ctx.ellipse(cx,cy+u*.4,u*.3,u*.045,0,0,7);ctx.fill();ctx.restore();
 /* rings as 3D polylines, back half dimmer */
 st.obj.rings.forEach(function(rp,ri){
  ctx.lineWidth=ri===0?1.3:1;
  for(var i=0;i<rp.length;i++){
   var p1=proj(rp[i]),p2=proj(rp[(i+1)%rp.length]);
   ctx.strokeStyle=color;ctx.globalAlpha=p1.z>0?.28:.85;
   ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();}
  ctx.globalAlpha=1;});
 /* particles sorted far to near */
 var pp=st.obj.pts.map(proj).sort(function(a,b){return b.z-a.z});
 pp.forEach(function(p){
  var depth=.35+.65*Math.min(1,Math.max(0,(0.55-p.z)/1.1));
  ctx.globalAlpha=p.a*depth;
  if(p.streak){ctx.strokeStyle=color;ctx.lineWidth=p.s*p.f*.8;
   var dx=(p.x-cx),dy=(p.y-cy),L=Math.hypot(dx,dy)||1;
   ctx.beginPath();ctx.moveTo(p.x,p.y);
   ctx.lineTo(p.x+dx/L*u*p.streak*p.f,p.y+dy/L*u*p.streak*p.f);ctx.stroke();}
  else{ctx.fillStyle=p.z<-.18?PARCH:color;
   ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.4,p.s*p.f*depth),0,7);ctx.fill();
   if(p.z<-.3&&p.s>2.2){ctx.strokeStyle=PARCH;ctx.lineWidth=.8;
    var gl=p.s*p.f*3.4;
    ctx.beginPath();ctx.moveTo(p.x-gl,p.y);ctx.lineTo(p.x+gl,p.y);
    ctx.moveTo(p.x,p.y-gl);ctx.lineTo(p.x,p.y+gl);ctx.stroke();}}});
 ctx.globalAlpha=1;
 /* core */
 var ox=cls===2?cx-u*.04:cx,oy=cls===2?cy+u*.025:cy;
 if(cls===3){
  ctx.save();ctx.strokeStyle=LIME;ctx.lineWidth=1;
  for(var j=0;j<40;j++){var yy=cy-u*.44+j*(u*.88/40);
   var half=u*.045*(1-Math.abs(j-19.5)/24);
   ctx.globalAlpha=.2+.65*(1-Math.abs(j-19.5)/20);
   ctx.beginPath();ctx.moveTo(cx-half,yy);ctx.lineTo(cx+half,yy);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
  ctx.fillStyle="#050403";ctx.beginPath();ctx.arc(cx,cy,u*.085,0,7);ctx.fill();
  ctx.strokeStyle=LIME;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.arc(cx,cy,u*.1,0,7);ctx.stroke();
  ctx.strokeStyle="#e3b84e";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(cx,cy,u*.125,0,7);ctx.stroke();
 }else{
  var cr=u*(cls===0?.035:cls===1?.05:.062);
  var cg=ctx.createRadialGradient(ox,oy,0,ox,oy,cr*2.6);
  cg.addColorStop(0,"#fff6d8");cg.addColorStop(.35,cls===1?LIME:"#f3d98a");
  cg.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=cg;ctx.beginPath();ctx.arc(ox,oy,cr*2.6,0,7);ctx.fill();
  ctx.fillStyle="#fff6d8";ctx.beginPath();ctx.arc(ox,oy,cr*.62,0,7);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(ox,oy,cr,0,7);ctx.stroke();}
 var vg=ctx.createRadialGradient(cx,cy,u*.34,cx,cy,u*.72);
 vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.42)");
 ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
 /* engraved frame + lime registration ticks */
 plateFrame(ctx,w,h);
 ctx.strokeStyle=LIME;ctx.lineWidth=1.6;
 [[16,16,1,1],[w-16,16,-1,1],[16,h-16,1,-1],[w-16,h-16,-1,-1]].forEach(function(c){
  ctx.beginPath();ctx.moveTo(c[0]+c[2]*10,c[1]);ctx.lineTo(c[0],c[1]);
  ctx.lineTo(c[0],c[1]+c[3]*10);ctx.stroke();});
}
var plates=[];
document.querySelectorAll("canvas.mini,canvas.plate").forEach(function(cv){
 var st={cv:cv,obj:makeObject(+cv.dataset.class,+cv.dataset.seed),
  rx:-.42,ry:.6,trx:-.42,try_:.6,visible:true};
 plates.push(st);
 cv.addEventListener("pointermove",function(ev){
  var r=cv.getBoundingClientRect();
  st.try_=.6+((ev.clientX-r.left)/r.width-.5)*1.5;
  st.trx=-.42-((ev.clientY-r.top)/r.height-.5)*1.1;});
 cv.addEventListener("pointerleave",function(){st.trx=-.42;st.try_=.6});
 if("IntersectionObserver" in window)
  new IntersectionObserver(function(en){st.visible=en[0].isIntersecting}).observe(cv);
});
var plateLast=0;
function plateLoop(t){
 if(t-plateLast<33){if(!reduced)requestAnimationFrame(plateLoop);return}
 plateLast=t;
 plates.forEach(function(st){
  if(!st.visible||document.hidden)return;
  st.rx+=(st.trx-st.rx)*.06;st.ry+=(st.try_-st.ry)*.06;
  drawPlate3D(st.cv,st,t||0);});
 if(!reduced)requestAnimationFrame(plateLoop);
}
plates.forEach(function(st){drawPlate3D(st.cv,st,0)});
requestAnimationFrame(plateLoop);
if(reduced)plates.forEach(function(st){drawPlate3D(st.cv,st,0)});

/* nav compresses on scroll */
var navEl=document.querySelector(".nav");
if(navEl){var onScroll=function(){navEl.classList.toggle("scrolled",scrollY>24)};
 addEventListener("scroll",onScroll,{passive:true});onScroll();}

/* ---------- scroll reveal ---------- */
if("IntersectionObserver" in window&&!reduced){
 var io=new IntersectionObserver(function(en){
  en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}});
 },{threshold:.12});
 document.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
}else{document.querySelectorAll(".rv").forEach(function(e){e.classList.add("in")})}

/* ---------- nav menu, active page, scrollspy ---------- */
var menuBtn=document.querySelector(".menubtn"),menuPanel=document.getElementById("menupanel");
function setMenu(open){
 if(!menuBtn||!menuPanel)return;
 menuBtn.setAttribute("aria-expanded",open?"true":"false");
 menuBtn.setAttribute("aria-label",open?"Close menu":"Open menu");
 menuBtn.querySelector("span").textContent=open?"Close":"Menu";
 menuPanel.hidden=!open;
 document.documentElement.classList.toggle("menuopen",open);
}
if(menuBtn&&menuPanel){
 menuBtn.addEventListener("click",function(){
  setMenu(menuBtn.getAttribute("aria-expanded")!=="true");});
 menuPanel.querySelectorAll("a").forEach(function(a){
  a.addEventListener("click",function(){setMenu(false)});});
 document.addEventListener("click",function(e){
  if(menuPanel.hidden)return;
  if(!e.target.closest(".nav"))setMenu(false);});
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&!menuPanel.hidden){setMenu(false);menuBtn.focus();}});
 addEventListener("resize",function(){if(innerWidth>=1080)setMenu(false)},{passive:true});
}
var navLinks=document.querySelectorAll("[data-nav]");
function markNav(key){
 navLinks.forEach(function(a){
  var on=a.getAttribute("data-nav")===key;
  a.classList.toggle("on",on);
  if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
}
var pathNow=location.pathname.replace(/\.html$/,"").replace(/\/index$/,"/").replace(/\/+$/,"")||"/";
if(pathNow!=="/"){markNav(pathNow);}
else{
 if(location.hash)markNav(location.hash);
 if("IntersectionObserver" in window){
  var spyMap={sky:"/sky",checker:"#checker",mint:"#mint",token:"#token"};
  var spy=new IntersectionObserver(function(en){
   en.forEach(function(e){
    if(e.isIntersecting&&spyMap[e.target.id])markNav(spyMap[e.target.id]);});
  },{rootMargin:"-38% 0px -55% 0px"});
  Object.keys(spyMap).forEach(function(id){
   var el=document.getElementById(id);if(el)spy.observe(el);});
 }
}
})();
