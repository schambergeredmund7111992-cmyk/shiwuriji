// Original UI icons and goal presets; no image assets from the reference app.
const goalItemGroups={
 '生活':[
  ['toilet','规律如厕','paper'],['teeth','认真刷牙','tooth'],['breakfast','吃早餐','bread'],['medicine','按时用药','medicine'],['vegetables','吃点蔬菜','salad'],
  ['meal','好好吃饭','bowl'],['coffee','喝杯咖啡','coffee'],['water','记得喝水','water'],['milk','喝杯牛奶','milk'],['tea','慢慢喝茶','tea'],
  ['clean','整理房间','broom'],['egg','吃个鸡蛋','egg'],['mood','记录心情','face'],['sleep','早点睡觉','moon'],['wake','早点起床','sun'],['skincare','认真护肤','bottle'],['cook','自己做饭','pot']
 ],
 '学习':[
  ['music','练习乐器','guitar'],['experiment','做个实验','flask'],['homework','完成作业','pencil'],['notes','整理笔记','notebook'],['review','复习知识','book'],
  ['writing','写一点文字','pen'],['painting','练习画画','palette'],['reading','读几页书','book'],['math','练习数学','calculator'],['words','学习单词','letters']
 ],
 '运动':[
  ['pingpong','打乒乓球','paddle'],['meditation','静心冥想','thought'],['volleyball','打排球','volleyball'],['strength','练练力量','dumbbell'],['walking','出门散步','foot'],
  ['baseball','打棒球','baseball'],['swimming','游泳','swim'],['hiking','去爬山','mountain'],['basketball','打篮球','basketball'],['badminton','打羽毛球','shuttle'],
  ['football','踢足球','football'],['running','跑一会儿步','shoe'],['cycling','骑行','bike']
 ],
 '禁止':[
  ['shopping','减少冲动购物','ban-shopping'],['smoking','不吸烟','ban-smoking'],['phone','少刷手机','ban-phone'],['gaming','少玩游戏','ban-gaming'],
  ['takeout','减少点外卖','ban-takeout'],['snacks','少吃零食','ban-snacks'],['alcohol','不喝酒','ban-alcohol'],['anger','少发脾气','ban-anger']
 ]
};
const goalItemCatalog=Object.entries(goalItemGroups).flatMap(([category,items])=>items.map(([id,name,icon])=>({id,category,name,icon})));
const goalItemById=id=>goalItemCatalog.find(item=>item.id===id);
const goalIconShapes={
 paper:'<path d="M18 15h25q9 0 9 10v24H20V27q0-10-8-10Z" fill="#f7f0d9"/><ellipse cx="17" cy="29" rx="8" ry="12" fill="#fffdf5"/><ellipse cx="17" cy="29" rx="3" ry="5"/><path d="M30 20v24m6-18v5m0 6v4"/>',
 tooth:'<path d="M15 13q9-6 17 0 9-6 17 0 7 9 2 21-3 20-10 20-5-1-6-16-4-7-7 0-2 16-7 16-8-1-11-21-4-13 5-20Z" fill="#d8e9ed"/><path d="M16 19q5-3 9 0m-9 4-1 8" stroke="#fffdf5"/>',
 bread:'<path d="M15 25q-9-4-5-12 5-8 14-4 9-6 17 0 10-2 14 5 3 8-6 11v29H15Z" fill="#edcc91"/><path d="M21 24v24h22V23q7-6 3-9-6-2-10 1-7-5-13 0-8-3-7 3Z" fill="#fff5d9"/>',
 medicine:'<path d="M30 13h20v39H30Z" fill="#d6ded0"/><path d="M32 7h16v9H32Z" fill="#fffaf0"/><path d="M37 29h8m-4-4v9"/><path d="M10 44q1-7 8-7h10q7 1 7 7t-7 7H18q-7 0-8-7Z" fill="#e8bd94"/><path d="M22 38v12"/>',
 salad:'<path d="M9 33h46q-3 21-23 21T9 33Z" fill="#f3dfb1"/><path d="M12 32q-7-9 3-12-3-9 7-9 8-9 13 1 13-5 13 6 10 3 4 14Z" fill="#adc39b"/><path d="M19 20l6 9m12-13-4 12m10-3-6 6"/>',
 bowl:'<path d="M12 29q1-9 8-9 5-12 15-6 10-4 12 6 8 1 7 9" fill="#fffaf0"/><path d="M8 30h48q-3 21-24 21T8 30Z" fill="#d0e1e3"/><path d="M25 51v4h14v-4M14 37h35"/>',
 coffee:'<path d="M18 23h28l-3 31H21Z" fill="#d3bda2"/><path d="M13 18h38v8H13Z" fill="#fffaf0"/><path d="M18 12h28v6H18Z" fill="#e0ded4"/><path d="M21 35h22m-21 10h20"/>',
 water:'<path d="M15 11h34l-5 44H20Z" fill="#fffdf5"/><path d="M18 29q8 6 15 0t13 0l-3 25H21Z" fill="#b9d8e2"/><path d="M24 17v7" stroke="#fff"/>',
 milk:'<path d="M17 19l8-10h22l5 11v35H17Z" fill="#d5e6e8"/><path d="M17 21h35m-27-12v12m0 0v34m-7-20h18v12H18" fill="#fff9e8"/>',
 tea:'<path d="M13 30h35v15q-1 9-17 9t-18-9Z" fill="#c4d1b3"/><path d="M48 33q14-2 10 10-2 6-10 5M10 56h43M23 22q-6-5 0-11m13 10q-5-6 0-12"/>',
 broom:'<path d="M31 6l-4 28h8l5-27Z" fill="#d7b987"/><path d="M20 33h22l9 21H11Z" fill="#e6d1a6"/><path d="M23 39l-4 14m11-15v15m6-14 7 14"/>',
 egg:'<path d="M18 14q7-9 14-7 12 3 18 21 13 24-18 26Q4 54 12 33q2-11 6-19Z" fill="#fff6dc"/><circle cx="32" cy="35" r="12" fill="#ecc774"/>',
 face:'<path d="M16 17q16-10 32 0 15 18 0 34-16 11-32-1-13-14 0-33Z" fill="#efe6ce"/><path d="M20 30l5 2m15-2-5 2m-11 9q8 7 16-1"/>',
 moon:'<path d="M43 8q-29 1-31 25-1 23 25 23 14-1 19-15-14 4-22-8T43 8Z" fill="#efd188"/><path d="M49 11v8m-4-4h8"/>',
 sun:'<circle cx="32" cy="32" r="15" fill="#efd18b"/><path d="M32 5v7m0 40v7M5 32h7m40 0h7M13 13l5 5m29 29 5 5M13 51l5-5m29-29 5-5"/>',
 bottle:'<path d="M24 18h17l5 12v24H19V30Z" fill="#dbc6d3"/><path d="M25 9h15v10H25Zm3-5h18m-14 0v5M24 33h17v12H24Z" fill="#fff6eb"/>',
 pot:'<path d="M13 29h38v14q0 11-19 11T13 43Z" fill="#c1cdb5"/><path d="M9 26h46M19 23q12-13 26 0m-14-10h5m-23 20H7v9h6m38-9h6v9h-6"/>',
 guitar:'<path d="M36 7h7v25q13 3 8 16-3 11-16 7-14 4-18-7-5-12 9-16l7-1V15Z" fill="#e3c18b"/><circle cx="35" cy="42" r="6" fill="#fff8e8"/><path d="M37 15v26m-9 10h15M12 12v17q-7 7-9 0t9-6m0-11 8 3v13"/>',
 flask:'<path d="M24 7h16v6h-4v13l17 22q5 9-4 9H15q-9 0-4-9l17-22V13h-4Z" fill="#fffaf0"/><path d="M21 36h23l9 14q2 5-5 5H17q-6 0-4-5Z" fill="#b4d8e4"/><circle cx="28" cy="44" r="2" fill="#fff"/>',
 pencil:'<path d="M15 10h29v44H15Z" fill="#f1e4c5"/><path d="M23 19h13m-13 8h13m-13 8h8M36 46l3-11L53 16l7 5-15 20Z" fill="#e4c078"/>',
 notebook:'<path d="M14 8h37v49H14Z" fill="#a9c8d6"/><path d="M23 8v49m7-38h13v12H30" fill="#fff8e8"/><path d="M10 17h7m-7 11h7m-7 11h7m-7 11h7"/>',
 book:'<path d="M7 12q13-6 25 3 12-9 25-3v39q-14-5-25 4-12-9-25-4Z" fill="#f5e8c6"/><path d="M32 15v40M14 22l11 3m-11 5 11 3m14-9 11-3m-11 12 11-3"/>',
 pen:'<path d="M15 12h34v43H15Z" fill="#fff9e9"/><path d="M21 47l3-12L47 9l8 7-23 27Z" fill="#b5c9d2"/><path d="M24 35l8 8m-17 5h-5"/>',
 palette:'<path d="M30 8C9 9 2 29 13 45q7 11 18 10 9 1 8-7-4-8 4-10 18-1 13-15Q52 7 30 8Z" fill="#ede0bb"/><circle cx="20" cy="22" r="4" fill="#c9d3ad"/><circle cx="35" cy="18" r="4" fill="#b5d4df"/><circle cx="16" cy="35" r="4" fill="#dfa79a"/><path d="M32 47l21-22 6 5-22 21-10 3Z" fill="#c4ab87"/>',
 calculator:'<rect x="13" y="7" width="39" height="50" rx="5" fill="#e8ddbe"/><path d="M20 15h25v11H20Z" fill="#d1dfd4"/><path d="M21 37h8m-4-4v8m13-4h8M21 48h8m9-2h8m-8 5h8"/>',
 letters:'<path d="M14 8h38v49H14Z" fill="#f2ddaa"/><path d="M22 38l9-19 9 19m-14-7h10M11 17h6m-6 13h6m-6 13h6m-6 10h6"/>',
 paddle:'<ellipse cx="27" cy="25" rx="17" ry="19" transform="rotate(30 27 25)" fill="#eed197"/><path d="M19 40 8 54l6 5 12-16" fill="#c3b8a4"/><circle cx="50" cy="46" r="7" fill="#fffaf0"/>',
 thought:'<path d="M15 15q0-11 12-7 8-8 15 1 14-2 13 11 12 9 1 17-2 12-15 8-11 10-19 1-14 5-15-7-11-10 2-18Z" fill="#dbe1ce"/><circle cx="17" cy="53" r="4" fill="#e8dfca"/><circle cx="8" cy="58" r="2"/>',
 volleyball:'<circle cx="32" cy="32" r="25" fill="#d6e7ed"/><path d="M32 7q-10 18 0 25 17 5 23 14M7 30q17 5 25 2 4-13 20-18M20 53q12-10 12-21m-18-17q8 16 14 12m-7 28q11-11 16-18"/>',
 dumbbell:'<path d="M20 28h24v9H20Z" fill="#e3c285"/><path d="M12 17h9v32h-9Zm32 0h9v32h-9Z" fill="#cad5cf"/><path d="M6 24h6v17H6Zm47 0h6v17h-6Z" fill="#f0d9a4"/>',
 foot:'<ellipse cx="32" cy="40" rx="13" ry="18" transform="rotate(25 32 40)" fill="#eed3a1"/><circle cx="19" cy="18" r="5" fill="#eed3a1"/><circle cx="29" cy="12" r="5" fill="#eed3a1"/><circle cx="40" cy="13" r="4" fill="#eed3a1"/><circle cx="49" cy="19" r="4" fill="#eed3a1"/>',
 baseball:'<circle cx="32" cy="32" r="25" fill="#f9f3e7"/><path d="M19 10q20 22 0 44m26-44q-20 22 0 44" stroke="#c88d83"/><path d="M21 17l-6 5m12 6-7 3m8 8-7-1m1 7-5-3m26-25 6 5m-12 6 7 3m-8 8 7-1m-1 7 5-3"/>',
 swim:'<path d="M12 49q5-7 12 0t14 0 14 0M9 57q7-7 14 0t14 0 17 0" stroke="#7fadb9"/><path d="M19 42V10m24 31V10M19 17h24m-24 12h24m-24 10h24"/>',
 mountain:'<path d="M4 52l20-36 12 23 9-15 16 28Z" fill="#adc4b0"/><path d="M17 29l7-13 7 13-7-3Z" fill="#fffaf0"/><circle cx="47" cy="14" r="8" fill="#e9cf85"/>',
 basketball:'<circle cx="32" cy="32" r="25" fill="#e9bd8b"/><path d="M7 32h50M32 7v50M15 14q29 13 35 36M49 14Q20 26 14 50"/>',
 shuttle:'<path d="M13 10l10-4 9 5 8-5 12 4-9 33H22Z" fill="#f9f3e6"/><path d="M23 8l6 34m13-34-6 34m-4-31v31M22 43h21q0 13-10 14-11-1-11-14Z" fill="#dec39a"/>',
 football:'<circle cx="32" cy="32" r="25" fill="#faf4e8"/><path d="M32 21l12 9-5 13H24l-5-13Zm0-14v14M7 26l12 4m-3 22 8-9m23 9-8-9m18-17-13 4" fill="#c5c4b6"/>',
 shoe:'<path d="M11 25l13-15 10 17 8 8 15 5q7 15-6 15H11q-6-1-6-11Z" fill="#e7ce9e"/><path d="M7 47h49M26 23l9-5m-5 13 9-6m-3 13 9-6"/>',
 bike:'<circle cx="16" cy="45" r="12" fill="#fff8e8"/><circle cx="49" cy="45" r="12" fill="#fff8e8"/><path d="M16 45l10-24 14 24H16l19-17h9l5 17m-24-24h-6m21-11h9l-5 18" stroke="#8ca8a6"/>',
 shopping:'<path d="M9 23h47l-6 30H15Z" fill="#e6cfa5"/><path d="M21 25V14q11-15 21 0v11m-18 9v11m8-11v11m8-11v11"/>',
 smoking:'<path d="M6 34h47v12H6Z" fill="#f4e9d4"/><path d="M41 34v12m7-18q-8-6 0-12m8 11q-6-8 0-15"/>',
 phone:'<rect x="18" y="6" width="29" height="51" rx="5" fill="#d2e0e4"/><path d="M24 14h17v32H24Z" fill="#fff8e8"/><path d="M29 52h7"/>',
 gaming:'<path d="M14 22q18-9 36 0l10 23q2 12-9 9L40 43H24L14 54Q2 57 5 45Z" fill="#d8d7e1"/><path d="M14 31h13m-7-7v14"/><circle cx="44" cy="29" r="2" fill="#c9998e"/><circle cx="50" cy="36" r="2" fill="#b5caa7"/>',
 takeout:'<path d="M9 25h46l-5 29H15Z" fill="#ead6a7"/><path d="M7 20h50v7H7Zm8-5q17-18 34 0" fill="#f5ebd3"/><path d="M23 33v13m9-13v13m9-13v13"/>',
 snacks:'<path d="M15 10h34l-4 13 5 30H14l4-30Z" fill="#e8c893"/><circle cx="32" cy="36" r="10" fill="#f8edc7"/><path d="M25 33h14m-13 7h12"/>',
 alcohol:'<path d="M14 23h28v29H14Z" fill="#e4c786"/><path d="M42 27h11v18H42M13 23q-7-10 3-12 5-9 11-3 13-5 14 7 10-2 8 9Z" fill="#fff6e4"/><path d="M23 31v13m10-13v13"/>',
 anger:'<path d="M16 15q18-10 33 1 14 17 0 35-18 12-34-1-12-20 1-35Z" fill="#e4b5a3"/><path d="M20 25l8 7m16-7-8 7m-13 13q9-10 18 0"/>'
};
function goalItemIcon(itemId,category='生活'){
 const item=goalItemById(itemId),fallback={'生活':'sun','学习':'book','运动':'shoe','禁止':'face'}[category]||'sun';
 const key=item?.icon||fallback,ban=key.startsWith('ban-'),shape=goalIconShapes[ban?key.slice(4):key]||goalIconShapes.face;
 return `<svg class="goal-item-icon" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#625b50" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round">${shape}</g>${ban?'<circle cx="32" cy="32" r="28" fill="none" stroke="#caa15f" stroke-width="4"/><path d="M12 12l40 40" stroke="#caa15f" stroke-width="4" stroke-linecap="round"/>':''}</svg>`;
}
function goalItemsPicker(category='生活',selected=''){
 return `<div class="goal-item-picker full"><div class="goal-item-tabs" role="tablist" aria-label="目标项目分类">${Object.keys(goalItemGroups).map(c=>`<button type="button" role="tab" aria-selected="${c===category}" data-goal-item-tab="${c}">${c}</button>`).join('')}</div><div class="goal-item-grid" role="group" aria-label="${category}目标项目">${goalItemCatalog.filter(i=>i.category===category).map(item=>`<button type="button" class="goal-item-choice" data-goal-item="${item.id}" aria-label="${item.name}" aria-pressed="${selected===item.id}"><span>${goalItemIcon(item.id)}</span><small>${item.name}</small></button>`).join('')}</div><div class="goal-item-picked" role="status">${selected&&goalItemById(selected)?`已选择：${goalItemById(selected).name}`:'点选一个项目，或直接填写你自己的目标名称。'}</div></div>`;
}
