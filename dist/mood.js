// Daily mood notes are separate from object records, with their own backup.
const moodStorageKey='little-things-moods-v1';
const moodOptions=[
 {id:'happy',name:'开心',color:'#f7b77e',face:'happy'},
 {id:'bright',name:'超快乐',color:'#f4d96b',face:'bright'},
 {id:'calm',name:'平静',color:'#b8ce9c',face:'calm'},
 {id:'loved',name:'心动',color:'#eda3b3',face:'loved'},
 {id:'sad',name:'低落',color:'#a9cde5',face:'sad'},
 {id:'tired',name:'疲惫',color:'#c4b4a8',face:'tired'},
 {id:'anxious',name:'烦躁',color:'#acb6d0',face:'anxious'},
 {id:'angry',name:'生气',color:'#e99a88',face:'angry'}
];
let moodEntries=[],moodCalendarMode=false;
function validateMoodEntries(data){
 if(!Array.isArray(data)||data.length>5000)throw Error('心情备份格式不正确，最多支持 5000 天');
 const dates=new Set();
 return data.map(item=>{
  if(!item||typeof item.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(item.date)||dateString(new Date(item.date+'T12:00:00'))!==item.date||dates.has(item.date))throw Error('备份里有重复或无效日期');
  dates.add(item.date);
  if(!moodOptions.some(m=>m.id===item.mood)&&item.mood!=='custom')throw Error('备份里有无法识别的心情');
  if(typeof item.note!=='string'||item.note.length>2000)throw Error('每篇心情日记最多 2000 字');
  if(item.mood==='custom'&&!(typeof item.drawing==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.drawing)&&item.drawing.length<500000))throw Error('自定义心情图片无效或过大');
  const ink=typeof item.ink==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.ink)&&item.ink.length<500000?item.ink:'';
  const baseColor=typeof item.baseColor==='string'&&/^#[a-fA-F0-9]{6}$/.test(item.baseColor)?item.baseColor:'#f2d398';
  return {date:item.date,mood:item.mood,note:item.note,drawing:item.mood==='custom'?item.drawing:'',ink:item.mood==='custom'?ink:'',baseColor};
 });
}
try{const raw=localStorage.getItem(moodStorageKey);if(raw)moodEntries=validateMoodEntries(JSON.parse(raw))}catch{setTimeout(()=>toast('心情日记暂时无法读取，原有数据未改动。可以尝试导入心情备份。'),600)}
function commitMoods(next){
 try{const checked=validateMoodEntries(next);localStorage.setItem(moodStorageKey,JSON.stringify(checked));moodEntries=checked;return true}
 catch(error){toast(error.name==='QuotaExceededError'?'浏览器空间不足，请先导出备份或减少涂鸦。':error.message||'心情保存失败，请检查浏览器存储设置');return false}
}
function moodTitle(id){return moodOptions.find(m=>m.id===id)?.name||'自定义心情'}
function moodFace(id){
 const mood=moodOptions.find(m=>m.id===id)||moodOptions[0];
 const eyes={happy:'M31 40v5m27-5v5',bright:'M27 39l10 5-10 5m35-10-10 5 10 5',calm:'M28 44h10m17 0h10',loved:'M27 40l10 5-10 5m35-10-10 5 10 5',sad:'M28 40l10 4m17-4 10-4',tired:'M28 44h10m17 0h10',anxious:'M27 42q5-5 11 0m17 0q5-5 11 0',angry:'M27 36l12 9m16 0 12-9'}[id]||'M31 40v5m27-5v5';
 const mouth={happy:'M35 57q11 15 23 0',bright:'M34 55q12 25 25 0Z',calm:'M40 59q7 5 14 0',loved:'M34 55q12 25 25 0Z',sad:'M37 62q10-10 20 0',tired:'M42 59h11',anxious:'M37 60l6-3 6 4 7-3',angry:'M36 63q11-14 23 0'}[id];
 return `<svg class="mood-face" viewBox="0 0 96 96" aria-hidden="true"><path d="M17 10 29 8 40 10 54 8 68 11 80 10 86 21 84 34 87 48 84 62 86 76 75 85 61 84 47 87 34 84 20 86 10 76 12 62 9 49 12 35 10 23Z" fill="${mood.color}" stroke="none"/><path d="${eyes}" stroke="#514b40" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${mouth}" stroke="#514b40" stroke-width="3" fill="${['bright','loved'].includes(id)?'#cb765e':'none'}" stroke-linecap="round"/><ellipse cx="26" cy="55" rx="5" ry="3" fill="#d77d6b" opacity=".55"/><ellipse cx="68" cy="55" rx="5" ry="3" fill="#d77d6b" opacity=".55"/>${id==='sad'?'<path d="M63 48q-7 10 0 10t0-10" fill="#6c9ec5" stroke="none"/>':''}${id==='loved'?'<path d="M74 12q-8-10-10 0 0 6 10 13 12-10 10-15-5-8-10 2" fill="#cc6c83" stroke="none"/>':''}</svg>`;
}
function moodSticker(entry){return entry.mood==='custom'?`<img class="mood-face" src="${esc(entry.drawing)}" alt="自绘心情贴纸">`:moodFace(entry.mood)}
function moodCalendarPage(){
 const [year,mon]=month.split('-').map(Number),start=(new Date(year,mon-1,1).getDay()+6)%7,days=new Date(year,mon,0).getDate();
 if(!selectedDay.startsWith(month))selectedDay=month===today.slice(0,7)?today:`${month}-01`;
 const entries=moodEntries.filter(e=>e.date.startsWith(month)),byDate=new Map(entries.map(e=>[e.date,e])),selected=byDate.get(selectedDay);
 const counts=moodOptions.map(option=>({...option,count:entries.filter(e=>e.mood===option.id).length})).filter(o=>o.count);
 return `<section class="page-intro"><div class="eyebrow">A LITTLE ROOM FOR YOUR FEELINGS</div><h1>每一种心情，都有位置。</h1><p>开心可以收藏，疲惫也可以放下。用一枚小表情，记住今天的自己。</p></section><div class="page-subtoolbar"><div class="sub-tabs"><button data-mood-mode="photos">照片日历</button><button class="active" data-mood-mode="moods">心情日历</button></div>${monthSwitch()}</div><div class="calendar-layout mood-calendar-layout"><section><div class="calendar mood-calendar"><div class="weekdays">${['一','二','三','四','五','六','日'].map(d=>`<span>${d}</span>`).join('')}</div><div class="calendar-grid">${'<span></span>'.repeat(start)}${Array.from({length:days},(_,i)=>{const date=`${month}-${String(i+1).padStart(2,'0')}`,entry=byDate.get(date);return `<button class="day mood-day ${date===today?'today':''} ${date===selectedDay?'selected':''}" data-mood-day="${date}" aria-label="${date}，${entry?moodTitle(entry.mood):'未记录心情'}" aria-pressed="${date===selectedDay}"><span>${i+1}</span>${entry?moodSticker(entry):'<span class="mood-day-placeholder">＋</span>'}</button>`}).join('')}</div></div><div class="mood-summary"><span>本月已记录 <b>${entries.length}</b> 天</span><span>不必每天开心，每天都值得被接住。</span></div><div class="mood-distribution">${counts.map(m=>`<span style="--mood-color:${m.color}">${m.name} ${m.count} 天</span>`).join('')}${entries.some(e=>e.mood==='custom')?`<span>自定义 ${entries.filter(e=>e.mood==='custom').length} 天</span>`:''}</div></section><aside class="day-list mood-day-detail"><div class="eyebrow">A NOTE TO MYSELF</div><h3>${Number(selectedDay.slice(5,7))} 月 ${Number(selectedDay.slice(8))} 日</h3>${selected?`<div class="mood-detail-sticker">${moodSticker(selected)}</div><h4>${moodTitle(selected.mood)}</h4><p class="mood-note">${esc(selected.note||'今天的心情，已经好好收在这里。')}</p>`:'<div class="mood-empty-mark">☁</div><h4>今天，心情是什么颜色？</h4><p>选一个表情，或画一张只属于今天的小脸。</p>'}<button class="solid-button" data-mood-edit="${selectedDay}">${icons('record')}${selected?'编辑这天的心情':'记下这天的心情'}</button><button class="outline-button" data-mood-edit="${today}">记录今天</button><div class="mood-backup-actions"><button data-mood-backup>导出心情备份</button><button data-mood-import>导入心情备份</button></div><small>心情与涂鸦仅保存在当前浏览器，请单独导出心情备份。</small></aside></div>`;
}
const photoCalendarPage=calendarPage;
calendarPage=function(){return moodCalendarMode?moodCalendarPage():photoCalendarPage().replace('<button class="active">照片日历</button>','<button class="active" data-mood-mode="photos">照片日历</button><button data-mood-mode="moods">心情日历</button>')};
const originalMinePage=minePage;
minePage=function(){return originalMinePage().replace('<h2>我的手账工具</h2>','<h2>我的手账工具</h2><button class="setting-row" data-mood-open><span>心情日记<small>选心情、写日记，画一张属于今天的贴纸</small></span>'+icons('me')+'</button>')};

