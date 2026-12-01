"use strict";
const ink="#13151f",violet="#b4a1ff",amber="#ffb57e",aqua="#92eccd",grid="#333845";
const TAU=Math.PI*2;
function hash(s){return [...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);}
function painter(canvas,w,h){
 const dpr=Math.min(window.devicePixelRatio||1,2),width=Math.max(1,Math.round(canvas.clientWidth*dpr));
 const height=Math.round(width*h/w);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 const c=canvas.getContext("2d");c.setTransform(width/w,0,0,height/h,0,0);c.globalAlpha=1;c.lineCap="round";c.lineJoin="round";
 function rect(x,y,W,H,color,r=0){c.fillStyle=color;if(r){c.beginPath();c.roundRect(x,y,W,H,r);c.fill();}else c.fillRect(x,y,W,H);}
 function line(x,y,X,Y,color,size=1){c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();}
 function ring(x,y,r,col,width=1,start=0,end=TAU){c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 function poly(pts,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();}
 function label(s,x,y,size,col,align="left",limit=999){c.fillStyle=col;c.font="600 "+size+"px Consolas, monospace";c.textAlign=align;c.fillText(s,x,y,limit);}
 return {c,rect,line,dot,ring,poly,label,w,h};
}
function osc(p,x,y,w,t,col,id,amp=16,phase=0){
 const {c}=p;c.beginPath();for(let dx=0;dx<=w;dx+=2){const v=dx/w;
 const k=1+id%3;const peak=Math.exp(-Math.pow((v-.49-phase)*4.8,2));const wave=Math.sin(v*TAU*(k+1)-t*2.9)*(.14+.86*peak)+.17*Math.sin(v*TAU*6+t*2)*peak;
 const Y=y-wave*amp;if(dx===0)c.moveTo(x,Y);else c.lineTo(x+dx,Y);}
 c.strokeStyle=col;c.lineWidth=4;c.globalAlpha=.19;c.stroke();c.lineWidth=1.9;c.globalAlpha=1;c.stroke();
}
function rigArt(canvas,t){
 const P=painter(canvas,660,470),{c,rect,line,dot,ring,poly,label}=P;
 c.clearRect(0,0,660,470);
 // Project the comparator onto an affine plane. The top and side share its corners.
 const glow=c.createRadialGradient(344,223,10,330,228,315);glow.addColorStop(0,"#6c538c60");glow.addColorStop(1,"#25223000");rect(0,0,660,470,glow);
 for(let i=0;i<10;i++){line(20+i*63,458,174+i*54,330,"#56566557");line(0,332+i*14,660,332+i*14,"#56566539");}
 const dy=Math.sin(t*.65)*2;c.save();c.translate(13,20+dy);c.transform(1,.083,-.13,.97,0,0);
 poly([[69,90],[141,45],[582,45],[527,90]],"#cac8c3");poly([[527,90],[582,45],[582,303],[527,350]],"#686571");rect(69,90,459,260,"#9b98a0",8);rect(75,96,446,248,"#c6c4c2",5);
 // Vent slots along the top surface.
 for(let n=0;n<22;n++)line(174+n*12,65,156+n*12,78,"#706d76",3);
 for(let n=0;n<12;n++)line(540,129+n*11,567,108+n*11,"#454650",3);
 [[84,105],[510,105],[84,334],[510,334]].forEach(([x,y])=>{dot(x,y,3,"#686871");line(x-1.5,y+1.5,x+1.5,y-1.5,"#363743");});
 rect(93,116,294,197,"#666873",9);rect(98,121,284,185,"#303341",7);rect(105,129,270,168,"#16232c",10);
 for(let x=113;x<372;x+=14)line(x,136,x,289,"#3c555549");for(let y=143;y<294;y+=14)line(111,y,369,y,"#3c555566");
 label("A / B   DIFFERENTIAL",118,151,10,"#b9c6bc");osc(P,118,198,241,t,violet,1,27);osc(P,118,238,241,t*.89,amber,4,24,.1);
 let head=118+((t*.12)%1)*235;rect(head,157,2,112,"#c3e4d773");for(let j=0;j<22;j++)rect(119+j*10,278,6,2+(j%4===0?3:0),"#789c93");
 label("AF–02",406,127,16,"#424351");label("TRACE MIXER",405,142,9,"#484b55");
 function knob(x,y,r,col,angle){dot(x+2,y+3,r+2,"#7a7981");dot(x,y,r,"#4c4e5c");dot(x,y,r-4,"#5e6171");for(let k=0;k<18;k++){const a=k*TAU/18;line(x+(r-3)*Math.cos(a),y+(r-3)*Math.sin(a),x+(r-1)*Math.cos(a),y+(r-1)*Math.sin(a),"#a2a1aa");}line(x+(r*.53)*Math.cos(angle),y+(r*.53)*Math.sin(angle),x+(r-2)*Math.cos(angle),y+(r-2)*Math.sin(angle),col,3);}
 knob(452,190,30,"#ffc291",-1.2+Math.sin(t*.6)*.62);knob(424,253,15,"#ddc5ff",-2.4+t*.13);knob(477,253,15,"#ffe2a3",-.4+Math.sin(t*.53));
 for(let n=0;n<8;n++){rect(407+n*11,294,8,13,n<(4+Math.sin(t*1.8)*3)?(n>5?amber:aqua):"#8b8f92",2);}
 label("DUAL CHANNEL COMPARATOR",103,328,10,"#464b55");rect(96,349,36,8,"#393c46",2);rect(459,349,36,8,"#393c46",2);
 // Two patch cords carry moving pulses.
 [[408,310,violet,0],[484,310,amber,.46]].forEach(([x,y,col,offset])=>{dot(x,y,6,"#444753");dot(x,y,3,col);c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+3,y+90,x+97,y+90,x+109,y+24);c.lineWidth=5;c.strokeStyle=col;c.stroke();let u=(t*.38+offset)%1,z=1-u;dot(z*z*z*x+3*z*z*u*(x+3)+3*z*u*u*(x+97)+u*u*u*(x+109),z*z*z*y+3*z*z*u*(y+90)+3*z*u*u*(y+90)+u*u*u*(y+24),3,"#fff1db");});
 c.restore();
}
function glyph(p,kind,x,y,col,t){
 const {c,rect,line,dot,ring,poly}=p;c.save();c.translate(x,y);rect(-23,-22,46,44,"#2c303d",7);
 if(kind==="clock"){ring(0,0,12,col,2);line(0,0,7*Math.cos(t*.9),7*Math.sin(t*.9),col,2);line(0,0,0,-8,col,2);}
 else if(kind==="server"||kind==="switch"){for(let k=0;k<2;k++){rect(-15,-11+13*k,30,10,"#63707a",2);rect(-11,-7+13*k,12,2,col);dot(10,-6+13*k,2,Math.sin(t*3+k)>0?col:"#3a4150");}}
 else if(kind==="gate"){for(let k=0;k<3;k++)for(let j=0;j<3;j++)rect(-15+j*10+(k%2?2:0),-12+k*9,8,7,col,1);}
 else if(kind==="cert"||kind==="file"){rect(-10,-14,21,27,col,2);for(let k=0;k<3;k++)rect(-6,-8+k*5,12-k*2,2,ink);if(kind==="cert")dot(7,9,5,"#f6ae72");}
 else if(kind==="dns"||kind==="scope"){ring(0,0,14,col,1.5);ring(0,0,8,col);line(0,0,12*Math.cos(t*2),12*Math.sin(t*2),col,2);dot(-4,-5,2,col);}
 else if(kind==="chip"){rect(-10,-10,21,21,col,3);rect(-5,-5,11,11,ink);for(let k=0;k<4;k++){line(-15,-8+k*5,-10,-8+k*5,col);line(11,-8+k*5,15,-8+k*5,col);}}
 else {rect(-14,-9,28,18,col,2);line(-13,-8,0,2,ink,2);line(0,2,13,-8,ink,2);}
 c.restore();
}
function token(p,x,y,color,size=5){p.dot(x,y,size+5,color+"30");p.dot(x,y,size,color);p.dot(x-1,y-1,1.5,"#fff9e5");}
function comparator(canvas,cs,b,frame,t,mode,burst){
 const mobile=canvas.clientWidth<500,w=mobile?460:720,h=mobile?260:270,P=painter(canvas,w,h),{c,rect,line,label,dot,ring}=P;
 rect(0,0,w,h,ink);for(let x=10;x<w;x+=14)for(let y=8;y<h;y+=14)dot(x,y,.75,"#4c4b59");
 const tracks=[cs.a,b],start=mobile?47:65,end=w-45,pad=(end-start)/3,play=(t*.85)%1;
 const different=cs.a.frames[frame]!==b.frames[frame];
 if(mode==="path"){
  tracks.forEach((tr,lane)=>{const col=lane?amber:violet,y=lane?180:74;
   label(lane?"B":"A",14,y+5,16,col);
   for(let k=0;k<3;k++){let x=start+k*pad;line(x+23,y,x+pad-23,y,"#535768",2);if(k===Math.min(2,frame)){
     const v=tr.frames[frame],reverse=/syn\/ack/i.test(cs.columns[frame]);
     const missing=/absent|incomplete|filtered|timeout|untested|unavailable|unloaded/i.test(v);
     const travel=missing?Math.min(.58,play):play, q=reverse?1-travel:travel,px=x+24+q*(pad-48);
     if(!missing||play<.65){for(let n=3;n>0;n--)dot(px+(reverse?1:-1)*n*4,y,3-n*.45,col+"68");token(P,px,y,col,4);}
     if(missing&&play>.54){const spread=(play-.54)*23;ring(px,y,6+spread,col+"80",1);line(px-3,y-3,px+3,y+3,col,1.8);line(px+3,y-3,px-3,y+3,col,1.8);}
    }}
   tr.frames.forEach((v,k)=>{const x=start+k*pad,active=k===frame;glyph(P,cs.icons[k],x,y,active?col:"#9da1b0",t+k);
    if(active)ring(x,y,29+(t%1)*4,col+"88",1);label(v,x,y+43,mobile?13:14,active?"#fff8e8":"#b4b6be","center",pad-4);});
  });
 }else if(mode==="scope"){
  const x=mobile?26:40,y=123,W=w-2*x;rect(x,39,W,164,"#17242b",5);
  for(let i=0;i<=12;i++)line(x+W*i/12,42,x+W*i/12,199,"#37464c");for(let k=0;k<6;k++)line(x,54+k*26,x+W,54+k*26,"#37464c");
  tracks.forEach((tr,lane)=>{const id=hash(tr.frames[frame]),col=lane?amber:violet;const off=(id%9-4)*.012;
   osc(P,x+6,y+(lane?4:-4),W-12,t,col,id,30+id%20,off);label((lane?"B  ":"A  ")+tr.frames[frame],x+9,lane?185:62,15,col,"left",W-20);});
  const X=x+play*W;line(X,41,X,200,"#e9eed3aa");label(different?"VALUES DIFFER":"VALUES MATCH",w/2,230,15,different?amber:aqua,"center");
 }else{
  tracks.forEach((tr,lane)=>{const col=lane?amber:violet,y=lane?156:54;
   tr.frames.forEach((v,k)=>{const width=(w-32)/4,x=16+k*width,active=k===frame;rect(x+2,y,width-6,68,active?"#3b3b4b":"#252a35",4);
    for(let l=0;l<4;l++)rect(x+8+l*(width-20)/4,y+3,5,3,"#686978");
    label((lane?"B":"A")+" / 0"+(k+1),x+10,y+26,12,col);label(v,x+width/2,y+50,14,"#f0efe5","center",width-13);
    if(active)rect(x+2,y+65,(width-6)*play,3,col);
   });
  });
 }
 if(mode!=="scope"){const labelY=mode==="film"?29:22;label("ALIGNED EVIDENCE   /   "+cs.columns[frame].toUpperCase(),w/2,labelY,12,"#d4d0de","center",w-15);}
 if(burst>0){const progress=1-burst,xc=w*.52,yc=h*.5;for(let k=0;k<28;k++){const a=k*TAU/28,dx=Math.cos(a)*(25+95*progress),dy=Math.sin(a)*(12+60*progress);c.globalAlpha=burst;line(xc+dx,yc+dy,xc+dx*1.1,yc+dy*1.1,k%2?amber:violet,2);}c.globalAlpha=1;}
}

