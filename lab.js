"use strict";
const $=id=>document.getElementById(id),safe=s=>String(s??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
const key="echo-ridge-afterimage-v1",limit=cases.length*stageNames.length,preference=matchMedia("(prefers-reduced-motion: reduce)");
function fresh(){return {done:0,files:{},motion:!preference.matches};}
function load(){try{const s=JSON.parse(localStorage.getItem(key));if(s&&Number.isInteger(s.done)&&s.done>=0&&s.done<=limit&&s.files&&typeof s.files==="object")return {...fresh(),...s};}catch{}return fresh();}
const state=load();
let meterClock=0; let view="library",pos=0,frame=0,mode="path",playing=true,rate=1,clock=0,phase=0,burst=0,last=0,raf=0,canSave=true;
const ci=()=>Math.floor(pos/6),step=()=>pos%6,cs=()=>cases[ci()],file=()=>state.files[ci()] ||= {},exp=()=>instruments[ci()],signed=()=>pos<state.done;
const tapeB=()=>cs().b[file().b]||{id:"—",frames:Array(4).fill("unloaded")};
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{canSave=false;$("count").title="Browser storage unavailable. Keep this tab open.";}}
const button=(label,attr,on,disabled=false)=>'<button '+attr+' aria-pressed="'+on+'" class="'+(on?"selected":"")+'" '+(disabled?"disabled":"")+'>'+safe(label)+'</button>';
function library(){
 view="library";$("workspace").hidden=$("graduate").hidden=true;$("landing").hidden=false;
 $("begin").textContent=state.done===limit?"View completed casebook":state.done?"Resume investigation":"Open the comparator";
 $("count").textContent=Math.floor(state.done/6)+" / "+cases.length+" reels filed";
 $("reels").innerHTML=cases.map((c,i)=>{const filed=state.done>=(i+1)*6,available=state.done>=i*6;
 return '<button class="reel" data-case="'+i+'" '+(available?"":"disabled")+'><span class="spool" style="--accent:'+c.color+'"><i></i><i></i></span><span><small>'+safe(c.tag)+'</small><strong>'+safe(c.title)+'</strong></span><b>'+(filed?"Filed":available?"Open":"Locked")+'</b></button>';
 }).join("");window.scrollTo(0,0);refresh();
}
function graduate(){view="graduate";$("workspace").hidden=$("landing").hidden=true;$("graduate").hidden=false;refresh();$("name").focus();}
function run(posWanted){
 pos=Math.max(0,Math.min(posWanted,state.done,limit-1));const c=cs(),j=step();
 view="workspace";$("workspace").hidden=false;$("graduate").hidden=$("landing").hidden=true;
 $("where").textContent="Reel "+c.mark+" / "+cases.length;$("back").hidden=pos===0;
 $("genre").textContent=c.tag;$("case-title").textContent=c.title;$("brief").textContent=c.brief;
 $("sources").innerHTML=[c.a,...c.b].map(tr=>[tr.id,tr.title,tr.setup+"\n"+tr.raw]).concat(c.extra).map(([id,title,raw])=>'<details><summary><b>'+safe(id)+'</b> '+safe(title)+'</summary><pre>'+safe(raw)+'</pre></details>').join("");
 const labels=["Build the comparison","Locate the first difference",exp().name,c.measure[0],c.cite[0],"What will you hand over?"];
 $("title").textContent=labels[j];$("step").textContent="0"+(j+1)+" / 06   ·   "+stageNames[j];$("rail").innerHTML=stageNames.map((_,i)=>'<i class="'+(i<=j?"filled":"")+'"></i>').join("");
 $("directions").textContent=[c.task,"Click one of the four frame labels to freeze both tapes. Mark the first field whose recorded value differs.",exp().goal,"Use the paired captures and source drawer. Enter the requested value.","Choose exactly two original sources. Click a selected source again to release it.","Choose the finding the evidence supports and a proportionate follow-up."][j];
 $("hint").textContent=[c.teach,"Compare the values on A and B from left to right in Filmstrip view. Ignore the capture ID.",exp().hint,c.measure[2],"Identify the direct source for each part of the question. A dashboard caption can omit the underlying measurement.",c.teach][j];
 $("clue").open=false;$("feedback").className="";$("feedback").textContent="";
 $("next").hidden=!signed();$("check").hidden=signed();$("check").textContent=["Lock comparison","Check marked frame","Verify trials","Check measurement","Check citations","Sign case file"][j];
 $("next").textContent=pos===limit-1?"Open certificate":j===5?"Open next reel":"Continue";
 frame=j===1&&file().pin!==undefined?file().pin:0;mode=["path","film","scope","scope","film","path"][j];playing=state.motion;phase=0;burst=0;
 activity();sync();if(signed())feedback(success(),true);refresh();$("case-title").focus({preventScroll:true});window.scrollTo(0,0);
}
function activity(){
 const c=cs(),d=file(),j=step(),lock=signed(),e=exp();let html="";
 if(j===0){html='<p class="lesson">'+safe(c.teach)+'</p><div class="ref"><small>Reference A · '+c.a.id+'</small><strong>'+safe(c.a.title)+'</strong>'+safe(c.a.setup)+'</div><div class="choices">'+c.b.map((b,k)=>'<button data-load="'+k+'" aria-pressed="'+(d.b===k)+'" '+(lock?"disabled":"")+'><b>'+b.id+'</b><span>'+safe(b.title)+'<small>'+safe(b.setup)+'</small></span></button>').join("")+'</div>';}
 if(j===1){html='<div class="annotation"><small>Marked frame</small><strong>'+(d.pin===undefined?"No mark yet":safe((d.pin+1)+" · "+c.columns[d.pin]))+'</strong><button id="mark" '+(lock?"disabled":"")+'>Mark displayed frame</button></div>';}
 if(j===2){const k=d.setting??0;html='<div class="experiment"><small>'+safe(e.axis)+'</small><div class="tabs">'+e.settings.map((s,i)=>button(s,'data-setting="'+i+'"',k===i,lock)).join("")+'</div><canvas id="meter" role="img" aria-label="Animated experiment readout"></canvas><strong>'+safe(e.run(k)[0])+'</strong><p>'+safe(e.run(k)[1])+'</p><button id="sample" '+(lock?"disabled":"")+'>Record this trial</button></div><div class="samples">'+(d.trials||[]).map(v=>'<p>✓ '+safe(e.settings[v])+' · '+safe(e.run(v)[0])+'</p>').join("")+'</div>';}
 if(j===3){html='<label class="input">Measured value<input id="value" maxlength="64" autocomplete="off" value="'+safe(d.value)+'" '+(lock?"readonly":"")+'></label>';}
 if(j===4){html='<div class="pins">'+[c.a,...c.b].map(v=>[v.id,v.title]).concat(c.extra.map(v=>v.slice(0,2))).map(([id,title])=>button(id+" · "+title,'data-cite="'+id+'"',(d.cites||[]).includes(id),lock)).join("")+'</div>';}
 if(j===5){html=[["Finding",c.findings,"finding"],["Next action",c.next,"action"]].map(([title,opts,field])=>'<fieldset><legend>'+title+'</legend>'+opts.map((s,i)=>button(s,'data-decision="'+field+'" data-num="'+i+'"',d[field]===i,lock)).join("")+'</fieldset>').join("");
 if(ci()===cases.length-1)html+='<label class="input">Dispatch to delivery operations<textarea id="note" maxlength="1400" rows="4" '+(lock?"readonly":"")+'>'+safe(d.note)+'</textarea><small>Write at least twelve words. Include a confirmed observation, an uncertainty and the result you would accept as recovery. Your instructor reviews the reasoning.</small></label>';}
 $("activity").innerHTML=html;
}
function firstDiff(){return cs().a.frames.findIndex((v,i)=>cs().b[cs().use].frames[i]!==v);}
function success(){const j=step(),c=cs(),d=file();return ["Comparison locked. The two capture IDs are in your casebook.","First difference marked at "+c.columns[firstDiff()]+".","Both requested trials are recorded.","Measurement verified against the supplied evidence.","Citations attached to the finding.",c.why][j];}
function feedback(s,yes=false){$("feedback").className=yes?"correct":"retry";$("feedback").textContent=s;}
function check(){
 if(signed())return;const c=cs(),d=file(),j=step();let error="";
 if(j===0&&d.b!==c.use)error=d.b===undefined?"Load a candidate into channel B first.":"Recheck the capture header for "+tapeB().id+". "+c.task;
 if(j===1&&d.pin!==firstDiff())error=d.pin===undefined?"Freeze a frame and choose Mark displayed frame first.":"That is not the earliest differing value. Compare the preceding fields on both channels.";
 if(j===2&&!exp().need.every(k=>(d.trials||[]).includes(k)))error="Record both requested conditions using Record this trial. "+exp().hint;
 if(j===3&&String(d.value||"").trim().toLowerCase()!==c.measure[1].toLowerCase())error=c.measure[2];
 if(j===4&&(d.cites||[]).slice().sort().join()!==c.cite[1].slice().sort().join())error="The citation pair must directly support both parts of the claim. "+c.cite[0];
 if(j===5){if(d.finding!==c.f)error="Recheck the scope of the finding against the two matched captures.";else if(d.action!==c.n)error="Choose the follow-up that tests the remaining uncertainty.";else if(ci()===cases.length-1&&(d.note||"").trim().split(/\s+/).length<12)error="Write a handover of at least twelve words for the receiving owner.";}
 if(error){feedback(error);return;}
 state.done++;save();activity();feedback(success(),true);$("check").hidden=true;$("next").hidden=false;$("next").focus({preventScroll:true});burst=1;refresh();
}
function sync(){
 if(view!=="workspace")return;const c=cs(),b=tapeB();$("channel-ids").textContent="A · "+c.a.id+"     B · "+b.id;
 if($("timeline").dataset.reel!==c.mark){$("timeline").dataset.reel=c.mark;$("timeline").innerHTML=c.columns.map((s,i)=>'<button data-frame="'+i+'" aria-pressed="'+(i===frame)+'">'+(i+1)+' · '+safe(s)+'</button>').join("");
 } $("timeline").querySelectorAll("[data-frame]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.frame===frame)));
 $("readout").innerHTML='<b>A</b> '+safe(c.a.frames[frame])+' <b>B</b> '+safe(b.frames[frame])+'<small>'+safe(b.id==="—"?"Load a candidate on the right to compare this field.":file().b===c.use?detail[ci()][frame]:"Candidate preview · compare its header and values with the reference.")+'</small>';
 $("toggle").textContent=!state.motion?"Step replay":playing?"Freeze":"Play";$("speed").textContent=rate+"× speed";
 document.querySelectorAll("[data-mode]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.mode===mode)));
}
function freeze(f){frame=f;phase=0;playing=false;sync();refresh();}
function draw(){if(view==="library")rigArt($("rig"),clock);
 if(view==="workspace"){comparator($("scope"),cs(),tapeB(),frame,clock,mode,burst);const cv=$("meter");if(cv)meterDraw(cv,ci(),file().setting??0,meterClock);}}
function tick(now){let dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(view==="library"||playing)clock+=dt*rate;meterClock+=dt*rate;burst=Math.max(0,burst-dt*1.6);
 if(view==="workspace"&&playing){phase+=dt*rate;if(phase>=2.9){phase=0;frame=(frame+1)%4;sync();}}
 draw();if(view==="library"||playing||burst>0||step()===2)raf=requestAnimationFrame(tick);}
function refresh(){cancelAnimationFrame(raf);last=0;document.documentElement.classList.toggle("still",!state.motion);$("motion").textContent=state.motion?"Pause motion":"Enable motion";$("motion").setAttribute("aria-pressed",String(!state.motion));
 draw();if(view!=="graduate"&&state.motion&&!document.hidden&&(view==="library"||playing||step()===2||burst>0))raf=requestAnimationFrame(tick);}
function changed(selector){save();$("feedback").textContent="";activity();if(selector)document.querySelector(selector)?.focus({preventScroll:true});sync();refresh();}
$("activity").onclick=ev=>{const btn=ev.target.closest("button");if(!btn||signed())return;const d=file();
 if(btn.dataset.load!==undefined){d.b=+btn.dataset.load;frame=0;phase=0;playing=state.motion;changed('[data-load="'+d.b+'"]');}
 if(btn.id==="mark"){d.pin=frame;playing=false;changed("#mark");}
 if(btn.dataset.setting!==undefined){d.setting=+btn.dataset.setting;changed('[data-setting="'+d.setting+'"]');}
 if(btn.id==="sample"){const v=d.setting??0;d.trials=[...new Set([...(d.trials||[]),v])];changed("#sample");}
 if(btn.dataset.cite){const v=btn.dataset.cite,a=d.cites||[];if(!a.includes(v)&&a.length>=2){feedback("Two records are pinned. Release one before adding a different source.");return;}d.cites=a.includes(v)?a.filter(k=>k!==v):[...a,v];changed('[data-cite="'+v+'"]');}
 if(btn.dataset.decision){const k=btn.dataset.decision;d[k]=+btn.dataset.num;changed('[data-decision="'+k+'"][data-num="'+d[k]+'"]');}
};
$("activity").oninput=e=>{if(signed())return;if(e.target.id==="value")file().value=e.target.value;if(e.target.id==="note")file().note=e.target.value;save();};
$("timeline").onclick=e=>{const b=e.target.closest("[data-frame]");if(b){freeze(+b.dataset.frame);$("timeline").querySelector('[data-frame="'+frame+'"]').focus({preventScroll:true});}};
document.querySelector(".modes").onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;sync();refresh();}};
$("expand").onclick=()=>{const wide=document.querySelector(".layout").classList.toggle("wide");$("expand").textContent=wide?"Compact bench":"Expand bench";$("expand").setAttribute("aria-pressed",String(wide));refresh();};
$("advance").onclick=()=>freeze((frame+1)%4);$("toggle").onclick=()=>{if(!state.motion){freeze((frame+1)%4);return;}playing=!playing;sync();refresh();};
$("speed").onclick=()=>{rate=rate===1?2:rate===2?.5:1;sync();};
function setMotion(v){state.motion=v;playing=v;save();sync();refresh();}
$("motion").onclick=()=>setMotion(!state.motion);preference.addEventListener("change",e=>setMotion(!e.matches));document.addEventListener("visibilitychange",refresh);window.addEventListener("resize",refresh);
$("begin").onclick=()=>state.done===limit?graduate():run(state.done);$("back").onclick=()=>run(pos-1);$("library").onclick=$("home").onclick=library;
$("reels").onclick=e=>{const b=e.target.closest("[data-case]");if(b&&!b.disabled){const i=+b.dataset.case;run(state.done>=(i+1)*6?i*6:state.done);}};
$("check").onclick=check;$("next").onclick=()=>pos===limit-1?graduate():run(pos+1);
$("manual").onclick=()=>$("help").showModal();$("close-help").onclick=()=>$("help").close();
function download(blob,name){const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);}
function casebook(){const lines=["AFTERIMAGE / ADVANCED NMAP INVESTIGATION CASEBOOK"];cases.forEach((c,i)=>{const d=state.files[i],e=instruments[i];lines.push("\n"+c.mark+" · "+c.title,"Channels: "+c.a.id+" / "+c.b[d.b].id,"First differing field: "+c.columns[d.pin],"Measured value: "+d.value+" ("+c.measure[0]+")","Pinned originals: "+d.cites.join(", "));d.trials.forEach(k=>lines.push("Trial: "+e.settings[k]+" -> "+e.run(k).join(". ")));lines.push("Finding: "+c.findings[d.finding],"Action: "+c.next[d.action]);if(d.note)lines.push("Dispatch: "+d.note);});return lines.join("\n");}
$("report").onclick=()=>{if(state.done===limit)download(new Blob([casebook()],{type:"text/plain;charset=utf-8"}),"Afterimage-Casebook.txt");};
$("cert").onclick=()=>{if(state.done!==limit)return;const name=$("name").value.trim();if(!name){$("issued").textContent="Enter the name to print on your certificate.";$("name").focus();return;}
 const cv=document.createElement("canvas");cv.width=1500;cv.height=960;const c=cv.getContext("2d");c.fillStyle=ink;c.fillRect(0,0,1500,960);
 const drawName=(s,y,font,col)=>{c.textAlign="center";c.fillStyle=col;c.font=font;c.fillText(s,750,y,1360);};
 for(let i=0;i<2;i++){c.beginPath();for(let x=0;x<=1500;x+=2){const y=167+i*26+Math.sin(x/60+i)*48*Math.exp(-((x-750)**2)/160000);if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.lineWidth=5;c.strokeStyle=i?amber:violet;c.stroke();}
 drawName("ECHO RIDGE  /  AFTERIMAGE",305,"bold 32px monospace",aqua);drawName("Certificate of Completion",443,"70px Georgia","#f2eee2");drawName(name,575,"italic 82px Georgia",violet);drawName("Advanced Nmap Investigation Lab",675,"bold 44px Georgia","#f2eee2");drawName("Ten cases filed · Comparative scanning and evidence analysis",765,"29px sans-serif","#dbd8d4");drawName(new Date().toLocaleDateString(),849,"24px monospace",amber);
 cv.toBlob(b=>{if(b){download(b,"Afterimage-Certificate.png");$("issued").textContent="Certificate download started.";}},"image/png");};
library();