function openMoodEditor(date=today){
 const existing=moodEntries.find(e=>e.date===date);
 let chosen=existing?.mood||'',baseColor=existing?.baseColor||'#f2d398',penColor='#514b40',erasing=false,drawingDirty=false,loading=false;
 showModal(`<div class="eyebrow">MY MOOD, MY LITTLE DIARY</div><h2 id="dialog-title">嗨，今天心情怎么样？</h2><p class="modal-subtitle">给心情一个表情，再留几句只写给自己的话。</p><form id="mood-form"><div class="form-grid"><label><span>记录日期</span><input type="date" name="moodDate" aria-label="心情日期" value="${date}" required></label><label><span>今天是</span><input value="每一种感受都值得被看见" disabled></label></div><div class="mood-options" role="group" aria-label="选择今天的心情">${moodOptions.map(m=>`<button type="button" class="mood-option" data-mood-choice="${m.id}" aria-pressed="false">${moodFace(m.id)}<span>${m.name}</span></button>`).join('')}<button type="button" class="mood-option" data-mood-choice="custom" aria-pressed="false"><span class="mood-custom-icon">＋</span><span>自己画一个</span></button></div><section class="mood-drawing" id="mood-drawing" hidden><div class="mood-drawing-heading"><strong>画出今天的小表情</strong><small>鼠标或手指都可以画</small></div><canvas id="mood-canvas" width="360" height="300" aria-label="自定义心情画布">你的浏览器暂不支持涂鸦画布</canvas><div class="mood-draw-tools"><button type="button" data-mood-tool="pen" aria-pressed="true">画笔</button><button type="button" data-mood-tool="eraser" aria-pressed="false">橡皮</button><button type="button" data-mood-undo disabled>撤销</button><button type="button" data-mood-redo disabled>重做</button><button type="button" data-mood-clear>清空画笔</button></div><div class="mood-draw-settings"><label>笔触大小 <input id="mood-brush-size" type="range" min="2" max="28" value="8"></label><label>画笔颜色 <input id="mood-pen-color" type="color" value="#514b40"></label><label>底色 <input id="mood-base-color" type="color" value="#f2d398"></label></div><small>也可以只选一种底色，留一张没有表情的心情纸片。</small></section><label class="mood-note-label">想对今天的自己说……<textarea id="mood-note-input" name="note" maxlength="2000" rows="4" placeholder="发生了什么小事？此刻最想记住的是什么？">${esc(existing?.note||'')}</textarea></label><div class="form-footer"><small id="mood-form-status" role="status">每天一篇，修改后会更新这一天的心情。</small><button type="submit" class="solid-button">保存心情日记</button></div></form>`);
 const form=$('#mood-form'),canvas=$('#mood-canvas'),ctx=canvas.getContext('2d');
 $('#mood-base-color').value=baseColor;
 const layer=document.createElement('canvas');layer.width=360;layer.height=300;const ink=layer.getContext('2d');
 let historyFrames=[ink.getImageData(0,0,360,300)],historyIndex=0,pointer=null,last=null,strokeChanged=false;
 function draw(){ctx.clearRect(0,0,360,300);ctx.fillStyle=baseColor;ctx.beginPath();ctx.moveTo(28,16);ctx.lineTo(108,12);ctx.quadraticCurveTo(140,7,163,15);ctx.lineTo(270,11);ctx.quadraticCurveTo(348,7,343,55);ctx.lineTo(348,200);ctx.quadraticCurveTo(354,284,310,284);ctx.lineTo(211,289);ctx.lineTo(104,285);ctx.quadraticCurveTo(15,297,14,250);ctx.lineTo(10,85);ctx.quadraticCurveTo(7,16,28,16);ctx.closePath();ctx.fill();ctx.save();ctx.clip();ctx.drawImage(layer,0,0);ctx.restore()}
 function choose(id){chosen=id;form.querySelectorAll('[data-mood-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.moodChoice===chosen)));$('#mood-drawing').hidden=id!=='custom';if(id==='custom')draw()}
 function historyButtons(){form.querySelector('[data-mood-undo]').disabled=historyIndex===0;form.querySelector('[data-mood-redo]').disabled=historyIndex===historyFrames.length-1}
 function snapshot(){historyFrames=historyFrames.slice(0,historyIndex+1);historyFrames.push(ink.getImageData(0,0,360,300));if(historyFrames.length>25)historyFrames.shift();historyIndex=historyFrames.length-1;historyButtons();drawingDirty=true}
 function restore(){ink.putImageData(historyFrames[historyIndex],0,0);draw();historyButtons();drawingDirty=true}
 function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*360/r.width,y:(e.clientY-r.top)*300/r.height}}
 function line(from,to){ink.globalCompositeOperation=erasing?'destination-out':'source-over';ink.strokeStyle=penColor;ink.lineWidth=Number($('#mood-brush-size').value);ink.lineCap='round';ink.lineJoin='round';ink.beginPath();ink.moveTo(from.x,from.y);ink.lineTo(to.x,to.y);ink.stroke();draw();strokeChanged=true}
 canvas.onpointerdown=e=>{if(loading||pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);last=point(e);line(last,{x:last.x+.01,y:last.y+.01})};
 canvas.onpointermove=e=>{if(pointer!==e.pointerId)return;e.preventDefault();const next=point(e);line(last,next);last=next};
 function finish(e){if(pointer!==e.pointerId)return;const finishedPointer=pointer;pointer=null;last=null;if(canvas.hasPointerCapture(finishedPointer))canvas.releasePointerCapture(finishedPointer);if(strokeChanged){snapshot();strokeChanged=false}}
 canvas.onpointerup=finish;canvas.onpointercancel=finish;canvas.onlostpointercapture=finish;
 form.querySelectorAll('[data-mood-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.moodChoice));
 form.querySelectorAll('[data-mood-tool]').forEach(b=>b.onclick=()=>{erasing=b.dataset.moodTool==='eraser';form.querySelectorAll('[data-mood-tool]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 $('#mood-pen-color').oninput=e=>{penColor=e.target.value};$('#mood-base-color').oninput=e=>{baseColor=e.target.value;drawingDirty=true;draw()};
 form.querySelector('[data-mood-undo]').onclick=()=>{if(historyIndex>0){historyIndex--;restore()}};
 form.querySelector('[data-mood-redo]').onclick=()=>{if(historyIndex<historyFrames.length-1){historyIndex++;restore()}};
 form.querySelector('[data-mood-clear]').onclick=()=>{ink.clearRect(0,0,360,300);snapshot();draw()};
 choose(chosen);draw();
 if(existing?.mood==='custom'){
  loading=true;const img=new Image();img.onload=()=>{if(!canvas.isConnected)return;ink.drawImage(img,0,0,360,300);historyFrames=[ink.getImageData(0,0,360,300)];historyIndex=0;loading=false;draw()};img.onerror=()=>{loading=false;if(!canvas.isConnected)return;$('#mood-form-status').textContent='旧涂鸦加载失败，请重画或选择其他心情。';drawingDirty=true};img.src=existing.ink||existing.drawing;
 }
 form.onsubmit=e=>{
  e.preventDefault();if(!chosen){$('#mood-form-status').textContent='先选择一种心情，或自己画一个表情吧。';return}if(loading){$('#mood-form-status').textContent='涂鸦正在加载，请稍候。';return}
  const targetDate=form.elements.moodDate.value,note=form.elements.note.value.trim();
  const entry={date:targetDate,mood:chosen,note,drawing:chosen==='custom'?existing?.mood==='custom'&&!drawingDirty?existing.drawing:canvas.toDataURL('image/png'):'',ink:chosen==='custom'?layer.toDataURL('image/png'):'',baseColor};
  const save=()=>{if(commitMoods([...moodEntries.filter(item=>item.date!==targetDate),entry])){selectedDay=targetDate;month=targetDate.slice(0,7);moodCalendarMode=true;closeModal();navigate('calendar');toast('今天的心情，已经好好收下。')}};
  if(targetDate!==date&&moodEntries.some(item=>item.date===targetDate)){confirmDialog('更新这一天的心情？','这个日期已有心情日记，保存后将替换这一天的内容。',save)}else save();
 };
}
document.addEventListener('click',event=>{
 const mode=event.target.closest('[data-mood-mode]');if(mode){moodCalendarMode=mode.dataset.moodMode==='moods';render();return}
 if(event.target.closest('[data-mood-open]')){moodCalendarMode=true;navigate('calendar');return}
 const day=event.target.closest('[data-mood-day]');if(day){selectedDay=day.dataset.moodDay;render();return}
 const edit=event.target.closest('[data-mood-edit]');if(edit){openMoodEditor(edit.dataset.moodEdit);return}
 if(event.target.closest('[data-mood-backup]')){download(new Blob([JSON.stringify({format:'little-things-moods-v1',exportedAt:new Date().toISOString(),moods:moodEntries},null,2)],{type:'application/json'}),`拾物日记-心情备份-${today}.json`);toast('心情备份已导出，包含文字和自绘贴纸。');return}
 if(event.target.closest('[data-mood-import]')){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{
   const file=input.files[0];if(!file)return;if(file.size>20*1024*1024){toast('心情备份超过 20 MB，请分批导入');return}
   try{const data=JSON.parse(await file.text());if(data.format!=='little-things-moods-v1')throw Error('请选择“导出心情备份”生成的文件');const incoming=validateMoodEntries(data.moods);const merged=new Map(moodEntries.map(item=>[item.date,item]));incoming.forEach(item=>merged.set(item.date,item));if(commitMoods([...merged.values()])){render();toast(`已导入 ${incoming.length} 天心情，同一天以备份为准。`)}}catch(error){toast('导入失败：'+error.message)}
  };input.click();
 }
});
window.addEventListener('storage',event=>{if(event.key===moodStorageKey||event.key===null){try{moodEntries=event.newValue?validateMoodEntries(JSON.parse(event.newValue)):[];if(view==='calendar'&&moodCalendarMode)render()}catch{toast('另一页面的心情数据暂时无法读取')}}});
render();
