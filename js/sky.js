(function(){
"use strict";
function cycleInfo(){
 var now=new Date(),ms=now.getTime(),span=4*3600*1000;
 var start=Math.floor(ms/span)*span,remain=start+span-ms;
 var epoch=Date.UTC(2026,10,13);
 var no=Math.floor((start-epoch)/span)+1;
 return {no:no,remain:remain,frac:1-remain/span,now:now};
}
function pad(n){return String(n).padStart(2,"0")}
function tick(){
 var c=cycleInfo(),s=Math.floor(c.remain/1000);
 var cd=pad(Math.floor(s/3600))+":"+pad(Math.floor(s%3600/60))+":"+pad(s%60);
 document.querySelectorAll("[data-cycle]").forEach(function(e){e.textContent=c.no});
 document.querySelectorAll("[data-countdown]").forEach(function(e){e.textContent=cd});
 document.querySelectorAll("[data-clock]").forEach(function(e){e.textContent=pad(c.now.getUTCHours())+":"+pad(c.now.getUTCMinutes())+":"+pad(c.now.getUTCSeconds())});
 document.querySelectorAll("[data-progress]").forEach(function(e){e.style.width=(c.frac*100).toFixed(2)+"%"});
}
tick();setInterval(tick,1000);

function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function star(ctx,x,y,r,color,glow){
 ctx.save();ctx.globalCompositeOperation="lighter";
 var g=ctx.createRadialGradient(x,y,0,x,y,r*7);
 g.addColorStop(0,color);g.addColorStop(.25,color+"55");g.addColorStop(1,"transparent");
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*7,0,7);ctx.fill();
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 if(glow){ctx.strokeStyle=color;ctx.globalAlpha=.75;ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x-r*6,y);ctx.lineTo(x+r*6,y);ctx.moveTo(x,y-r*6);ctx.lineTo(x,y+r*6);ctx.stroke();}
 ctx.restore();
}
function drawSky(cv,t){
 var dpr=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;
 if(cv.width!==w*dpr){cv.width=w*dpr;cv.height=h*dpr}
 var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,w,h);
 var c=cycleInfo(),R=rng(9000+c.no),cx=w/2,cy=h*0.46;
 // nebula clouds
 [[cx-w*.28,cy-h*.18,w*.34,"#ff4fd8"],[cx+w*.3,cy+h*.14,w*.38,"#5a3dff"],[cx+w*.05,cy-h*.3,w*.3,"#123a8f"]].forEach(function(n){
  var g=ctx.createRadialGradient(n[0],n[1],0,n[0],n[1],n[2]);
  g.addColorStop(0,n[3]+"30");g.addColorStop(1,"transparent");
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);});
 // background stars
 for(var i=0;i<340;i++){var x=R()*w,y=R()*h,r=R()*1.3+.3,tw=.45+.55*Math.abs(Math.sin(t/900+i));
  ctx.globalAlpha=tw*(.35+R()*.65);ctx.fillStyle=R()>.9?"#c8ff1e":(R()>.82?"#ffb3ec":"#e9e4ff");
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 // constellation web
 var pts=[];for(var j=0;j<26;j++){var a=R()*Math.PI*2,d=(.16+R()*.36)*Math.min(w,h)*1.35;
  pts.push([cx+Math.cos(a)*d*1.25,cy+Math.sin(a)*d*.72]);}
 ctx.strokeStyle="#8f7bff38";ctx.lineWidth=1;
 pts.forEach(function(p,i){var q=pts[(i+5)%pts.length];ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();});
 // orbit rings
 [.20,.30,.42].forEach(function(f,i){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.32+i*.14);
  ctx.strokeStyle=i===1?"#c8ff1e66":"#8f7bff44";ctx.setLineDash(i===2?[3,7]:[]);
  ctx.beginPath();ctx.ellipse(0,0,Math.min(w,h)*f*1.55,Math.min(w,h)*f*.82,0,0,7);ctx.stroke();ctx.restore();});
 // shockwave rings from core, phase by cycle progress
 for(var k=0;k<3;k++){var ph=((t/5200)+k/3)%1,rr=ph*Math.min(w,h)*.52;
  ctx.strokeStyle="rgba(255,79,216,"+(0.30*(1-ph)).toFixed(3)+")";ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(cx,cy,rr*1.3,rr*.78,-.2,0,7);ctx.stroke();}
 // class stars on orbits
 var cols=["#6ea8ff","#c8ff1e","#ff4fd8","#ffc21e"];
 pts.forEach(function(p,i){star(ctx,p[0],p[1],i%9===0?2.6:1.5,cols[i%4],i%9===0);});
 // orbiting satellite star
 var sa=t/2600,sx=cx+Math.cos(sa)*Math.min(w,h)*.465,sy=cy+Math.sin(sa)*Math.min(w,h)*.246;
 star(ctx,sx,sy,2.4,"#c8ff1e",true);
 // gold core with beam
 var pulse=1+.10*Math.sin(t/620);
 var beam=ctx.createLinearGradient(cx,cy-Math.min(w,h)*.46,cx,cy+Math.min(w,h)*.46);
 beam.addColorStop(0,"transparent");beam.addColorStop(.5,"#ffc21e88");beam.addColorStop(1,"transparent");
 ctx.fillStyle=beam;ctx.fillRect(cx-2.5,cy-Math.min(w,h)*.46,5,Math.min(w,h)*.92);
 star(ctx,cx,cy,7*pulse,"#ffc21e",true);
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(cx,cy,3.4*pulse,0,7);ctx.fill();
 // progress arc
 ctx.strokeStyle="#c8ff1e";ctx.lineWidth=3;ctx.lineCap="round";
 ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.135,-Math.PI/2,-Math.PI/2+c.frac*Math.PI*2);ctx.stroke();
 ctx.strokeStyle="#ffffff22";ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.135,0,7);ctx.stroke();
}
var sky=document.getElementById("skyCanvas");
if(sky){var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced){drawSky(sky,1200)}else{(function loop(t){drawSky(sky,t||0);requestAnimationFrame(loop)})(0)}}

function hex(h){var c=document.createElement("canvas").getContext("2d");c.fillStyle="hsl("+h+",100%,70%)";return c.fillStyle}
document.querySelectorAll("canvas.mini").forEach(function(cv){
 var dpr=Math.min(devicePixelRatio||1,2),w=cv.clientWidth||300,h=190;
 cv.width=w*dpr;cv.height=h*dpr;var ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 var R=rng(+cv.dataset.seed*7919),hue=+cv.dataset.hue,cx=w/2,cy=h/2;
 var g=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.62);
 g.addColorStop(0,"hsla("+hue+",100%,62%,.34)");g.addColorStop(1,"transparent");
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(var i=0;i<130;i++){ctx.globalAlpha=.3+R()*.7;ctx.fillStyle=R()>.85?"hsl("+hue+",100%,78%)":"#e9e4ff";
  ctx.beginPath();ctx.arc(R()*w,R()*h,R()*1.4+.3,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 for(var k=0;k<4;k++){ctx.strokeStyle="hsla("+hue+",100%,70%,"+(.55-k*.11)+")";ctx.lineWidth=1.6;
  ctx.beginPath();ctx.ellipse(cx,cy,26+k*22,(26+k*22)*.62,-.35,0,7);ctx.stroke();}
 for(var s2=0;s2<22;s2++){var a=R()*Math.PI*2,d=18+R()*74;
  star(ctx,cx+Math.cos(a)*d*1.25,cy+Math.sin(a)*d*.7,1.3,hex(hue),s2%7===0);}
 star(ctx,cx,cy,5.5,hex(hue),true);
});
})();
