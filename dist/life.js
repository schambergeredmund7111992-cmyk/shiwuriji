const companionFoods=[{id:'cookie',name:'星星饼干',icon:'🍪',cost:2,fullness:15},{id:'apple',name:'苹果小块',icon:'🍎',cost:3,fullness:20},{id:'bread',name:'云朵面包',icon:'🍞',cost:5,fullness:30},{id:'soup',name:'南瓜暖汤',icon:'🥣',cost:7,fullness:40},{id:'bento',name:'春日便当',icon:'🍱',cost:10,fullness:55},{id:'cake',name:'庆祝小蛋糕',icon:'🍰',cost:12,fullness:60}];
const lifeStorageKey='little-things-life-v1';
const mealTypes=[{id:'breakfast',name:'早餐',hint:'新一天，从喜欢的味道开始。',mark:'☀'},{id:'lunch',name:'午餐',hint:'忙碌中，也给自己留一顿饭的时间。',mark:'◒'},{id:'dinner',name:'晚餐',hint:'用一顿饭，好好收尾今天。',mark:'☾'},{id:'snack',name:'加餐',hint:'那些让日常多一点滋味的小食。',mark:'✦'}];
const foodRatings=['想再来一份','暖胃又暖心','清清爽爽','有点惊喜','平常的味道'];
// Energy per edible 100 g. Portions below are examples, never intake targets.
const foodReferences=[
 {id:'rice',name:'熟白米饭',group:'主食',per100:130,grams:150,portion:'小碗约 150 g',source:'https://eatsdata.com/white-rice-nutrition-facts/'},
 {id:'egg',name:'水煮全蛋',group:'蛋奶',per100:155,grams:50,portion:'去壳一枚约 50 g',source:'https://www.hachettebookgroup.com/wp-content/uploads/2023/03/9780761161998_AppC_01-NutrientContent.pdf'},
 {id:'milk',name:'全脂牛奶',group:'蛋奶',per100:61,grams:244,portion:'一杯约 244 g',source:'https://health.gov/sites/default/files/2019-09/2015-2020_Dietary_Guidelines.pdf'},
 {id:'banana',name:'香蕉',group:'水果',per100:89,grams:118,portion:'中等大小、去皮约 118 g',source:'https://www.givewell.org/files/DWDA%202009/Interventions/Salt_Substitution/US_Department_of_Agriculture_FoodData_Central_Nutrition_information_for_raw_banana_accessed_December_18_2020.pdf'},
 {id:'apple',name:'带皮苹果',group:'水果',per100:52,grams:182,portion:'中等大小、可食部约 182 g',source:'https://en.wikipedia.org/wiki/Apple'}
];
const localLifeDate=()=>dateString(new Date());
function validLifeDate(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&dateString(new Date(value+'T12:00:00'))===value}
function lifeDayNumber(date){const [y,m,d]=date.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000}
function shiftedLifeDate(date,offset){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+offset);return dateString(d)}
function validateLifeData(value){
 if(!value||!Array.isArray(value.meals)||value.meals.length>3000)throw Error('三餐备份格式不正确，最多支持 3000 条');
 const ids=new Set();const meals=value.meals.map(item=>{
  if(!item||typeof item.id!=='string'||!item.id||item.id.length>100||ids.has(item.id)||!validLifeDate(item.date)||!mealTypes.some(m=>m.id===item.type)||typeof item.name!=='string'||!item.name.trim()||item.name.length>60)throw Error('有三餐记录的日期、名称或编号不正确');
  ids.add(item.id);
  if(item.kcal!==null&&(!Number.isFinite(item.kcal)||item.kcal<0||item.kcal>10000))throw Error('热量需为空或 0—10000 kcal');
  if(typeof item.portion!=='string'||item.portion.length>80||typeof item.note!=='string'||item.note.length>500||!foodRatings.includes(item.rating))throw Error('三餐记录的份量、点评或备注不正确');
  for(const field of ['photo','sticker'])if(item[field]&&!(typeof item[field]==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(item[field])&&item[field].length<2500000))throw Error('三餐图片无效或过大');
  return {id:item.id,date:item.date,type:item.type,name:item.name.trim(),kcal:item.kcal,portion:item.portion,note:item.note,rating:item.rating,photo:item.photo||'',sticker:item.sticker||''};
 });
 let companion=null;
 if(value.companion){const c=value.companion;
  if(!validLifeDate(c.metOn)||c.metOn>localLifeDate()||typeof c.name!=='string'||!c.name.trim()||c.name.length>16||!Array.isArray(c.writingDays)||c.writingDays.length>20000||c.writingDays.some(d=>!validLifeDate(d)||d<c.metOn||d>localLifeDate()))throw Error('伙伴相遇日期或记录足迹不正确');
  const purchases=c.foodPurchases||[];const purchaseIds=new Set();
  if(!Array.isArray(purchases)||purchases.length>10000)throw Error('点心记录格式不正确');
  const foodPurchases=purchases.map(p=>{if(!p||typeof p.id!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(p.id)||purchaseIds.has(p.id)||!companionFoods.some(f=>f.id===p.foodId)||!validLifeDate(p.purchasedOn)||p.purchasedOn<c.metOn||p.purchasedOn>localLifeDate()||p.fedOn!==null&&(!validLifeDate(p.fedOn)||p.fedOn<p.purchasedOn||p.fedOn>localLifeDate()))throw Error('点心记录无效');purchaseIds.add(p.id);return {id:p.id,foodId:p.foodId,purchasedOn:p.purchasedOn,fedOn:p.fedOn}});
  const guardianName=typeof c.guardianName==='string'?c.guardianName.trim().slice(0,24):'生活收藏家',guardianTitle=typeof c.guardianTitle==='string'?c.guardianTitle.trim().slice(0,24):'日常搭子';
  const guardianAvatar=typeof c.guardianAvatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.guardianAvatar)&&c.guardianAvatar.length<1800000?c.guardianAvatar:'';
  companion={name:c.name.trim(),metOn:c.metOn,writingDays:[...new Set(c.writingDays)].sort(),foodPurchases,guardianName,guardianTitle,guardianAvatar};
 }
 return {meals,companion};
}
let lifeData={meals:[],companion:null},lifeReadFailed=false,mealDate=localLifeDate();
try{const raw=localStorage.getItem(lifeStorageKey);if(raw)lifeData=validateLifeData(JSON.parse(raw))}catch{lifeReadFailed=true;setTimeout(()=>toast('三餐与伙伴数据暂时无法读取，原数据没有被覆盖，请尝试导入生活备份。'),700)}
function saveLifeData(next){
 if(lifeReadFailed){toast('原数据暂时无法读取，请先导入生活备份，避免覆盖原有内容。');return false}
 try{const checked=validateLifeData(next);localStorage.setItem(lifeStorageKey,JSON.stringify(checked));lifeData=checked;return true}
 catch(error){toast(error.name==='QuotaExceededError'?'空间不足，请先导出生活备份，或换一张较小的照片。':error.message||'保存失败，请检查浏览器存储设置');return false}
}
function mergeFoodPurchases(current,incoming){const map=new Map(current.map(p=>[p.id,p]));incoming.forEach(p=>{const old=map.get(p.id);map.set(p.id,old?{...old,fedOn:old.fedOn||p.fedOn}:p)});return [...map.values()]}
function companionProgress(companion,date=localLifeDate()){
 const days=[...new Set(companion.writingDays)].filter(d=>d>=companion.metOn&&d<=date).sort(),set=new Set(days);
 let score=0;days.forEach(day=>{score+=5+(set.has(shiftedLifeDate(day,-1))?2:0)});
 let streak=0,cursor=set.has(date)?date:shiftedLifeDate(date,-1);while(set.has(cursor)){streak++;cursor=shiftedLifeDate(cursor,-1)}
 const intimacy=Math.min(100,score),level=intimacy>=80?'默契搭档':intimacy>=45?'亲密朋友':intimacy>=15?'越来越熟悉':'初次相识';
 const spent=(companion.foodPurchases||[]).reduce((n,p)=>n+(companionFoods.find(f=>f.id===p.foodId)?.cost||0),0);
 return {earned:score,spent,available:Math.max(0,score-spent),intimacy,streak,level,days:days.length,todayWritten:set.has(date),together:Math.max(1,lifeDayNumber(date)-lifeDayNumber(companion.metOn)+1)};
}
function rewardCompanion(){
 const c=lifeData.companion,date=localLifeDate();if(!c||c.writingDays.includes(date))return;
 saveLifeData({...lifeData,companion:{...c,writingDays:[...c.writingDays,date]}});
}
function ensureCompanion(){
 if(lifeData.companion)return true;
 const date=localLifeDate(),hasWritten=records.some(r=>!r.demo&&r.date===date)||moodEntries.some(r=>r.date===date)||lifeData.meals.some(r=>r.date===date);
 return saveLifeData({...lifeData,companion:{name:'小页',metOn:date,writingDays:hasWritten?[date]:[]}});
}
const originalObjectCommit=commit;
commit=function(next){
 const date=localLifeDate(),old=new Map(records.map(r=>[r.id,r]));
 const changed=next.some(r=>{if(r.demo||r.date!==date)return false;const previous=old.get(r.id);return !previous||JSON.stringify({...r,favorite:false})!==JSON.stringify({...previous,favorite:false})});
 const ok=originalObjectCommit(next);if(ok&&changed)rewardCompanion();return ok;
};
const originalMoodCommit=commitMoods;
commitMoods=function(next){const date=localLifeDate(),entry=next.find(r=>r.date===date),previous=moodEntries.find(r=>r.date===date),changed=entry&&JSON.stringify(entry)!==JSON.stringify(previous);const ok=originalMoodCommit(next);if(ok&&changed)rewardCompanion();return ok};
function mealImage(entry){return entry.sticker||entry.photo?`<img src="${esc(entry.sticker||entry.photo)}" class="${entry.sticker?'is-cutout':''}" alt="${esc(entry.name)}" loading="lazy">`:'<span class="meal-no-photo">一口日常</span>'}
function mealsPage(){
 const entries=lifeData.meals.filter(r=>r.date===mealDate),known=entries.filter(r=>r.kcal!==null),sum=known.reduce((n,r)=>n+r.kcal,0);
 return `<section class="page-intro"><div class="eyebrow">GOOD FOOD, LITTLE MEMORIES</div><h1>把日子，吃得有滋有味。</h1><p>记录味道、照片和饭桌上的小事。热量可以留白，好好吃饭有很多种方式。</p></section><div class="life-toolbar"><label>这一天 <input id="meal-date" type="date" value="${mealDate}" aria-label="三餐日期"></label><button class="outline-button" data-food-reference>${icons('search')} 食物份量小字典</button><button class="outline-button" data-life-view="companion">去看看小页</button></div><div class="meal-daily-summary"><span>${entries.length} 份味道，收进今天</span><span>${known.length?`已填热量合计约 <b>${Math.round(sum)} kcal</b> · ${known.length}/${entries.length} 条已填写`:'热量未填写也没关系，先记住这一餐。'}</span></div><div class="meal-sections">${mealTypes.map(type=>{const items=entries.filter(r=>r.type===type.id);return `<section class="meal-section"><header><span>${type.mark}</span><div><h2>${type.name}</h2><p>${type.hint}</p></div><button class="outline-button" data-meal-add="${type.id}">${icons('plus')} 添加</button></header><div class="meal-cards">${items.map(r=>`<button class="meal-card" data-meal-edit="${esc(r.id)}" aria-label="编辑 ${esc(r.name)}"><span class="meal-rating">${esc(r.rating)}</span><div class="meal-photo">${mealImage(r)}</div><h3>${esc(r.name)}</h3><p>${esc(r.portion||'份量随心记')}</p><span class="meal-energy">${r.kcal===null?'未填写热量':`约 ${r.kcal} kcal`}</span>${r.note?`<p class="meal-memory">${esc(r.note)}</p>`:''}</button>`).join('')}<button class="meal-add-card" data-meal-add="${type.id}"><span>＋</span><strong>${items.length?'再添一份味道':'这一餐，吃了什么？'}</strong><small>照片、味道，还有当时的小心情</small></button></div></section>`}).join('')}</div><div class="life-bottom-actions"><button class="outline-button" data-life-export>导出三餐与伙伴备份</button><button class="outline-button" data-life-import>导入生活备份</button><p>三餐照片、文字和伙伴足迹只保存在当前浏览器；生活备份与物品、心情备份分别导出。</p></div>`;
}
function foodReferenceContent(){return `<div class="food-reference"><div class="food-reference-heading"><strong>从「一份」开始认识热量</strong><p>以下为常见食材的近似值，重量均指可食部。烹调油、酱汁和实际大小会改变结果；包装食品优先看营养标签。这里没有每日目标或食物好坏评分。</p></div><label class="food-search">查找食物 <input type="search" id="food-reference-search" placeholder="试试：米饭、香蕉、蛋奶"></label><div class="food-reference-table"><div class="food-reference-head"><span>食物 / 示例份量</span><span>每 100 g</span><span>这份约多少</span></div>${foodReferences.map(food=>`<article class="food-reference-row" data-food-row="${food.name} ${food.group}"><div><strong>${food.name}</strong><small>${food.portion} · ${food.group}</small><a href="${food.source}" target="_blank" rel="noopener noreferrer">数据出处 ↗</a></div><span>${food.per100} kcal</span><div><label><input type="number" min="1" max="2000" step="1" value="${food.grams}" aria-label="${food.name}份量克数" data-food-grams="${food.id}"> g</label><b data-food-result="${food.id}">约 ${Math.round(food.per100*food.grams/100)} kcal</b><button type="button" data-food-use="${food.id}">填入这一份</button></div></article>`).join('')}</div><p id="food-reference-empty" class="small-note" hidden>暂时没有这项食物，可以按包装标签或手动估算填写。</p><p class="small-note">份量换算：每 100 g 热量 × 实际克数 ÷ 100。示例份量用于换算，并非推荐食量。<a href="https://www.fda.gov/food/nutrition-facts-label/calories-nutrition-facts-label" target="_blank" rel="noopener noreferrer">如何阅读份量与热量 ↗</a></p></div>`}
function setupFoodReferences(container,onPick){
 container.querySelector('#food-reference-search').oninput=e=>{let visible=0;container.querySelectorAll('[data-food-row]').forEach(row=>{row.hidden=!row.dataset.foodRow.includes(e.target.value.trim());if(!row.hidden)visible++});container.querySelector('#food-reference-empty').hidden=visible>0};
 container.querySelectorAll('[data-food-grams]').forEach(input=>input.oninput=()=>{const food=foodReferences.find(f=>f.id===input.dataset.foodGrams);const grams=Number(input.value);container.querySelector(`[data-food-result="${food.id}"]`).textContent=input.value&&Number.isFinite(grams)&&grams>=1&&grams<=2000?`约 ${Math.round(food.per100*grams/100)} kcal`:'填写 1—2000 g'});
 container.querySelectorAll('[data-food-use]').forEach(button=>button.onclick=()=>{const food=foodReferences.find(f=>f.id===button.dataset.foodUse),input=container.querySelector(`[data-food-grams="${food.id}"]`),grams=Number(input.value);if(!input.reportValidity()||!input.value)return;if(onPick)onPick(food,grams);else{closeModal();openMealEditor(null,'breakfast',{name:food.name,portion:`${grams} g`,kcal:Math.round(food.per100*grams/100)})}});
}
function openMealEditor(entry=null,type='breakfast',prefill={}){
 const original=entry;let photo=entry?.photo||'',sticker=entry?.sticker||'',busy=false;
 showModal(`<div class="eyebrow">A MEAL WORTH REMEMBERING</div><h2 id="dialog-title">记住这一餐的味道。</h2><p class="modal-subtitle">可以只记名字，也可以加照片、份量和一句点评。</p><form id="meal-form"><div class="form-grid"><label><span>日期</span><input type="date" name="date" value="${entry?.date||mealDate}" required aria-label="食物日期"></label><label><span>餐次</span><select name="type" aria-label="餐次">${mealTypes.map(m=>`<option value="${m.id}" ${m.id===(entry?.type||type)?'selected':''}>${m.name}</option>`).join('')}</select></label><label class="full"><span>食物名称</span><input name="name" maxlength="60" value="${esc(entry?.name||prefill.name||'')}" placeholder="比如：食堂的番茄鸡蛋面" required aria-label="食物名称"></label><label><span>份量 / 随手记</span><input name="portion" maxlength="80" value="${esc(entry?.portion||prefill.portion||'')}" placeholder="一碗、半份或 150 g" aria-label="食物份量"></label><label><span>热量 kcal / 可留空</span><input name="kcal" type="number" min="0" max="10000" step="0.1" value="${entry?.kcal??prefill.kcal??''}" placeholder="选填，按实际份量填写" aria-label="食物热量"></label><div class="full"><details class="meal-reference-details"><summary>不知道热量？打开食物份量小字典</summary>${foodReferenceContent()}</details></div><label class="upload-box full"><input class="file-input" type="file" id="meal-photo-file" accept="image/jpeg,image/png,image/webp"><span id="meal-photo-preview">${photo?`<img src="${esc(sticker||photo)}" alt="食物照片预览">`:icons('photo')}</span><span><strong>给这一餐拍张照</strong><small>支持 JPG / PNG / WebP，最大 20 MB，自动压缩。</small></span></label><div class="full meal-photo-tools"><button type="button" class="outline-button" id="meal-cutout">制作白边食物贴纸</button><button type="button" class="outline-button" id="meal-remove-photo">移除照片</button></div><label class="full"><span>味道点评</span><select name="rating" aria-label="味道点评">${foodRatings.map(r=>`<option ${r===(entry?.rating||foodRatings[0])?'selected':''}>${r}</option>`).join('')}</select></label><label class="full"><span>饭桌上的小事</span><textarea name="note" maxlength="500" rows="3" placeholder="和谁一起吃？今天有什么值得记住的？" aria-label="三餐备注">${esc(entry?.note||'')}</textarea></label></div><div class="form-footer"><small id="meal-save-status" role="status">热量是近似记录，可以随时修改。</small><button type="submit" class="solid-button" id="meal-submit">保存这一餐</button></div>${original?'<button type="button" class="danger meal-remove-entry" id="meal-remove-entry">移除这条三餐记录</button>':''}</form>`);
 const form=$('#meal-form'),input=$('#meal-photo-file'),status=$('#meal-save-status'),submit=$('#meal-submit'),preview=$('#meal-photo-preview'),cut=$('#meal-cutout');
 function updatePhoto(){preview.innerHTML=photo?`<img src="${esc(sticker||photo)}" alt="食物照片预览">`:icons('photo');cut.disabled=!photo||busy;$('#meal-remove-photo').disabled=!photo||busy}
 function setBusy(value){busy=value;submit.disabled=value;input.disabled=value;saveBusy=value;updatePhoto()}
 modalCloseHook=()=>{saveBusy=false};updatePhoto();
 input.onchange=async()=>{const file=input.files[0];input.value='';if(!file||busy)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024){status.textContent='请选择不超过 20 MB 的 JPG、PNG 或 WebP 图片。';return}setBusy(true);status.textContent='正在整理照片…';try{const data=await resizePhoto(file);if(!form.isConnected)return;photo=data;sticker='';status.textContent='照片已准备好，也可以制作白边贴纸。'}catch{status.textContent='照片没有读取成功，请换一张再试。'}finally{setBusy(false)}};
 $('#meal-remove-photo').onclick=()=>{if(busy)return;photo='';sticker='';updatePhoto()};
 cut.onclick=async()=>{if(!photo||busy)return;setBusy(true);status.textContent='正在本机制作食物贴纸…';try{const engine=await cutoutEngine();const result=await engine.make(photo,text=>{status.textContent=text});if(!form.isConnected)return;sticker=result;status.textContent='食物贴纸做好了。'}catch{status.textContent='贴纸暂时没有做好，仍可使用原照片保存。'}finally{setBusy(false)}};
 setupFoodReferences(form,(food,grams)=>{form.elements.name.value=food.name;form.elements.portion.value=`${grams} g`;form.elements.kcal.value=String(Math.round(food.per100*grams/100));form.querySelector('details').open=false;status.textContent='已按份量填入，可继续修改。'});
 if(original)$('#meal-remove-entry').onclick=()=>{if(busy)return;confirmDialog('移除这份味道？','只移除这条三餐记录，已经获得的伙伴足迹会保留。',()=>{if(saveLifeData({...lifeData,meals:lifeData.meals.filter(r=>r.id!==original.id)})){closeModal();render();toast('三餐记录已移除。')}})};
 form.onsubmit=e=>{e.preventDefault();if(busy)return;const fd=new FormData(form),kcalText=fd.get('kcal'),entry={id:original?.id||crypto.randomUUID(),date:fd.get('date'),type:fd.get('type'),name:fd.get('name').trim(),portion:fd.get('portion').trim(),kcal:kcalText===''?null:Number(kcalText),rating:fd.get('rating'),note:fd.get('note').trim(),photo,sticker};if(saveLifeData({...lifeData,meals:[...lifeData.meals.filter(r=>r.id!==entry.id),entry]})){if(entry.date===localLifeDate()&&JSON.stringify(entry)!==JSON.stringify(original))rewardCompanion();mealDate=entry.date;closeModal();navigate('meals');toast('这一餐，已经收进手账。')}};
}
function companionPage(){
 if(!ensureCompanion())return '<section class="page-intro"><h1>小页还在门口等你。</h1><p>浏览器暂时无法保存相遇记录，请检查存储设置或导入生活备份。</p><button class="outline-button" data-life-import>导入生活备份</button></section>';
 const c=lifeData.companion,date=localLifeDate(),p=companionProgress(c,date),daySet=new Set(c.writingDays),quote=p.todayWritten?'今天的小事我收到啦，放进便签包里了。':'把今天的一点点生活写下来，我陪你慢慢收好。';
 return `<section class="page-intro"><div class="eyebrow">A LITTLE FRIEND IN YOUR JOURNAL</div><h1>从今天起，日常有人一起收藏。</h1><p>这是${esc(c.name)}，一只背着便签包的纸页精灵。每次写下生活，它就更了解你一点。</p></section><div class="companion-layout"><section class="companion-room"><div class="room-window"><span></span></div><div class="room-note">LITTLE DAYS<br>TOGETHER</div><div class="companion-speech" id="companion-speech" role="status">${quote}</div><button class="companion-character" data-companion-touch aria-label="摸摸${esc(c.name)}"><img src="assets/companion/xiaoye-v1.png" alt="原创纸页精灵小页：杏色身体、便签小包，手握铅笔"></button><div class="room-desk"></div><div class="room-book"></div><div class="companion-room-caption">轻轻点一下，和${esc(c.name)}打个招呼</div></section><section class="companion-info"><div class="companion-passport"><div class="eyebrow">OUR FIRST PAGE · 相遇卡</div><h2>${esc(c.name)} <small>纸页精灵</small></h2><dl><div><dt>相遇日 / 生日</dt><dd>${c.metOn}</dd></div><div><dt>一起走过</dt><dd>${p.together} 天</dd></div><div><dt>记录过的日子</dt><dd>${p.days} 天</dd></div><div><dt>连续记录</dt><dd>${p.streak} 天</dd></div></dl><button data-companion-rename>给它起个名字 ↗</button></div><div class="companion-bond"><div><h3>${p.level}</h3><span>累计亲密度 ${p.intimacy} / 100</span></div><progress max="100" value="${p.intimacy}" aria-label="伙伴亲密度">${p.intimacy}%</progress><div class="companion-week">${Array.from({length:7},(_,i)=>{const d=shiftedLifeDate(date,i-6);return `<span class="${daySet.has(d)?'written':''}" title="${d}${daySet.has(d)?' 已记录':' 未记录'}"><b>${daySet.has(d)?'✦':'·'}</b><small>${d.slice(5).replace('-','/')}</small></span>`}).join('')}</div><p>今天${p.todayWritten?'的记录足迹已点亮。':'还没有点亮记录足迹。'}一天记多次，只算一次。</p></div><div class="companion-actions"><button class="solid-button" data-companion-write>写今天的心情</button><button class="outline-button" data-life-view="meals">记一顿好吃的</button></div><details class="companion-rules"><summary>我们怎样变得更亲密？</summary><p>首次进入房间当天就是相遇日。相遇后，保存当天的物品日记、心情、三餐记录或完成目标打卡，每个自然日获得 5 点；和前一天连续记录，再多 2 点，最高 100 点。示例、补记过去、导入备份和反复修改不会额外加分。</p><p>中间休息不会扣掉已有亲密度。连续天数会重新计算，小页会一直在这里等你。足迹保留，不因删除记录而倒退。</p></details><div class="mood-backup-actions"><button data-life-export>导出生活备份</button><button data-life-import>导入生活备份</button></div><p class="small-note">相遇日、名字和亲密度都保存在这台设备的当前浏览器里，记得带走生活备份。</p></section></div>`;
}
const beforeLifeMinePage=minePage;
minePage=function(){return beforeLifeMinePage().replace('<h2>我的手账工具</h2>','<h2>我的手账工具</h2><button class="setting-row" data-life-view="meals"><span>三餐手账<small>记录味道、照片与份量</small></span>'+icons('photo')+'</button><button class="setting-row" data-life-view="companion"><span>我的手账伙伴<small>第一次见面，开启你们的相遇日</small></span>'+icons('heart')+'</button>')};
const beforeLifeRender=render;
render=function(){
 if(view==='meals'||view==='companion'){calendarObserver?.disconnect();document.querySelectorAll('[data-view]').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-current','false')});$('#main').innerHTML=view==='meals'?mealsPage():companionPage()}
 else beforeLifeRender();
 document.querySelectorAll('.life-entry-links [data-life-view]').forEach(b=>{b.classList.toggle('active',b.dataset.lifeView===view);b.setAttribute('aria-current',b.dataset.lifeView===view?'page':'false')});
};
document.addEventListener('click',event=>{
 const target=event.target.closest('button');if(!target)return;
 if(target.dataset.lifeView){navigate(target.dataset.lifeView);return}
 if(target.dataset.mealAdd){openMealEditor(null,target.dataset.mealAdd);return}
 if(target.dataset.mealEdit){const entry=lifeData.meals.find(r=>r.id===target.dataset.mealEdit);if(entry)openMealEditor(entry);return}
 if(target.hasAttribute('data-food-reference')){showModal('<h2 id="dialog-title">食物份量小字典</h2><p class="modal-subtitle">先看食物，再看份量，最后才是一个近似数字。</p>'+foodReferenceContent());setupFoodReferences($('#modal'));return}
 if(target.hasAttribute('data-companion-touch')){const quotes=['我又收好了一颗日常的小星星。','今天也不用写得很完美，一点点就很好。','便签包里，还有留给你的空位。','在呢，陪你把普通日子慢慢记下来。'];$('#companion-speech').textContent=quotes[Math.floor(Math.random()*quotes.length)];target.classList.remove('waving');void target.offsetWidth;target.classList.add('waving');return}
 if(target.hasAttribute('data-companion-write')){openMoodEditor(localLifeDate());return}
 if(target.hasAttribute('data-companion-rename')){showModal(`<h2 id="dialog-title">给纸页精灵起个名字。</h2><form id="companion-name-form" class="form-grid"><label class="full"><span>伙伴名字 · 最多 16 字</span><input name="name" maxlength="16" required value="${esc(lifeData.companion.name)}" aria-label="伙伴名字"></label><button type="submit" class="solid-button full">保存名字</button></form>`);$('#companion-name-form').onsubmit=e=>{e.preventDefault();const name=new FormData(e.target).get('name').trim();if(!name){toast('名字里要有一个字呀。');return}if(saveLifeData({...lifeData,companion:{...lifeData.companion,name}})){closeModal();render();toast('它记住自己的新名字啦。')}};return}
 if(target.hasAttribute('data-life-export')){download(new Blob([JSON.stringify({format:'little-things-life-v1',exportedAt:new Date().toISOString(),...lifeData},null,2)],{type:'application/json'}),`拾物日记-生活备份-${localLifeDate()}.json`);toast('三餐和伙伴足迹，已经打包带走。');return}
 if(target.hasAttribute('data-life-import')){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{const file=input.files[0];if(!file)return;if(file.size>20*1024*1024){toast('生活备份超过 20 MB，请分批整理。');return}try{const raw=JSON.parse(await file.text());if(raw.format!=='little-things-life-v1')throw Error('请选择“导出生活备份”生成的文件');const incoming=validateLifeData(raw),map=new Map(lifeData.meals.map(r=>[r.id,r]));incoming.meals.forEach(r=>map.set(r.id,r));let companion=lifeData.companion;if(incoming.companion){const earliest=companion&&companion.metOn<incoming.companion.metOn?companion.metOn:incoming.companion.metOn;companion={...incoming.companion,metOn:earliest,writingDays:[...new Set([...(companion?.writingDays||[]),...incoming.companion.writingDays])].sort(),foodPurchases:mergeFoodPurchases(companion?.foodPurchases||[],incoming.companion.foodPurchases||[])}}const next=validateLifeData({meals:[...map.values()],companion});const failed=lifeReadFailed;lifeReadFailed=false;if(saveLifeData(next)){render();toast('生活备份已合并，同一条三餐以备份为准。')}else lifeReadFailed=failed}catch(error){toast('导入失败：'+error.message)}};input.click()}
});
document.addEventListener('change',event=>{if(event.target.id==='meal-date'&&validLifeDate(event.target.value)){mealDate=event.target.value;render()}});
window.addEventListener('hashchange',()=>{if(['meals','companion'].includes(location.hash.slice(1))){view=location.hash.slice(1);render()}});
window.addEventListener('storage',event=>{if(event.key===lifeStorageKey||event.key===null){try{lifeData=event.newValue?validateLifeData(JSON.parse(event.newValue)):{meals:[],companion:null};lifeReadFailed=false;if(['meals','companion'].includes(view))render()}catch{lifeReadFailed=true;toast('另一页面的生活数据暂时无法读取。')}}});
if(['meals','companion'].includes(location.hash.slice(1)))view=location.hash.slice(1);
render();
