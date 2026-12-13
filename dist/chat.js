const xiaoyeChatKey='little-things-chat-v1';
const xiaoyeChatStickers=[
 {id:'hello',name:'嗨，我在',group:'日常'}, {id:'meal',name:'开饭啦',group:'日常'}, {id:'sleep',name:'晚安啦',group:'日常'},
 {id:'study',name:'认真学习',group:'学习'}, {id:'cheer',name:'给你加油',group:'学习'},
 {id:'happy',name:'开心转圈',group:'心情'}, {id:'hug',name:'抱抱你',group:'心情'}, {id:'tired',name:'让我歇会',group:'心情'}
];
const xiaoyeStickerPath=id=>`assets/companion/stickers/${id}.png`;
const xiaoyeSticker=id=>xiaoyeChatStickers.find(s=>s.id===id);
let xiaoyeMessages=[],xiaoyeChatReadFailed=false,chatDraft='',chatStickersOpen=true,chatStickerGroup='全部';
function validateXiaoyeChat(messages){
 if(!Array.isArray(messages)||messages.length>2000)throw Error('聊天备份格式不正确，最多支持 2000 条消息');
 const ids=new Set();return messages.map(m=>{
  if(!m||typeof m.id!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(m.id)||ids.has(m.id)||!['user','xiaoye'].includes(m.sender)||!['text','sticker'].includes(m.type)||typeof m.sentAt!=='string'||!Number.isFinite(Date.parse(m.sentAt)))throw Error('消息编号、时间或发送者不正确');
  ids.add(m.id);
  if(m.type==='text'&&(typeof m.text!=='string'||!m.text.trim()||m.text.length>1000)||m.type==='sticker'&&!xiaoyeSticker(m.stickerId))throw Error('聊天文字或表情编号不正确');
  return {id:m.id,sender:m.sender,type:m.type,sentAt:new Date(m.sentAt).toISOString(),text:m.type==='text'?m.text:'',stickerId:m.type==='sticker'?m.stickerId:'',source:m.sender==='xiaoye'?'preset':'user'};
 });
}
try{const raw=localStorage.getItem(xiaoyeChatKey);if(raw)xiaoyeMessages=validateXiaoyeChat(JSON.parse(raw))}catch{xiaoyeChatReadFailed=true;setTimeout(()=>toast('叨叨聊暂时无法读取，原聊天记录未覆盖，请尝试导入聊天备份。'),800)}
function commitXiaoyeChat(next){
 if(xiaoyeChatReadFailed){toast('原聊天记录暂时无法读取，请先导入备份，避免覆盖。');return false}
 try{const checked=validateXiaoyeChat(next);localStorage.setItem(xiaoyeChatKey,JSON.stringify(checked));xiaoyeMessages=checked;return true}catch(error){toast(error.name==='QuotaExceededError'?'浏览器空间不足，消息还没发出，请先导出备份。':error.message||'消息没有保存成功，请检查浏览器存储设置。');return false}
}
function xiaoyePresetReply(type,value){
 const stickerReplies={hello:{text:'嗨，我在！今天想把哪件小事放进便签包？'},meal:{text:'开饭啦！慢慢吃，喜欢的味道也可以记进三餐手账。'},sleep:{text:'晚安，把没做完的事留给明天。今天也辛苦啦。'},study:{text:'陪你翻开这一页。先做一小段，再给自己歇一会儿。'},cheer:{stickerId:'cheer'},happy:{stickerId:'happy'},hug:{stickerId:'hug'},tired:{text:'可以歇一会儿，今天不用什么都做完。'}};
 if(type==='sticker')return stickerReplies[value]||{stickerId:'hello'};
 if(/晚安|睡觉|困了/.test(value))return {stickerId:'sleep'};
 if(/累|疲惫|休息|忙/.test(value))return {text:'先给自己留一点喘口气的时间。我把这一小段日常收好了。'};
 if(/难过|不开心|烦|委屈|伤心/.test(value))return {stickerId:'hug'};
 if(/开心|快乐|太棒|成功|完成/.test(value))return {stickerId:'happy'};
 if(/学习|考试|作业|读书|复习/.test(value))return {text:'先从眼前一小步开始。要不要给自己安排一个刚刚好的小目标？'};
 if(/吃|午饭|晚饭|早餐|饿/.test(value))return {stickerId:'meal'};
 const replies=['这件小事，我好好收下啦。还有什么想说的，可以慢慢写。','原来今天有这样一个片段。谢谢你把它留在这里。','便签包里又多了一页你的日常，我会替你收好。'];
 const index=xiaoyeMessages.filter(m=>m.sender==='user').length%replies.length;return {text:replies[index]};
}
function sendXiaoyeMessage(type,value){
 if(type==='text'){value=String(value).trim();if(!value||value.length>1000)return}else if(!xiaoyeSticker(value))return;
 const sentAt=new Date().toISOString(),reply=xiaoyePresetReply(type,value),user={id:crypto.randomUUID(),sender:'user',type,text:type==='text'?value:'',stickerId:type==='sticker'?value:'',sentAt};
 const answer={id:crypto.randomUUID(),sender:'xiaoye',type:reply.stickerId?'sticker':'text',text:reply.text||'',stickerId:reply.stickerId||'',sentAt,source:'preset'};
 if(commitXiaoyeChat([...xiaoyeMessages,user,answer])){if(type==='text')chatDraft='';rewardCompanion();render();const list=$('#xiaoye-chat-log');if(list)list.scrollTop=list.scrollHeight;if(type==='text')$('#xiaoye-chat-input')?.focus()}
}
function chatStickerPicker(){return `<section class="xiaoye-sticker-picker" aria-label="小页表情包" ${chatStickersOpen?'':'hidden'}><header><span>小页的小表情</span><small>点一下直接发送</small></header><div class="xiaoye-sticker-tabs" role="tablist" aria-label="表情包分类">${['全部','日常','学习','心情'].map(group=>`<button type="button" role="tab" aria-selected="${chatStickerGroup===group}" data-chat-sticker-group="${group}">${group}</button>`).join('')}</div><div class="xiaoye-sticker-grid">${xiaoyeChatStickers.filter(s=>chatStickerGroup==='全部'||s.group===chatStickerGroup).map(s=>`<button type="button" data-chat-send-sticker="${s.id}" aria-label="发送表情：${s.name}"><img src="${xiaoyeStickerPath(s.id)}" alt="小页表情：${s.name}" loading="lazy"><span>${s.name}</span></button>`).join('')}</div></section>`}
function xiaoyeChatPage(){
 if(!ensureCompanion())return extraBack()+'<div class="notice">暂时无法保存小页的相遇记录，请检查浏览器存储设置。</div>';
 const c=lifeData.companion,todayCount=xiaoyeMessages.filter(m=>m.sender==='user'&&dateString(new Date(m.sentAt))===localLifeDate()).length;
 let previousDay='';
 const messages=xiaoyeMessages.map(m=>{const day=dateString(new Date(m.sentAt)),separator=day!==previousDay?`<div class="xiaoye-chat-date">${day===localLifeDate()?'今天 · ':''}${day}</div>`:'';previousDay=day;const name=m.sender==='user'?(c.guardianName||'我'):c.name;
  return separator+`<article class="xiaoye-message ${m.sender==='user'?'from-me':'from-xiaoye'}"><div class="xiaoye-message-avatar">${m.sender==='xiaoye'?'<img src="assets/companion/xiaoye-v1.png" alt="小页头像">':c.guardianAvatar?`<img src="${c.guardianAvatar}" alt="我的头像">`:icons('me')}</div><div class="xiaoye-message-body"><small>${esc(name)}${m.sender==='xiaoye'?' · 预设回信':''}</small><div class="xiaoye-message-content ${m.type==='sticker'?'is-sticker':''}">${m.type==='text'?esc(m.text):`<img src="${xiaoyeStickerPath(m.stickerId)}" alt="${xiaoyeSticker(m.stickerId).name}">`}</div><time>${new Date(m.sentAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</time></div></article>`;
 }).join('');
 return `${extraBack()}<section class="page-intro"><div class="eyebrow">LITTLE WORDS, A LITTLE COMPANY</div><h1>和${esc(c.name)}，叨叨聊。</h1><p>不必想好开场白，一句日常、一张表情，都是今天的心情。</p></section><section class="xiaoye-chat-shell"><header class="xiaoye-chat-header"><div><img src="assets/companion/xiaoye-v1.png" alt="小页"><span><strong>${esc(c.name)}的便签信箱</strong><small>相遇第 ${companionProgress(c).together} 天 · 今天 ${todayCount} 条叨叨</small></span></div><button class="outline-button" data-life-view="companion">回小页的房间</button></header><div class="xiaoye-chat-notice">本机陪伴聊天 · 小页使用预设短句与表情回信，暂未接入在线 AI 或真人。文字和表情记录仅保存在当前浏览器。</div>${xiaoyeChatReadFailed?'<div class="notice">原聊天记录暂时无法读取，尚未覆盖。请先导入聊天备份。</div>':''}<div class="xiaoye-chat-log" id="xiaoye-chat-log" role="log" aria-label="和小页的聊天记录" aria-live="polite" aria-relevant="additions">${messages||`<div class="xiaoye-chat-empty"><img src="assets/companion/xiaoye-v1.png" alt="等你说话的小页"><h2>我在这儿，等你一句日常。</h2><p>先发一张「嗨，我在」，或者说说今天的小事吧。</p></div>`}</div><div class="xiaoye-chat-composer"><div class="xiaoye-chat-quick"><button type="button" data-chat-quick="今天有件小事想和你分享。">分享今天</button><button type="button" data-chat-quick="我完成了今天的小目标！">今天完成啦</button><button type="button" data-chat-quick="今天有点累，想歇一会儿。">歇一会儿</button></div><form id="xiaoye-chat-form"><label class="file-input" for="xiaoye-chat-input">想对小页说的话</label><textarea id="xiaoye-chat-input" name="message" maxlength="1000" rows="2" placeholder="想说的话，慢慢写……" aria-label="想对小页说的话">${esc(chatDraft)}</textarea><button class="solid-button" type="submit" id="xiaoye-chat-send" ${chatDraft.trim()?'':'disabled'}>发送</button></form><div class="xiaoye-chat-tools"><button type="button" class="outline-button" data-chat-toggle-stickers aria-expanded="${chatStickersOpen}">${icons('me')}小页表情包</button><small>Enter 发送 · Shift + Enter 换行</small><span id="xiaoye-chat-count">${chatDraft.length}/1000</span></div>${chatStickerPicker()}</div><footer class="xiaoye-chat-backups"><button data-chat-export>导出聊天备份</button><button data-chat-import>导入聊天备份</button><span>聊天备份包含文字和表情编号。</span></footer></section>`;
}
const beforeChatRender=render;
render=function(){
 if(view==='chat'){calendarObserver?.disconnect();document.querySelectorAll('[data-view],.life-entry-links button').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-current','false')});$('#main').innerHTML=xiaoyeChatPage();
  const form=$('#xiaoye-chat-form'),input=$('#xiaoye-chat-input');if(form){form.onsubmit=e=>{e.preventDefault();sendXiaoyeMessage('text',input.value)};input.oninput=()=>{chatDraft=input.value;$('#xiaoye-chat-send').disabled=!chatDraft.trim();$('#xiaoye-chat-count').textContent=`${chatDraft.length}/1000`};input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(input.value.trim())form.requestSubmit()}};const log=$('#xiaoye-chat-log');log.scrollTop=log.scrollHeight}
 }else beforeChatRender();
};
const beforeChatRecords=recordsPage;
recordsPage=function(){return beforeChatRecords().replace('<div class="home-extra-shortcuts">','<div class="home-extra-shortcuts"><button data-chat-open>'+icons('me')+'叨叨聊</button>')};
const beforeChatMine=minePage;
minePage=function(){return beforeChatMine().replace('<h2>我的手账工具</h2>','<h2>我的手账工具</h2><button class="setting-row" data-chat-open><span>和小页叨叨聊<small>说句日常，发张原创小页表情</small></span>'+icons('me')+'</button>')};
const beforeChatCompanion=companionPage;
companionPage=function(){return beforeChatCompanion().replace('<div class="companion-extra-links">','<div class="companion-extra-links"><button class="solid-button" data-chat-open>和小页叨叨聊</button>')};
document.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 if(button.hasAttribute('data-chat-open')){navigate('chat');return}
 if(button.hasAttribute('data-chat-toggle-stickers')){chatStickersOpen=!chatStickersOpen;button.setAttribute('aria-expanded',String(chatStickersOpen));$('.xiaoye-sticker-picker').hidden=!chatStickersOpen;return}
 if(button.dataset.chatStickerGroup){chatStickerGroup=button.dataset.chatStickerGroup;$('.xiaoye-sticker-picker').outerHTML=chatStickerPicker();return}
 if(button.dataset.chatSendSticker){sendXiaoyeMessage('sticker',button.dataset.chatSendSticker);return}
 if(button.dataset.chatQuick){chatDraft=button.dataset.chatQuick;const input=$('#xiaoye-chat-input');input.value=chatDraft;input.oninput();input.focus();return}
 if(button.hasAttribute('data-chat-export')){if(xiaoyeChatReadFailed){toast('聊天记录尚未读取成功，暂时无法导出。');return}download(new Blob([JSON.stringify({format:'little-things-chat-v1',messages:xiaoyeMessages},null,2)],{type:'application/json'}),`拾物日记-叨叨聊-${localLifeDate()}.json`);toast('文字和表情记录已一起收进备份。');return}
 if(button.hasAttribute('data-chat-import')){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{const file=input.files[0];if(!file)return;if(file.size>10*1024*1024){toast('聊天备份超过 10 MB，请分批整理。');return}try{const data=JSON.parse(await file.text());if(data.format!=='little-things-chat-v1')throw Error('请选择叨叨聊备份');const incoming=validateXiaoyeChat(data.messages),map=new Map(xiaoyeMessages.map(m=>[m.id,m]));incoming.forEach(m=>map.set(m.id,m));const next=validateXiaoyeChat([...map.values()].sort((a,b)=>a.sentAt.localeCompare(b.sentAt))),oldFailed=xiaoyeChatReadFailed;xiaoyeChatReadFailed=false;if(commitXiaoyeChat(next)){render();toast('聊天备份已合并，同一条消息以备份为准。')}else xiaoyeChatReadFailed=oldFailed}catch(error){toast('导入失败：'+error.message)}};input.click()}
});
window.addEventListener('hashchange',()=>{if(location.hash==='#chat'){view='chat';render()}});
window.addEventListener('storage',event=>{if(event.key===xiaoyeChatKey||event.key===null){try{xiaoyeMessages=event.newValue?validateXiaoyeChat(JSON.parse(event.newValue)):[];xiaoyeChatReadFailed=false;if(view==='chat'&&$('#overlay').hidden)render()}catch{xiaoyeChatReadFailed=true;toast('另一页面的聊天记录暂时无法读取。')}}});
render();
