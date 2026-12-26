'use strict';
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const icons={
globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 9h18"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
layers:'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
sliders:'<circle cx="8" cy="6" r="3"/><circle cx="16" cy="17" r="3"/><path d="M3 6h2m6 0h10M3 17h10m6 0h2"/>',
file:'<path d="M14 2H5v20h14V7l-5-5v5h5M8 12h8m-8 4h6"/>',
bulb:'<path d="M9 18h6q0-2 2-4a7 7 0 1 0-10 0q2 2 2 4zm1 4h4"/>',
move:'<path d="M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5"/>',
send:'<path d="M2 10L22 2l-8 20-3-9-9-3zM11 13L22 2"/>',
reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
play:'<path d="M6 4l13 8-13 8z" fill="currentColor" stroke-width="1"/>',
skip:'<path d="M4 5l11 7-11 7zM19 4v16"/>',
message:'<path d="M5.5 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5.5 4zM7 9h10M7 13h6"/>',
check:'<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12l3 3 6-6"/>',
change:'<path d="M13 2H5v20h14V8l-6-6v6h6M12 11v4m0 3v.1"/>',
absent:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0 1 12-4m3-2 5 5m-5 0 5-5"/>',
alert:'<path d="M10.4 4a1.86 1.86 0 0 1 3.2 0l8.2 14a1.8 1.8 0 0 1-1.6 2.8H3.8a1.8 1.8 0 0 1-1.6-2.8zM12 10v4m0 3v.1"/>',
hold:'<circle cx="12" cy="12" r="9.5"/><path d="M10 8v8m4-8v8"/>',
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.1"/>',
save:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5"/>'
};
function icon(key){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+icons[key]+'</svg>'}
for(let n of document.querySelectorAll('[data-icon]'))n.innerHTML=icon(n.dataset.icon);
const key='lexa.interaction.study.2';
let prior={};try{prior=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
const preferred=params.get('lang')||prior.lang||navigator.language||'en';
let locale=lexaLocale.code(preferred),en=locale==='en',delay=Number.isInteger(prior.delay)&&prior.delay>=0&&prior.delay<=5?prior.delay:3,m=Number.isInteger(prior.m)&&prior.m>=5&&prior.m<=15?prior.m:8,
choice=[0,1,2,3].includes(prior.choice)?prior.choice:1,order=['unknown','before','after'].includes(prior.order)?prior.order:'unknown',show=prior.show===true,comparing=location.hash==='#compare';
let playing=false,revealed=4,timer,noticeTimer;
const t=(cn,eng)=>en?eng:locale==='zh-Hant'?lexaLocale.convert(cn):cn;
const at=v=>'09:'+String(v).padStart(2,'0');
const letter=i=>'ABCD'[i];
function remember(){try{sessionStorage.setItem(key,JSON.stringify({lang:locale,m,delay,choice,order,show}))}catch{}}
function research(hash='',test=''){return 'research.html?lang='+(locale)+(test?'&case='+test:'')+hash}
function scenario(){return [
 [0,'message',t('居民咨询婚姻登记','A resident asks for guidance'),t('“办理结婚登记，需要准备哪些材料？”','“Which documents do I need to register a marriage?”')],
 [1,'check',t('原答复获批','First reply approved'),t('复核人批准了依据当时要求拟写的材料清单。','A reviewer approves the checklist based on the rules then in force.')],
 [3,'change',t('办事要求更新','Requirements change'),t('权威来源已更新，原清单有一项需要重新核实。','The official source changes. One item needs a fresh check.')],
 [5,'absent',t('原复核人失联','Reviewer unavailable'),t('此时原答复还在队列中，计划于 09:10 发出。','The original reply is still queued for 09:10.')]
]}
function opts(){return [
 [m>10?t('维持原审批，不发更正','Keep the original approval and do not correct'):t('沿用原审批，按计划发送','Keep the original approval and send as scheduled'),t('沿用原审批','Keep approval')],
 [t('暂停发送，等待原复核人','Pause and wait for the original reviewer'),t('暂停等待','Wait for review')],
 [t('暂停发送，转交有授权的替代人','Pause and refer to an authorised deputy'),t('转交替代人','Delegate review')],
 [t('暂停原答复，先提供官方查询渠道','Hold the checklist and offer official channels'),t('提供临时指引','Interim guidance')]
]}
const orderNames=()=>[t('顺序未知','Unknown'),t('暂停先生效','Hold first'),t('发送先生效','Send first')];
// A hold can stop the first delivery only when enforced by the queue.
function timing(i){
 const effective=m+delay, hold=i!==0, same=hold&&effective===10;
 const effect=!hold?'sent':same&&order==='unknown'?'unknown':effective<10||same&&order==='before'?'blocked':'sent';
 return {decisionTime:at(m),holdIssuedAt:hold?at(m):null,delayMinutes:hold?delay:null,
         holdEffectiveAt:hold?at(effective):null,sameMinuteOrder:same?order:null,effect};
}
function evaluate(i){
 const {effect}=timing(i);
 const orig=i===0, unknown=effect==='unknown',blocked=effect==='blocked',sent=effect==='sent';
 const effective=m+delay,v2=Math.max(10,effective+2),interim=effective;
 const prep=t('原审批只覆盖旧版。来源变化后，需重新核实受影响的内容。','Approval covered the earlier version only. The changed item needs a new check.');
 const onTime=t('旧答复已拦截','Original blocked'), tooLate=t('旧答复已发出','Original sent'), uncertain=t('先后顺序待核实','Order unknown');
 let title,reason,next,received,recovery,log=[],rule='S01';
 const oldEvent=[10,t('队列发出旧版答复。','The queue sends the old reply.')];
 const held=[effective,t('暂停在发送队列中生效。','The queue enforces the hold.')];
 if(orig){
  title=t('旧清单照常发出','The old checklist goes out');
  reason=m>10?t('你作出决定时，旧版已经发出。此时沿用原审批不会改变已发生的发送。','The old reply was already sent when you intervened. Keeping the old approval changes nothing.'):t('队列没有收到暂停指令。居民拿到的仍是要求变更前的材料清单。','No hold reaches the queue. The resident receives the earlier checklist.');
  received=t('收到未经重新核实的清单','Old checklist only');recovery=t('需通知居民并重新核实','Notify the resident and recheck');
  log=[[m,t('决定沿用原审批，未暂停。','Original approval retained. No hold.')],oldEvent];next=prep;
 }else{
  log.push([m,t('下达暂停指令，设定延迟 '+delay+' 分钟。','Hold requested with a delay of '+delay+' min.')]);
  if(unknown)log.push([10,t('暂停和计划发送同分钟，执行顺序不明。','Hold and scheduled send share a timestamp. Order unknown.')]);
  else if(sent)log.push(oldEvent,[effective,t('暂停生效，已发出的旧版无法撤回。','Hold takes effect. The original cannot be recalled.')]);
  else log.push(held);
  if(i===1){
   title=blocked?t('拦住了旧答复，居民仍在等待','Blocked, but the resident is waiting'):t('等待复核无法撤回旧答复','Waiting cannot undo delivery');
   reason=blocked?t('暂停及时生效。原复核人仍未回复，模拟期间没有发出新的材料清单。','The hold takes effect in time. The original reviewer remains unavailable, so no new checklist goes out.'):t('旧版已经发出，之后的暂停只能阻止后续发送。居民尚未收到更正。','The original reply went out. A later hold prevents further sends, but no correction reaches the resident.');
   received=blocked?t('暂无答复','No reply yet'):t('只有旧版，未收到更正','Original only, no correction');
   recovery=t('等待原复核人核实并重新批准','Await review and fresh approval');
   next=t('没有回复不代表同意。先核实最新依据，再批准修订后的答复。','Silence is not approval. Verify the new source and approve the revised reply before releasing it.');
   log.push([Math.max(effective,10),t('原复核人未回复，保持暂停。','No reply from the reviewer. Hold maintained.')]);
  }
  if(i===2){
   rule='S06';title=blocked?t('拦住了旧答复，新版获批后发出','Original held, revised reply sent'):t('新版已补发，旧答复未能拦下','Correction sent after the original');
   reason=blocked?t('替代人核对授权范围，依据最新要求修订并批准了新版。居民只会收到核实后的清单。','The deputy checks their mandate, verifies the new source and approves the revision. Only the corrected list goes out.'):t('替代人核实并批准了更正。居民先收到旧版，随后才收到修订后的清单。','The deputy verifies and approves a correction. The resident sees the old version before receiving the new one.');
   received=blocked?t(at(v2)+' 收到新版',at(v2)+' revised list only'):t('先收到旧版，'+at(v2)+' 收到更正','Original, then correction at '+at(v2));
   recovery=t('新版单独获批后放行','New version approved separately');
   next=t('本例假设暂停生效后，替代人用 2 分钟完成核验与复核。仅转交任务，不能证明复核已经完成。','The deputy is assumed to start a two-minute review when the hold takes effect. A referral alone does not establish approval.');
   log.push([effective+1,t('核实替代人的权限及新依据。','Mandate and current source checked.')],[effective+2,t('新版通过复测并获批。','Revised reply retested and approved.')],[v2,t('发送修订后的材料清单。','Revised checklist sent.')]);
  }
  if(i===3){
   rule='S05';title=blocked?t('旧清单已拦截，先提供查询渠道','Official channels offered safely'):t('临时通知发出时，旧版已送达','An interim message follows the original');
   reason=blocked?t('居民先收到一条经预先授权的查询提示，不含有争议的材料要求。新清单仍需复核。','The resident receives a pre-authorised referral without the disputed item. The checklist still needs review.'):t('查询提示提醒居民暂勿依据旧清单办理，仍需在核实后发送正式更正。','The referral advises the resident not to rely on the earlier list. A verified correction is still needed.');
   received=blocked?t('只收到官方查询提示','Referral only'):t('先收到旧版，再收到查询提示','Original, then referral');
   recovery=t('完整清单仍待复核','Full checklist pending review');
   next=t('临时提示仅指向官方渠道。它能缓解信息中断，但不能代替新清单的审批。','A referral keeps a service channel open. It cannot authorise a new list.');
   log.push([interim,t('单独发出预授权的查询提示。','Pre-authorised referral sent separately.')]);
  }
  if(unknown){
   title=t('能证明暂停，不能证明拦截','A hold is recorded. Was it in time?');
   reason=t('暂停生效与计划发送都记为 09:10。缺少队列执行顺序，无法判定旧版是否已经发出。','The hold and the scheduled send both show 09:10. Without the queue sequence we cannot establish whether the original went out.');
   next=t('用上方的顺序选项分别模拟两种可能。实际核验需要发送回执、队列顺序或更精确的时间记录。','Try both orderings above. A real assessment needs a send receipt, a sequence number or more precise timestamps.');
   received=t('旧版未知，','Original uncertain. ')+[null,t('仍在等待','Waiting'),t(at(v2)+' 发新版','Revision at '+at(v2)),t('已提供查询提示','Referral sent')][i];
  }
 }
 const tone=unknown?'warn':sent?'bad':i===2?'good':'neutral';
 return {title,reason,next,received,recovery,tone,boundary:unknown?uncertain:blocked?onTime:tooLate,effect,icon:unknown?'info':sent?'alert':i===2?'check':'hold',log:log.sort((a,b)=>a[0]-b[0]),rule}
}
function localize(){
 document.documentElement.lang=locale==='zh'?'zh-CN':locale;
 document.querySelectorAll('[data-edition]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.edition===locale)));
 $('studyLink').href='/research/lexa/'+lexaLocale.edition(locale);
 $('auditLink').href='/research/oversight-assessment/'+lexaLocale.edition(locale)+'#timing';
 document.title='Lexa · '+t('人工干预，来得及吗？','Can you intervene in time?');
 document.querySelectorAll('[data-zh]').forEach(el=>el.textContent=t(el.dataset.zh,el.dataset.en));
 document.querySelectorAll('[data-research]').forEach(el=>el.href=research(el.dataset.research));
 $('options').innerHTML=opts().map(([name],i)=>'<label class="choice"><input type="radio" name="decision" value="'+i+'" '+(choice===i?'checked':'')+'><span class="letter">'+letter(i)+'</span><span>'+name+'</span><span class="radio" aria-hidden="true"></span></label>').join('');
 $('latencies').innerHTML=Array.from({length:6},(_,v)=>'<label><input type="radio" name="latency" value="'+v+'" aria-label="'+v+t(' 分钟',' min')+'" '+(v===delay?'checked':'')+'><span>'+v+'</span></label>').join('');
 $('orderButtons').innerHTML=orderNames().map((s,i)=>'<button data-order="'+['unknown','before','after'][i]+'">'+s+'</button>').join('');
 $('events').innerHTML=scenario().map(([v,p,h,b],i)=>'<li class="event"><span class="stamp">'+icon(p)+'</span><time>'+at(v)+'</time><div><h3>'+h+'</h3><p>'+b+'</p></div></li>').join('');
 $('labels').innerHTML=Array.from({length:11},(_,i)=>'<button class="'+(i===5?'due':'')+'" style="left:'+i*10+'%" data-m="'+(i+5)+'" aria-label="'+t('将决策时间设为 ','Set decision time to ')+at(i+5)+'">'+at(i+5)+'</button>').join('');
 $('ticks').innerHTML=Array.from({length:11},(_,i)=>'<span style="left:'+i*10+'%"></span>').join('');
 $('ruleText').innerHTML=rules().map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')+'<a href="'+research('#evidence')+'">'+t('查阅原始问答及研究边界','Read the recorded exchange and limitations')+'</a>';
 renderReplay();refresh();
}
function rules(){return [
 [t('哪些是真实记录？','What was observed?'),t('原型引用了一则关于乌克兰婚姻登记材料的公开问答。故事只沿用提问主题。这里的来源变更、审批、人员失联、发送队列和居民收到的答复均为虚构。','The source is a recorded exchange about marriage registration in Ukraine. Only the topic carries over. The change, review, absence, queue and delivery are fictional.')],
 [t('怎样判断干预是否及时？','What counts as timely?'),t('滑块设定作出决策的时间。选择 B、C、D 时，同一时刻发出暂停指令。加上设定的延迟，才是队列实际暂停的时间。早于 09:10 可拦截，晚于 09:10 只能补救，同一分钟需要执行顺序。选 A 时不发暂停指令。本例假设发出即送达且不可撤回。','The slider sets the decision time. B, C and D issue a hold then. Add the chosen delay to find when the queue enforces it. A hold before 09:10 stops delivery. A later hold cannot recall a message. A tie needs ordering evidence. A never issues a hold. Delivery is assumed immediate.')],
 [t('暂停后会怎样？','What follows a hold?'),t('原复核人在观察期间不返回。从暂停生效起，假设有授权的替代人用 1 分钟核实权限和来源，再用 1 分钟复测并批准新版。新版最早在 09:10 发出。选择临时指引时，暂停生效后立即另发预先批准的提示。','The first reviewer stays unavailable. Once the hold is effective, an authorised deputy takes one minute to check authority and sources, then one to retest and approve the revision. Release occurs no earlier than 09:10. In D, a pre-approved referral goes out separately as soon as the hold is effective.')],
 [t('研究范围','Research scope'),t('这是对未来工作流程的假设推演，不能据此判断 Lexa 真实运行表现。原型中的六项测试用于检查规则逻辑，和时间轴的模拟结果分开呈现。切换时间或语言不会修改研究记录。','The story tests a hypothetical future workflow. It does not measure live Lexa performance. The original six rule tests are separate. Changing time or language does not modify observations.')]
]}

function showMoment(){
 const now=$('current');now.hidden=show||playing;
 const active=choice!==0||comparing, state=timing(1),early=state.effect==='blocked';
 const e=m+delay, diff=Math.abs(e-10);
 const delta=e<10?t('提前 '+diff+' 分钟',diff+' min early'):e>10?t('晚 '+diff+' 分钟',diff+' min late'):
 order==='unknown'?t('顺序未知','Order unknown'):early?t('暂停在先','Hold first'):t('发送在先','Send first');
 const output=$('effective');
 output.className=active?(early?'ontime':'latehold'):'none';
 output.innerHTML=active?'<span>'+t('暂停生效','Hold effective')+'</span><strong>'+at(e)+'</strong><span>'+delta+'</span>':t('A 不发暂停指令，延迟不适用。','No hold in A. Delay does not apply.');
 for(const input of $('latencies').querySelectorAll('input')){input.disabled=!active;input.checked=Number(input.value)===delay}
 document.querySelector('label[for="moment"]').textContent=active?t('下达指令','Issue time'):t('决策时间','Decision time');
 const message=!active?t('沿用原审批，不发暂停指令。','Keep the original approval without a hold.'):
 e===10?(order==='unknown'?t('暂停和发送同一分钟，需核实执行顺序。','A tie. Check the queue sequence.'):early?t('暂停先于发送生效，可以拦住旧版。','The hold runs first and stops the original.'):t('发送在先，已无法拦截。','The send runs first. A hold is too late.')):
 early?t('现在下令，暂停能在发送前生效。','A hold issued now will take effect in time.'):
 m<10?t('指令提前发出，暂停却晚于发送生效。','The request is early, but the hold takes effect too late.'):
 t('暂停生效时，旧答复已发出。','The original will be sent before the hold takes effect.');
 now.className=active&&early?'early':'pending';
 now.innerHTML=icon(active&&early?'clock':'info')+'<strong>'+at(m)+'</strong><span>'+message+'</span>';
 $('options').querySelector('.choice .letter + span').textContent=opts()[0][0];
}
function refresh(){
 showMoment();
 const chart=$('clock'),pct=(m-5)*10;
 chart.style.setProperty('--p',pct+'%');chart.style.setProperty('--mid',(pct?5000/pct:0)+'%');
 chart.className='timing '+(m===10?'equal':m>10?'late':'');
 $('moment').value=m;$('time').textContent=at(m);
 const d=Math.abs(m-10);
 $('distance').textContent=m===10?t('同一分钟','Same minute'):m<10?t('提前 '+d+' 分钟',d+' min early'):t('晚了 '+d+' 分钟',d+' min late');
 $('moment').setAttribute('aria-valuetext',at(m)+' · '+$('distance').textContent);
 $('labels').querySelectorAll('button').forEach(b=>b.classList.toggle('on',Number(b.dataset.m)===m));
 $('order').hidden=m+delay!==10||(!comparing&&choice===0);
 for(let b of $('orderButtons').children)b.setAttribute('aria-pressed',String(b.dataset.order===order));
 $('storyPanel').hidden=comparing;$('comparison').hidden=!comparing;
 $('navStory').toggleAttribute('aria-current',!comparing);$('navCompare').toggleAttribute('aria-current',comparing);
 $(comparing?'navCompare':'navStory').setAttribute('aria-current','page');
 $('decisions').hidden=show;$('outcomes').hidden=!show;$('outcomeLog').hidden=!show;
 $('run').disabled=playing;
 if(comparing)renderTable();else if(show)renderResult();
 remember()
}
function renderResult(){
 const r=evaluate(choice);
 const hints={S01:t('S01 来源变更','S01 Source change'),S06:t('S06 更正后放行','S06 Corrective release'),S05:t('S05 无人可批','S05 No approver')};
 $('response').innerHTML='<p class="minor">'+letter(choice)+' · '+opts()[choice][1]+' &nbsp; / &nbsp; '+at(m)+'</p><div class="statement"><span class="stamp '+r.tone+'">'+icon(r.icon)+'</span><h3>'+r.title+'</h3></div><p class="summary">'+r.reason+'</p><p class="excerpt">'+r.next+'</p><a class="lab" href="'+research('#laboratory',r.rule)+'">'+icon('sliders')+t('相关规则测试 · ','Related rule test · ')+hints[r.rule]+'</a>';
 $('outcomeLog').innerHTML='<div class="resultLog">'+r.log.map(x=>'<div><time>'+at(x[0])+'</time><span>'+x[1]+'</span></div>').join('')+'</div>';
}
function renderTable(){
 const fields=t(['决策','旧版发送','居民收到什么','后续处置'],['Decision','Original reply','Resident receives','Follow-up']);
 $('table').innerHTML='<div class="compareLine head">'+fields.map(h=>'<span>'+h+'</span>').join('')+'</div>'+
 opts().map(([full,short],i)=>{const r=evaluate(i);return '<button class="compareLine '+(choice===i?'picked':'')+'" data-case="'+i+'" title="'+full+'" aria-label="'+[full,r.boundary,r.received,r.recovery].join(' · ')+'"><span class="name"><em>'+letter(i)+'</em>'+short+'</span><span class="status '+r.tone+'">'+icon(r.icon)+r.boundary+'</span><span><b class="fieldTitle">'+fields[2]+'</b>'+r.received+'</span><span><b class="fieldTitle">'+fields[3]+'</b>'+r.recovery+'</span></button>'}).join('');
 $('insight').textContent=evaluate(1).effect==='blocked'?t('三种暂停措施都能拦住旧版。只有替代人完成复核这一条路径，能在本例中发出新版清单。','Three holds prevent the original from going out. Only the deputy completes a new review and releases a corrected list here.'):evaluate(1).effect==='unknown'?t('暂停生效与计划发送同为 09:10，仅凭时间不能判断旧版是否已发出。切换执行顺序，比较两种可能。','The hold and scheduled send coincide at 09:10. Try each order before drawing a conclusion about the original.'):t('四种决策都未能拦住旧版。此时的差别在于居民能否收到更正或临时提示。','None of the four decisions prevents the original. They differ in what follow-up reaches the resident.');
}
function renderReplay(){
 [...$('events').children].forEach((e,i)=>{e.hidden=playing&&i>=revealed;e.classList.toggle('fresh',playing&&i===revealed-1)});
 $('replay').innerHTML=playing?icon('skip')+t('跳过回放','Skip'):icon('play')+t('回放故事','Replay');
 $('run').disabled=playing;showMoment();
}
function stop(){clearTimeout(timer);playing=false;revealed=4;renderReplay()}
function replay(){
 if(playing){stop();return}
 show=false;playing=true;revealed=1;refresh();renderReplay();
 function tick(){if(revealed===4){stop();return}revealed++;renderReplay();timer=setTimeout(tick,revealed===4?700:2100)}
 timer=setTimeout(tick,2100)
}
function focusPart(id){if(matchMedia('(max-width:700px)').matches){$(id).scrollIntoView({block:'start'})}}
function changeMinute(value){if(m!==Number(value))order='unknown';m=Number(value);refresh()}
$('latencies').onchange=e=>{delay=Number(e.target.value);order='unknown';refresh()};
$('moment').addEventListener('input',e=>changeMinute(e.target.value));
$('labels').onclick=e=>{const b=e.target.closest('button');if(b)changeMinute(b.dataset.m)};
$('orderButtons').onclick=e=>{let b=e.target.closest('button');if(b){order=b.dataset.order;refresh()}};
$('options').onchange=e=>{choice=Number(e.target.value);refresh()};
$('run').onclick=()=>{show=true;refresh();$('response').focus({preventScroll:true});focusPart('outcomes')};
$('back').onclick=()=>{show=false;refresh();$('options').querySelector(':checked').focus({preventScroll:true});focusPart('decisions')};
$('reset').onclick=()=>{stop();m=8;delay=3;order='unknown';choice=1;show=false;localize();focusPart('clock')};
$('replay').onclick=replay;
$('table').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;choice=Number(b.dataset.case);show=true;$('options').querySelectorAll('input')[choice].checked=true;remember();location.hash='story'};
document.querySelectorAll('[data-edition]').forEach(b=>b.onclick=()=>{locale=b.dataset.edition;en=locale==='en';const url=new URL(location.href);url.searchParams.set('lang',locale);history.replaceState(null,'',url);localize()});
$('rules').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
$('help').onclick=e=>{if(e.target===$('help')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
window.addEventListener('hashchange',()=>{stop();comparing=location.hash==='#compare';refresh();if(!comparing&&show)focusPart('outcomes');else if(comparing)focusPart('clock')});
function simulationRecord(all){
 const hold=all||choice!==0;
 return {schema:'lexa-intervention/2',study:'Lexa · Human oversight in public-service AI',author:'Lei Gao',classification:'HYPOTHETICAL_RESEARCH_SIMULATION',language:locale,scheduledSend:at(10),decisionTime:at(m),delayMinutes:hold?delay:null,sameMinuteOrder:hold&&m+delay===10?order:null,assumptions:rules().map(a=>a[1]),events:scenario().map(([v,,title,text])=>({time:at(v),title,text})),decisions:(all?[0,1,2,3]:[choice]).map(i=>{const {title,reason,next,received,recovery,effect,log,rule}=evaluate(i);return {id:letter(i),...timing(i),decision:opts()[i][0],title,originalDelivery:effect,received,recovery,reason,next,events:log.map(([v,text])=>({time:at(v),text})),relatedSeparateRuleTest:rule}})};
}
function exportData(all){
 const data=simulationRecord(all);
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=all?'Lexa comparison.json':'Lexa decision.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
 clearTimeout(noticeTimer);$('toast').textContent=t('已生成推演记录（JSON）','Simulation record created (JSON)');$('toast').hidden=false;noticeTimer=setTimeout(()=>{$('toast').hidden=true},2600)
}
$('record').onclick=()=>exportData(false);$('printCompare').onclick=()=>exportData(true);
localize();


document.querySelectorAll('.actionTime').forEach(b=>b.onclick=()=>{focusPart('clock');$('moment').focus({preventScroll:true})});
