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
  if(labels)ctx.fillText(String(i*15).padStart(3,"0")+"°",x+3,12);}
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
  plateGround(ctx,w,h);graticule(ctx,w,h,60,false);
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

/* ---------- class plates: procedural 3D supernova objects, v9 ---------- */
var PALETTES=[
 ["#9db4c6","#c8d6e2","#f1e9d6","#c8ff1e"],
 ["#c8ff1e","#9fe870","#f1e9d6","#e3b84e"],
 ["#e87a4e","#f0a35e","#f1e9d6","#c8ff1e"],
 ["#e3b84e","#f3d98a","#f1e9d6","#c8ff1e"]];
function makeObject(cls,seed){
 var R=rng(seed*7919+cls*104729),pts=[],rings=[],fils=[],i,a,th,ph,r;
 function pick(){var x=R();return x<.52?0:x<.78?1:x<.93?2:3}
 function sphere(n,rMin,rMax,flat,cone,bias){
  for(i=0;i<n;i++){th=R()*Math.PI*2;ph=Math.acos(2*R()-1);
   if(cone&&Math.cos(ph)<cone)ph=Math.acos(cone+R()*(1-cone));
   if(bias){th=bias+(R()-.5)*2.4}
   r=rMin+Math.pow(R(),.65)*(rMax-rMin);
   pts.push({x:r*Math.sin(ph)*Math.cos(th),y:r*Math.cos(ph)*(flat||1),
    z:r*Math.sin(ph)*Math.sin(th),s:.7+Math.pow(R(),2.2)*3.4,a:.25+R()*.75,
    c:pick(),glint:R()<.035});}}
 function ring(n,rad,tilt,warp,thick,phase){
  var rp=[];for(i=0;i<n;i++){a=i/n*Math.PI*2+(phase||0);
   rp.push({x:Math.cos(a)*rad,y:Math.sin(a)*rad*Math.sin(tilt)+(warp?Math.sin(a*3+(phase||0))*warp:0),
    z:Math.sin(a)*rad*Math.cos(tilt),s:thick||1,a:.85});}
  rings.push(rp);}
 function filament(pts3,c,w){fils.push({p:pts3,c:c,w:w||1})}
 function arcFil(rad,tilt,a0,a1,warp,c,w){
  var fp=[],n=42;for(i=0;i<=n;i++){a=a0+(a1-a0)*i/n;
   fp.push({x:Math.cos(a)*rad,y:Math.sin(a)*rad*Math.sin(tilt)+Math.sin(a*2)*warp,
    z:Math.sin(a)*rad*Math.cos(tilt)});}
  filament(fp,c,w);}
 function spiral(turns,r0,r1,tilt,phase,c,w){
  var fp=[],n=90;for(i=0;i<=n;i++){var f=i/n;a=phase+f*turns*Math.PI*2;r=r0+(r1-r0)*f;
   fp.push({x:Math.cos(a)*r,y:Math.sin(a)*r*Math.sin(tilt)+Math.sin(a*3)*.012,
    z:Math.sin(a)*r*Math.cos(tilt)});}
  filament(fp,c,w);}
 function ejecta(n,r0,r1,spread,dirA,dirP){
  for(i=0;i<n;i++){a=dirA+(R()-.5)*spread;ph=dirP+(R()-.5)*spread;
   r=r0+Math.pow(R(),.8)*(r1-r0);
   var ex=r*Math.sin(ph)*Math.cos(a),ey=r*Math.cos(ph),ez=r*Math.sin(ph)*Math.sin(a);
   pts.push({x:ex,y:ey,z:ez,s:.8+R()*2.2,a:.5+R()*.5,c:pick(),streak:.06+R()*.15});
   if(R()<.3){var fp=[],m=7;for(var j=0;j<=m;j++){var f=j/m;
    fp.push({x:ex*f*f,y:ey*f*f,z:ez*f*f});}filament(fp,pick(),.8);}}}
 if(cls===0){
  sphere(520,.1,.3,1);sphere(160,.3,.44,.7);
  ring(120,.46,.55,0,1.2);ring(90,.34,1.15,.008,.8,.7);
  arcFil(.4,.55,.4,3.6,.01,0,1);arcFil(.52,.9,2.8,5.4,.015,3,1.1);
  spiral(1.4,.06,.3,.6,1.2,2,.7);
 }else if(cls===1){
  sphere(1150,.1,.46,.8,.02,-.6);sphere(420,.08,.28,1);
  ejecta(90,.3,.58,1.1,-.6,1.1);
  ring(130,.48,.42,0,1.3);ring(100,.37,1.2,.01,.9,.4);ring(80,.55,.95,.02,.7,2.1);
  spiral(2,.05,.44,.45,.3,0,1.2);spiral(1.6,.08,.38,1.1,2.6,3,.9);
  arcFil(.5,.42,3.4,6.1,.012,2,.8);
 }else if(cls===2){
  sphere(1500,.16,.48,.88);sphere(560,.06,.24,1);
  ejecta(300,.26,.62,1.5,-.9,.9);ejecta(120,.3,.56,1.2,2.2,2.0);
  ring(140,.5,.62,.03,1.2);ring(90,.38,1.35,.02,.8,1.4);
  arcFil(.44,.62,.2,2.5,.03,0,1.6);arcFil(.47,.62,3.1,4.6,.03,1,1.3);
  arcFil(.54,.9,4.8,6.2,.02,3,1.1);spiral(1.8,.07,.4,.7,4.0,0,1);
 }else{
  sphere(1200,.18,.5,.5);sphere(420,.08,.28,.75);
  ring(150,.19,.3,.012,1.8);ring(160,.29,.3,.022,1.5);
  ring(170,.41,.3,.038,1.2);ring(110,.54,.85,.015,.8,.9);
  spiral(2.6,.1,.5,.3,.2,0,1.4);spiral(2.2,.12,.46,.3,3.3,3,1.1);
  arcFil(.58,.85,1.2,4.4,.02,2,.9);
 }
 /* background dust field, seeded, static in plate space */
 var dust=[];for(i=0;i<130;i++)dust.push({x:R(),y:R(),s:.5+R()*1.3,a:.12+R()*.5,c:pick()});
 return {pts:pts,rings:rings,fils:fils,dust:dust};
}
function plateFrame(ctx,w,h){
 ctx.strokeStyle="rgba(241,233,214,.85)";ctx.lineWidth=1.4;ctx.strokeRect(7.5,7.5,w-15,h-15);
 ctx.lineWidth=.7;ctx.strokeRect(12.5,12.5,w-25,h-25);
 ctx.strokeStyle="rgba(227,184,78,.8)";
 [[22,22],[w-22,22],[22,h-22],[w-22,h-22]].forEach(function(c){
  ctx.beginPath();ctx.moveTo(c[0]-6,c[1]);ctx.lineTo(c[0]+6,c[1]);
  ctx.moveTo(c[0],c[1]-6);ctx.lineTo(c[0],c[1]+6);ctx.stroke();});
}
var PLATE_COMP=[{ox:.07,oy:-.05,sc:.92},{ox:-.03,oy:.02,sc:1},
 {ox:-.05,oy:.04,sc:1.02},{ox:0,oy:0,sc:1.04}];
