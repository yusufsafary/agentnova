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
function plateGround(ctx,w,h){
 ctx.fillStyle="#f7f1df";ctx.fillRect(0,0,w,h);
}
function graticule(ctx,w,h,step,labels){
 ctx.save();ctx.strokeStyle="rgba(33,26,16,.13)";ctx.lineWidth=1;
 ctx.fillStyle="rgba(76,66,48,.75)";ctx.font="9px Mono,monospace";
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
 ctx.fillStyle="#211a10";
 for(var i=0;i<260;i++){var x=R()*w,y=R()*h;
  ctx.globalAlpha=.12+R()*.3;
  ctx.beginPath();ctx.arc(x,y,R()*.9+.35,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 /* constellation hairlines between bright stars */
 var self=this,bright=this.stars.filter(function(s){return s.cls>=2});
 ctx.strokeStyle="rgba(33,26,16,.22)";ctx.lineWidth=1;
 bright.forEach(function(s,i){var q=bright[(i+4)%bright.length];
  var p=self.pos(s),p2=self.pos(q);
  ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p2[0],p2[1]);ctx.stroke();});
 /* instrument rings + ecliptic */
 tickRing(ctx,cx,cy,unit*.335,"rgba(33,26,16,.4)",72,6);
 ctx.strokeStyle="rgba(33,26,16,.3)";
 ctx.beginPath();ctx.arc(cx,cy,unit*.235,0,7);ctx.stroke();
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-.32);
 ctx.strokeStyle="rgba(168,58,28,.5)";ctx.setLineDash([2,6]);
 ctx.beginPath();ctx.ellipse(0,0,unit*.46,unit*.2,0,0,7);ctx.stroke();
 ctx.restore();ctx.setLineDash([]);
 /* stars as engraved marks */
 this.stars.forEach(function(s){
  var p=self.pos(s),dim=self.filter>=0&&s.cls!==self.filter;
  var tw=.88+.14*Math.sin(t/900+s.phase);
  starMark(ctx,p[0],p[1],s.r*tw,s.cls,CLASSES[s.cls].color,dim?.14:1);});
 /* selected: reticle + coordinate hairlines */
 if(this.selected){
  var p=this.pos(this.selected),pr=17+2.5*Math.sin(t/340);
  ctx.strokeStyle="#a83a1c";ctx.lineWidth=1.2;
  ctx.beginPath();ctx.arc(p[0],p[1],pr,0,7);ctx.stroke();
  ctx.globalAlpha=.45;ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.moveTo(p[0],0);ctx.lineTo(p[0],h);
  ctx.moveTo(0,p[1]);ctx.lineTo(w,p[1]);ctx.stroke();
  ctx.setLineDash([]);ctx.globalAlpha=1;
  ctx.fillStyle="#a83a1c";ctx.font="9px Mono,monospace";ctx.textAlign="left";
  ctx.fillText((p[0]/w*360).toFixed(1)+"°",p[0]+5,12);
  ctx.fillText((90-p[1]/h*180).toFixed(1)+"°",4,p[1]-5);}
 /* checker star: vermilion stamp */
 if(this.user){
  var ux=this.user.x*w,uy=this.user.y*h;
  starMark(ctx,ux,uy,3.4,2,this.user.color,1);
  ctx.strokeStyle="#a83a1c";ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(ux,uy,16,0,7);ctx.stroke();
  ctx.lineWidth=.8;ctx.beginPath();ctx.arc(ux,uy,19.5,0,7);ctx.stroke();
  ctx.fillStyle="#a83a1c";ctx.font="700 9px Mono,monospace";ctx.textAlign="center";
  ctx.fillText("YOUR PREVIEW STAR",ux,uy-26);}
 /* core: engraved sun, dense burin rays */
 var pulse=1+.05*Math.sin(t/700),cr=unit*.052;
 ctx.save();ctx.strokeStyle="#211a10";ctx.lineWidth=1;
 for(var k=0;k<72;k++){var a=k/72*Math.PI*2;
  var L=cr*(k%6===0?2.5:(k%2?1.45:1.9))*pulse;
  ctx.globalAlpha=k%6===0?.85:.5;
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a)*cr*.72,cy+Math.sin(a)*cr*.72);
  ctx.lineTo(cx+Math.cos(a)*L,cy+Math.sin(a)*L);ctx.stroke();}
 ctx.restore();ctx.globalAlpha=1;
 ctx.fillStyle="#f7f1df";ctx.beginPath();ctx.arc(cx,cy,cr*.72,0,7);ctx.fill();
 ctx.strokeStyle="#211a10";ctx.lineWidth=1.4;
 ctx.beginPath();ctx.arc(cx,cy,cr*.72,0,7);ctx.stroke();
 ctx.lineWidth=.8;ctx.beginPath();ctx.arc(cx,cy,cr*.5,0,7);ctx.stroke();
 ctx.fillStyle="#a83a1c";ctx.beginPath();ctx.arc(cx,cy,cr*.16,0,7);ctx.fill();
 /* cycle progress arc on inner ring */
 if(this.offset===0){
  var frac=cycleAt(0).frac;
  ctx.strokeStyle="#a83a1c";ctx.lineWidth=2.4;ctx.lineCap="butt";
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
  tickRing(ctx,w/2,h*.46,Math.min(w,h)*.36,"rgba(33,26,16,.4)",72,6);
  makeStars(no).forEach(function(st){
   starMark(ctx,(.05+st.x*.9)*w,(.06+st.y*.88)*h,st.r*1.2,st.cls,CLASSES[st.cls].color,1)});
  starMark(ctx,w/2,h*.46,5,3,"#9a7414",1);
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

/* ---------- class plates: engraved supernovae, distinct per class ---------- */
function burinRays(ctx,cx,cy,R,count,r0,r1,color,alpha,asym){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;
 for(var i=0;i<count;i++){
  var a=i/count*Math.PI*2+(R()-.5)*.05;
  var reach=r0+(r1-r0)*Math.pow(R(),1.6);
  if(asym)reach*= .32+1.18*Math.pow(Math.max(0,Math.cos(a-asym.a)),1.4)*(asym.k||1);
  ctx.globalAlpha=alpha*(.35+.65*R());
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a)*r0*.35,cy+Math.sin(a)*r0*.35);
  ctx.lineTo(cx+Math.cos(a)*reach,cy+Math.sin(a)*reach);ctx.stroke();}
 ctx.restore();ctx.globalAlpha=1;
}
function stipple(ctx,cx,cy,R,count,rMin,rMax,color,alpha,flatten){
 ctx.save();ctx.fillStyle=color;
 for(var i=0;i<count;i++){
  var a=R()*Math.PI*2,d=rMin+Math.pow(R(),.6)*(rMax-rMin);
  ctx.globalAlpha=alpha*(.25+.75*R());
  ctx.beginPath();
  ctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*(flatten||1),R()*1.1+.4,0,7);ctx.fill();}
 ctx.restore();ctx.globalAlpha=1;
}
function shellArcs(ctx,cx,cy,R,count,rBase,color){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;
 for(var i=0;i<count;i++){
  var r=rBase*(.72+R()*.55),a0=R()*Math.PI*2,len=.5+R()*1.7;
  ctx.globalAlpha=.3+.55*R();
  ctx.beginPath();ctx.arc(cx+(R()-.5)*14,cy+(R()-.5)*14,r,a0,a0+len);ctx.stroke();}
 ctx.restore();ctx.globalAlpha=1;
}
function plateFrame(ctx,w,h){
 ctx.strokeStyle="#211a10";ctx.lineWidth=1.4;ctx.strokeRect(7.5,7.5,w-15,h-15);
 ctx.lineWidth=.7;ctx.strokeRect(12.5,12.5,w-25,h-25);
 ctx.strokeStyle="rgba(33,26,16,.65)";
 [[22,22],[w-22,22],[22,h-22],[w-22,h-22]].forEach(function(c){
  ctx.beginPath();ctx.moveTo(c[0]-6,c[1]);ctx.lineTo(c[0]+6,c[1]);
  ctx.moveTo(c[0],c[1]-6);ctx.lineTo(c[0],c[1]+6);ctx.stroke();});
}
function drawPlate(cv){
 var cls=+cv.dataset.class,seed=+cv.dataset.seed;
 var dpr=Math.min(devicePixelRatio||1,1.75);
 var w=cv.clientWidth||300,h=cv.clientHeight||w;
 if(!w)return;
 cv.width=w*dpr;cv.height=h*dpr;
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 var R=rng(seed*7919+cls*104729),cx=w/2,cy=h/2,u=Math.min(w,h);
 var ink="#211a10",color=CLASSES[cls].color;
 plateGround(ctx,w,h);
 /* aged plate tone, off-center */
 var g=ctx.createRadialGradient(cx-u*.2,cy-u*.25,0,cx,cy,u*.75);
 g.addColorStop(0,"rgba(154,116,20,.10)");g.addColorStop(1,"rgba(33,26,16,.05)");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 stipple(ctx,cx,cy,R,150,u*.05,u*.52,ink,.4);
 if(cls===0){ /* FAINT: sparse first light, one instrument ring, much paper */
  tickRing(ctx,cx,cy,u*.34,"rgba(70,88,106,.55)",60,5);
  burinRays(ctx,cx,cy,R,90,u*.07,u*.3,color,.75);
  stipple(ctx,cx,cy,R,220,u*.1,u*.36,color,.5);
  ctx.strokeStyle=color;ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(cx,cy,u*.085,0,7);ctx.stroke();
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(cx,cy,u*.02,0,7);ctx.fill();
 }else if(cls===1){ /* RADIANT: asymmetric ray fan, twin rings, stippled halo */
  tickRing(ctx,cx,cy,u*.4,"rgba(92,107,36,.5)",72,6);
  ctx.strokeStyle="rgba(33,26,16,.35)";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(cx,cy,u*.3,0,7);ctx.stroke();
  burinRays(ctx,cx,cy,R,240,u*.06,u*.42,color,.8,{a:-.7,k:.9});
  burinRays(ctx,cx,cy,R,120,u*.05,u*.26,ink,.45);
  stipple(ctx,cx,cy,R,520,u*.12,u*.44,color,.55,.92);
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(cx,cy,u*.032,0,7);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=1.2;
  ctx.beginPath();ctx.arc(cx,cy,u*.06,0,7);ctx.stroke();
 }else if(cls===2){ /* SUPERNOVA: broken shell arcs, cross-hatched ejecta, off-center core */
  var ox=cx-u*.045,oy=cy+u*.03;
  shellArcs(ctx,ox,oy,R,46,u*.34,color);
  shellArcs(ctx,ox,oy,R,30,u*.24,ink);
  burinRays(ctx,ox,oy,R,340,u*.05,u*.47,color,.85,{a:.5,k:1.1});
  burinRays(ctx,ox,oy,R,180,u*.04,u*.3,ink,.5);
  stipple(ctx,ox,oy,R,900,u*.14,u*.5,color,.6,.9);
  stipple(ctx,ox,oy,R,420,u*.2,u*.52,ink,.45,.9);
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;
  for(var i=0;i<26;i++){var a=R()*Math.PI*2,d=u*(.3+R()*.16);
   var x=ox+Math.cos(a)*d,y=oy+Math.sin(a)*d*.92;
   ctx.globalAlpha=.35+.5*R();
   ctx.beginPath();ctx.moveTo(x-7,y+5);ctx.lineTo(x+7,y-5);
   ctx.moveTo(x-7,y-5);ctx.lineTo(x+7,y+5);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
  ctx.fillStyle="#f7f1df";ctx.beginPath();ctx.arc(ox,oy,u*.055,0,7);ctx.fill();
  ctx.strokeStyle=ink;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(ox,oy,u*.055,0,7);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(ox,oy,u*.026,0,7);ctx.fill();
 }else{ /* SINGULARITY: eccentric warped rings, eclipse core, engraved beam */
  for(var k=0;k<7;k++){
   ctx.save();ctx.translate(cx+(k-3)*u*.012,cy);
   ctx.strokeStyle=k%2?"rgba(154,116,20,.75)":"rgba(33,26,16,.55)";ctx.lineWidth=1;
   ctx.beginPath();
   ctx.ellipse(0,0,u*(.13+k*.045),u*(.13+k*.045)*(.62+k*.045),-.18,0,7);ctx.stroke();
   ctx.restore();}
  tickRing(ctx,cx,cy,u*.45,"rgba(33,26,16,.45)",90,9);
  /* beam: column of horizontal ticks, tapering */
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;
  for(var j=0;j<44;j++){
   var yy=cy-u*.44+j*(u*.88/44),half=u*.05*(1-Math.abs(j-21.5)/26);
   ctx.globalAlpha=.25+.6*(1-Math.abs(j-21.5)/22);
   ctx.beginPath();ctx.moveTo(cx-half,yy);ctx.lineTo(cx+half,yy);ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
  burinRays(ctx,cx,cy,R,160,u*.08,u*.3,ink,.5);
  stipple(ctx,cx,cy,R,380,u*.16,u*.46,color,.5,.8);
  /* eclipse core */
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(cx,cy,u*.085,0,7);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(cx,cy,u*.1,0,7);ctx.stroke();
  ctx.lineWidth=.8;ctx.beginPath();ctx.arc(cx,cy,u*.125,0,7);ctx.stroke();
 }
 plateFrame(ctx,w,h);
}
document.querySelectorAll("canvas.mini,canvas.plate").forEach(drawPlate);

/* ---------- scroll reveal ---------- */
if("IntersectionObserver" in window&&!reduced){
 var io=new IntersectionObserver(function(en){
  en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}});
 },{threshold:.12});
 document.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
}else{document.querySelectorAll(".rv").forEach(function(e){e.classList.add("in")})}
})();
