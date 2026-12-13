const campusBackgrounds=[{id:2,name:'湖上双鹅'},{id:5,name:'林间石阶'},{id:7,name:'绿荫长阶'}];
const backgroundKey='little-things-background-v1';
let currentBackground=5,customBackground='',modalCloseHook=null;
function readBackground(value){
 try{const saved=JSON.parse(value),id=typeof saved==='object'&&saved?saved.id:saved;
 const photo=typeof saved?.customPhoto==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(saved.customPhoto)&&saved.customPhoto.length<1800000?saved.customPhoto:'';
 return {id:id==='custom'&&photo?'custom':campusBackgrounds.some(bg=>bg.id===id)?id:5,photo};
 }catch{return {id:5,photo:''}}
}
try{const saved=readBackground(localStorage.getItem(backgroundKey));currentBackground=saved.id;customBackground=saved.photo}catch{}
const campusPhoto=(id,photo=customBackground)=>id==='custom'?photo:`assets/backgrounds/campus-${String(id).padStart(2,'0')}.jpg`;
const backgroundName=id=>id==='custom'?'我的校园照片':campusBackgrounds.find(bg=>bg.id===id)?.name||'林间石阶';
function applyCampusBackground(id,photo=customBackground){
 if(id==='custom'?!photo:!campusBackgrounds.some(bg=>bg.id===id))return;
 document.documentElement.style.setProperty('--campus-photo',`url("${campusPhoto(id,photo)}")`);
 document.documentElement.dataset.campusBackground=String(id);
}
applyCampusBackground(currentBackground);
function backgroundSettingRow(){return `<button class="setting-row background-setting" data-campus-picker><span>更换背景<small>${backgroundName(currentBackground)} · 可上传自己的校园照片</small></span>${icons('photo')}</button>`}
function compressCampusPhoto(file){return new Promise((resolve,reject)=>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){reject(Error('请选择 JPG、PNG 或 WebP 照片'));return}
 if(file.size>20*1024*1024){reject(Error('照片超过 20 MB，请先缩小后上传'));return}
 const img=new Image(),url=URL.createObjectURL(file);
 img.onload=()=>{try{
  const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f6f3e9';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let photo=canvas.toDataURL('image/jpeg',.82);if(photo.length>=1800000)photo=canvas.toDataURL('image/jpeg',.6);
  if(photo.length>=1800000)throw Error('照片较复杂，请换一张尺寸更小的照片');resolve(photo);
 }catch(error){reject(error)}finally{URL.revokeObjectURL(url)}};
 img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('无法读取照片，请换一张 JPG、PNG 或 WebP 图片'))};img.src=url;
})}
function openCampusBackgrounds(){
 let selected=currentBackground,draftPhoto=customBackground,uploading=false;
 showModal(`<h2 id="dialog-title">把校园，放进日常里。</h2><p class="modal-subtitle">选择一幅自然风景，或上传属于你学校的照片，让手账带上自己的校园记忆。</p><div class="background-preview" id="background-preview"><span>磨砂效果预览</span></div><section class="background-upload" aria-label="上传校园背景"><h3>我的校园，我来定。</h3><p>上传教学楼、操场或窗外的一角，预览专属的磨砂背景。</p><small>支持 JPG / PNG / WebP，最大 20 MB。照片自动压缩，仅保存在当前浏览器。</small><label class="outline-button background-upload-button">${icons('plus')}上传我的校园照片<input class="file-input" id="campus-photo-file" type="file" accept="image/jpeg,image/png,image/webp"></label><p id="background-upload-status" role="status" aria-live="polite"></p></section><div class="background-choices" role="group" aria-label="背景选择">${campusBackgrounds.map(bg=>`<button type="button" class="background-choice" data-campus-choice="${bg.id}" aria-label="背景：${bg.name}" aria-pressed="false"><img src="${campusPhoto(bg.id)}" alt="${bg.name}" loading="lazy"><span>${bg.name}${bg.id===5?'<small>默认</small>':''}</span><i aria-hidden="true">✓</i></button>`).join('')}<button type="button" class="background-choice" data-campus-choice="custom" aria-label="我的校园照片" aria-pressed="false" ${draftPhoto?'':'hidden'}><img alt="我上传的校园照片"><span>我的校园照片<small>自定义</small></span><i aria-hidden="true">✓</i></button></div><div class="background-picker-footer"><p id="background-selection" role="status"></p><button type="button" class="solid-button" id="save-background">使用这张背景</button></div>`);
 const preview=document.querySelector('#background-preview'),input=document.querySelector('#campus-photo-file'),save=document.querySelector('#save-background'),status=document.querySelector('#background-upload-status');
 modalCloseHook=()=>applyCampusBackground(currentBackground);
 function update(){
  applyCampusBackground(selected,draftPhoto);preview.style.setProperty('--preview-photo',`url("${campusPhoto(selected,draftPhoto)}")`);
  document.querySelector('#background-selection').textContent=`已选择 · ${backgroundName(selected)}`;
  document.querySelectorAll('[data-campus-choice]').forEach(choice=>{const chosen=choice.dataset.campusChoice===String(selected);choice.classList.toggle('selected',chosen);choice.setAttribute('aria-pressed',String(chosen));if(choice.dataset.campusChoice==='custom'){choice.hidden=!draftPhoto;if(draftPhoto)choice.querySelector('img').src=draftPhoto}});
 }
 update();
 document.querySelectorAll('[data-campus-choice]').forEach(button=>button.onclick=()=>{selected=button.dataset.campusChoice==='custom'?'custom':Number(button.dataset.campusChoice);update()});
 input.onchange=async()=>{
  const file=input.files[0];if(!file||uploading)return;uploading=true;input.disabled=true;save.disabled=true;status.textContent='正在处理照片…';
  try{const photo=await compressCampusPhoto(file);if(!input.isConnected)return;draftPhoto=photo;selected='custom';update();status.textContent='预览已准备好，点击「使用这张背景」保存。'}
  catch(error){if(input.isConnected)status.textContent=error.message||'照片处理失败，请换一张照片'}
  finally{uploading=false;input.disabled=false;save.disabled=false;input.value=''}
 };
 save.onclick=()=>{
  if(uploading)return;
  try{localStorage.setItem(backgroundKey,JSON.stringify({id:selected,customPhoto:draftPhoto}))}catch{status.textContent='浏览器存储空间不足或不可用，背景尚未保存。请尝试更小的照片，或先导出手账备份。';return}
  currentBackground=selected;customBackground=draftPhoto;closeModal();render();toast('背景已保存，下次打开也会保留');
 };
}
document.addEventListener('click',event=>{if(event.target.closest('[data-campus-picker]'))openCampusBackgrounds()});
window.addEventListener('storage',event=>{if(event.key===backgroundKey||event.key===null){const saved=readBackground(event.newValue);currentBackground=saved.id;customBackground=saved.photo;applyCampusBackground(currentBackground);if(typeof view!=='undefined'&&view==='mine')render()}});