// Each experiment uses its own instrument so the animated response follows the control.
function meterDraw(canvas,i,k,t){
 const p=painter(canvas,450,132),{c,rect,line,dot,label,ring}=p,phase=(t*.7)%1;
 rect(0,0,450,132,"#191c27");for(let x=10;x<450;x+=12)for(let y=8;y<130;y+=12)dot(x,y,.65,"#4c4c5b");
 function led(x,y,on){dot(x,y,8,on?aqua:amber);ring(x,y,11+(on?phase:1-phase)*2,on?aqua+"78":amber+"78");}
 if(i===0){["22","80","443"].forEach((port,n)=>{const x=82+n*142;rect(x-38,24,76,75,"#303542",8);glyph(p,"server",x,58,k===0&&n===0?"#757888":violet,t);label(port,x,94,14,"#f6f0e4","center");});label(["omitted / open / open","closed / open / open","filtered / filtered / open"][k],225,120,13,amber,"center");}
 if(i===1){const size=[96,900,2140][k];label("DNS ANSWER BYTES",20,28,13,aqua);rect(20,53,410,15,"#424754",3);rect(20,53,410*size/2400,15,size>1232?amber:violet,3);
 const x=20+410*1232/2400;line(x,42,x,82,"#f7f4e6",2);label("1232 limit",x,99,13,"#f5efdf","center");token(p,20+phase*410*size/2400,60,"#ffe9be",3);label(size+" bytes",20,119,14,amber);}
 if(i===2){const segments=[[0,1],[6,8]],stamp=[.02,3,7][k],x=z=>40+z*42;line(40,70,413,70,"#666c7a",3);segments.forEach(([a,b],n)=>rect(x(a),57,x(b)-x(a),24,n?amber:violet,3));
 line(x(stamp),39,x(stamp),92,aqua,2);ring(x(stamp),70,9+phase*9,aqua+"99");label("11:02",42,111,15,violet);label("11:10",382,111,15,amber,"center");label("Outside port 62017",225,25,16,"#efefdb","center");}
 if(i===3){const names=["default binding","maps binding"];glyph(p,"cert",75,68,aqua,t);names.forEach((s,n)=>{const y=38+n*55;line(102,68,300,y,n===k?amber:"#484954",n===k?3:1);if(n===k)token(p,102+198*phase,68+(y-68)*phase,amber);label(s,310,y+5,13,n===k?amber:"#a1a0af");});}
 if(i===4){[k===0?"AtlasWeb 4.2":k===1?"r7":"node A",k===0?"AtlasWeb 4.2":k===1?"r5":"node B"].forEach((s,n)=>{const x=120+n*211;rect(x-80,34,160,64,"#323747",5);label(n?"NODE B":"NODE A",x,60,13,n?amber:violet,"center");label(s,x,85,18,"#fff6df","center");line(x-68+phase*136,35,x-68+phase*136,94,"#dce5cf55");});}
 if(i===5){const counts=[[3,3],[0,3],[0,0]][k];counts.forEach((v,n)=>{const y=42+50*n;label(n?"SERVER TAP":"CLIENT TAP",20,y+5,15,n?amber:violet);line(137,y,411,y,"#555b66");for(let z=0;z<v;z++)token(p,147+((phase+z/3)%1)*242,y,n?amber:violet);label(v,424,y+5,15,"#eee9e1");});}
 if(i===6){const count=[3,5,6,10][k];for(let j=0;j<10;j++){const x=25+j*40,admitted=j<count,col=admitted?(j===5?amber:aqua):"#484955";rect(x,42,32,45,col,3);label(j===5?"×":"✓",x+16,71,22,admitted?ink:"#c0bbc4","center");label(String(j+1),x+16,109,13,"#d5d1df","center");}line(25+phase*(40*count-8),31,25+phase*(40*count-8),91,violet,2);}
 if(i===7){const colors=Array(3).fill(violet).concat(Array(6).fill(aqua),Array(3).fill(amber));for(let j=0;j<12;j++){const active=k===2||(k===0?j<3:j>=3),x=28+j*33;rect(x,55,25,33,active?colors[j]:"#464751",3);if(active)rect(x,55+phase*28,25,2,"#efece2");}label("3 explicit  /  6 closed  /  3 filtered",225,33,15,"#eee9e4","center");label("Counted: "+[3,9,12][k],225,116,15,amber,"center");}
 if(i===8){glyph(p,k?"chip":"file",66,70,k?aqua:violet,t);line(95,70,257,70,"#777789",2);token(p,95+phase*161,70,k?aqua:violet);rect(262,39,154,62,"#303542",5);label(k?"probed":"table",337,64,16,"#fff2d8","center");label("conf = "+(k?10:3),337,89,15,k?aqua:violet,"center");}
 if(i===9){["IPv4","IPv6"].forEach((s,n)=>{const x=45+n*213;label(s,x,40,16,n?amber:violet);line(x,68,x+145,68,"#56606a",3);token(p,x+phase*132,68,n?amber:violet,4);led(x+149,68,!(k===2&&n));label(k===0?"TCP accepted":k===1?"HTTP 200":n?"Edition 47":"Edition 48",x,105,15,"#fff2d8");});}
}