function drawPlate3D(cv,st,t){
 var cls=+cv.dataset.class;
 var dpr=Math.min(devicePixelRatio||1,1.75);
 var w=cv.clientWidth||300,h=cv.clientHeight||w;
 if(!w)return;
 if(cv.width!==Math.round(w*dpr)){cv.width=w*dpr;cv.height=h*dpr}
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 var comp=PLATE_COMP[cls],u=Math.min(w,h)*comp.sc;
 var cx=w/2+comp.ox*w,cy=h/2+comp.oy*h;
 var pal=PALETTES[cls],color=pal[0];
 plateGround(ctx,w,h);
 /* nebula wisps + dust field */
 var wisps=[[.3,.32,.5,pal[0]],[.72,.66,.44,LIME],[.62,.24,.36,pal[1]]];
 wisps.forEach(function(ws){
  var wg=ctx.createRadialGradient(w*ws[0],h*ws[1],0,w*ws[0],h*ws[1],u*ws[2]);
  wg.addColorStop(0,ws[3]+"22");wg.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=wg;ctx.fillRect(0,0,w,h);});
 st.obj.dust.forEach(function(d){
  ctx.globalAlpha=d.a;ctx.fillStyle=pal[d.c];
  ctx.fillRect(d.x*w,d.y*h,d.s,d.s);});
 ctx.globalAlpha=1;
 var g=ctx.createRadialGradient(cx,cy,0,cx,cy,u*.48);
 g.addColorStop(0,cls===1?"rgba(200,255,30,.2)":"rgba(227,184,78,.22)");
 g.addColorStop(.55,"rgba(200,255,30,.06)");g.addColorStop(1,"rgba(0,0,0,0)");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 var ry=st.ry+(reduced?0:t/11000),rx=st.rx;
 var cyaw=Math.cos(ry),syaw=Math.sin(ry),cpit=Math.cos(rx),spit=Math.sin(rx);
 function proj(p){
  var x=p.x*cyaw+p.z*syaw,z=-p.x*syaw+p.z*cyaw;
  var y=p.y*cpit-z*spit;z=p.y*spit+z*cpit;
  var f=2.45/(2.45+z);
  return {x:cx+x*u*f,y:cy+y*u*f,z:z,f:f,s:p.s,a:p.a,c:p.c,
   streak:p.streak,glint:p.glint,lx:p.x,ly:p.y};}
 /* floor shadow + lime reflection */
 ctx.save();
 var sg=ctx.createRadialGradient(cx,cy+u*.42,0,cx,cy+u*.42,u*.34);
 sg.addColorStop(0,"rgba(0,0,0,.55)");sg.addColorStop(.7,"rgba(200,255,30,.07)");
 sg.addColorStop(1,"rgba(0,0,0,0)");
 ctx.fillStyle=sg;ctx.beginPath();
 ctx.ellipse(cx,cy+u*.42,u*.34,u*.06,0,0,7);ctx.fill();ctx.restore();
 function drawFilaments(front){
  st.obj.fils.forEach(function(fl){
   ctx.strokeStyle=pal[fl.c];ctx.lineWidth=fl.w;ctx.lineCap="round";
   for(var i=0;i<fl.p.length-1;i++){
    var p1=proj(fl.p[i]),p2=proj(fl.p[i+1]);
    if((p1.z<0)!==front)continue;
    var depth=.3+.7*Math.min(1,Math.max(0,(.55-p1.z)/1.1));
    ctx.globalAlpha=.55*depth;
    ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();}
   ctx.globalAlpha=1;});}
 function drawRings(front){
  st.obj.rings.forEach(function(rp,ri){
   for(var i=0;i<rp.length;i++){
    var p1=proj(rp[i]),p2=proj(rp[(i+1)%rp.length]);
    if((p1.z<0)!==front)continue;
    ctx.strokeStyle=ri===0?LIME:color;
    ctx.lineWidth=(ri===0?1.5:1.05)*p1.f;
    ctx.globalAlpha=front?.95:.3;
    ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();
    if(i%15===0){ /* instrument tick + bead */
     var dx=p1.x-cx,dy=p1.y-cy,L=Math.hypot(dx,dy)||1;
     ctx.globalAlpha=front?.9:.35;ctx.lineWidth=1;
     ctx.beginPath();ctx.moveTo(p1.x,p1.y);
     ctx.lineTo(p1.x+dx/L*u*.022,p1.y+dy/L*u*.022);ctx.stroke();
     ctx.fillStyle=pal[2];ctx.beginPath();
     ctx.arc(p1.x+dx/L*u*.03,p1.y+dy/L*u*.03,1.6*p1.f,0,7);ctx.fill();}}
   ctx.globalAlpha=1;});}
 drawFilaments(false);drawRings(false);
 /* particles far to near, directional light from upper left */
 var pp=st.obj.pts.map(proj).sort(function(a,b){return b.z-a.z});
 pp.forEach(function(p){
  var depth=.32+.68*Math.min(1,Math.max(0,(.55-p.z)/1.1));
  var lit=.65+.55*Math.min(1,Math.max(0,(-p.lx*.7-p.ly*.7+.35)));
  ctx.globalAlpha=Math.min(1,p.a*depth*lit);
  if(p.streak){ctx.strokeStyle=pal[p.c];ctx.lineWidth=p.s*p.f*.85;ctx.lineCap="round";
   var dx=(p.x-cx),dy=(p.y-cy),L=Math.hypot(dx,dy)||1;
   ctx.beginPath();ctx.moveTo(p.x,p.y);
   ctx.lineTo(p.x+dx/L*u*p.streak*p.f,p.y+dy/L*u*p.streak*p.f);ctx.stroke();}
  else{ctx.fillStyle=pal[p.c];
   var rr=Math.max(.4,p.s*p.f*depth);
   ctx.beginPath();ctx.arc(p.x,p.y,rr,0,7);ctx.fill();
   if(p.glint&&p.z<.1){var gl=rr*5.5;
    ctx.strokeStyle=pal[p.c];ctx.lineWidth=.9;ctx.globalAlpha*=.85;
    ctx.beginPath();
    ctx.moveTo(p.x-gl,p.y);ctx.lineTo(p.x+gl,p.y);
    ctx.moveTo(p.x,p.y-gl);ctx.lineTo(p.x,p.y+gl);ctx.stroke();}}});
 ctx.globalAlpha=1;
 /* core with layered bloom */
 var ox=cls===2?cx-u*.045:cx,oy=cls===2?cy+u*.03:cy;
 if(cls===3){
  ctx.save();ctx.strokeStyle=LIME;ctx.lineWidth=1.1;
  for(var j=0;j<46;j++){var yy=cy-u*.46+j*(u*.92/46);
   var half=u*.05*(1-Math.abs(j-22.5)/27);
   ctx.globalAlpha=.18+.7*(1-Math.abs(j-22.5)/23);
   ctx.beginPath();ctx.moveTo(cx-half,yy);ctx.lineTo(cx+half,yy);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
  var eg=ctx.createRadialGradient(cx,cy,u*.06,cx,cy,u*.2);
  eg.addColorStop(0,"rgba(200,255,30,.5)");eg.addColorStop(.55,"rgba(227,184,78,.25)");
  eg.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=eg;ctx.beginPath();ctx.arc(cx,cy,u*.2,0,7);ctx.fill();
  ctx.fillStyle="#050403";ctx.beginPath();ctx.arc(cx,cy,u*.088,0,7);ctx.fill();
  ctx.strokeStyle=LIME;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.arc(cx,cy,u*.104,0,7);ctx.stroke();
  ctx.strokeStyle="#e3b84e";ctx.lineWidth=1.1;
  ctx.beginPath();ctx.arc(cx,cy,u*.13,0,7);ctx.stroke();
  ctx.fillStyle=LIME;ctx.beginPath();
  ctx.moveTo(cx,cy-u*.032);ctx.lineTo(cx+u*.02,cy);
  ctx.lineTo(cx,cy+u*.032);ctx.lineTo(cx-u*.02,cy);ctx.closePath();ctx.fill();
 }else{
  var cr=u*(cls===0?.04:cls===1?.056:.07);
  var cg=ctx.createRadialGradient(ox,oy,0,ox,oy,cr*3.4);
  cg.addColorStop(0,"rgba(255,246,216,.95)");
  cg.addColorStop(.3,cls===1?"rgba(200,255,30,.75)":"rgba(243,217,138,.8)");
  cg.addColorStop(.65,cls===2?"rgba(232,122,78,.28)":"rgba(200,255,30,.18)");
  cg.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=cg;ctx.beginPath();ctx.arc(ox,oy,cr*3.4,0,7);ctx.fill();
  ctx.fillStyle="#fff6d8";ctx.beginPath();ctx.arc(ox,oy,cr*.6,0,7);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(ox,oy,cr,0,7);ctx.stroke();
  ctx.strokeStyle=LIME;ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(ox,oy,cr*1.45,0,7);ctx.stroke();}
 drawFilaments(true);drawRings(true);
 /* engraved frame + lime registration ticks */
 plateFrame(ctx,w,h);
 ctx.strokeStyle=LIME;ctx.lineWidth=1.8;
 [[16,16,1,1],[w-16,16,-1,1],[16,h-16,1,-1],[w-16,h-16,-1,-1]].forEach(function(c){
  ctx.beginPath();ctx.moveTo(c[0]+c[2]*11,c[1]);ctx.lineTo(c[0],c[1]);
  ctx.lineTo(c[0],c[1]+c[3]*11);ctx.stroke();});
 /* vignette */
 var vg=ctx.createRadialGradient(w/2,h/2,u*.42,w/2,h/2,u*.78);
 vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.38)");
 ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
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

/* ---------- scroll reveal ---------- */
if("IntersectionObserver" in window&&!reduced){
 var io=new IntersectionObserver(function(en){
  en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}});
 },{threshold:.12});
 document.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
}else{document.querySelectorAll(".rv").forEach(function(e){e.classList.add("in")})}
})();
