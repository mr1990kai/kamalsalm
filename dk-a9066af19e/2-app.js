(function(){
'use strict';
var START='2026-12-04', PER=17, KEY='dk_v1';
var AR=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})};
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
// ---- state
var S;try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){S={}}
S.days=S.days||{};S.goals=S.goals||{};S.appts=S.appts||[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function day(iso){return S.days[iso]||(S.days[iso]={mood:'',notes:'',hours:{},routine:{},cups:0})}
// ---- dates (always Cairo time; ?d=YYYY-MM-DD&t=HH:MM only for preview)
var qs=new URLSearchParams(location.search);
function cairoNow(){
 var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={};
 f.forEach(function(p){o[p.type]=p.value});
 var d=qs.get('d')||(o.year+'-'+o.month+'-'+o.day),t=qs.get('t')||((o.hour==='24'?'00':o.hour)+':'+o.minute);
 return{iso:d,hm:t}}
function parts(iso){var a=iso.split('-').map(Number);return{y:a[0],m:a[1],d:a[2]}}
function utc(iso){var p=parts(iso);return Date.UTC(p.y,p.m-1,p.d)}
function addDays(iso,n){var d=new Date(utc(iso)+n*864e5);return d.toISOString().slice(0,10)}
function dow(iso){return new Date(utc(iso)).getUTCDay()}
function dayNo(iso){return Math.floor((utc(iso)-utc(START))/864e5)+1}
function hijri(iso){try{var p=parts(iso),f=new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).formatToParts(new Date(Date.UTC(p.y,p.m-1,p.d,12))),o={};f.forEach(function(x){o[x.type]=x.value});return{d:+o.day,m:o.month,y:o.year}}catch(e){return null}}
function toMin(hm){var a=hm.split(':').map(Number);return a[0]*60+a[1]}
function prayers(iso){var p=parts(iso),t=Prayer.times(p.y,p.m,p.d),o={};for(var k in t)o[k]=Prayer.fmt(t[k]);return o}
var PN=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
// ---- content (cycles forever)
var WIS=[
['The best way of avenging thyself is not to become like the wrong doer.','أحسن انتقام إنك ماتبقاش زي اللي ظلمك.','ماركوس أوريليوس'],
['If it is not right, do not do it: if it is not true, do not say it.','لو حاجة مش صح ماتعملهاش، ولو مش حقيقة ماتقولهاش.','ماركوس أوريليوس'],
['Take away thy opinion, and then there is taken away the complaint "I have been harmed."','شيل رأيك في اللي حصل، وهتشيل معاه شكوى إنك اتأذيت.','ماركوس أوريليوس'],
['I am rising to the work of a human being.','أنا بصحى عشان أعمل شغل الإنسان، يبقى أزهق ليه؟','ماركوس أوريليوس'],
['Always say less than necessary.','كلامك أقل من اللازم أحسن.','روبرت غرين، القانون ٤ (صياغة بالمعنى)'],
['Do every act of thy life as if it were the last.','اعمل كل حاجة النهارده كأنها آخر مرة.','ماركوس أوريليوس'],
['Win through your actions, never through argument.','اكسب بأفعالك مش بالجدال.','روبرت غرين، القانون ٩ (صياغة بالمعنى)'],
['Let not future things disturb thee, for thou wilt come to them... having with thee the same reason which now thou usest for present things.','ماتشغلش بالك باللي جاي، لما توصله هتواجهه بنفس عقلك اللي معاك دلوقتي.','ماركوس أوريليوس'],
['Be not disgusted, nor discouraged... when thou hast failed, return back again.','ماتزهقش ولا تيأس لو غلطت، ارجع وكمّل من تاني.','ماركوس أوريليوس'],
['Never value anything as profitable to thyself which shall compel thee to break thy promise, to lose thy self-respect.','مفيش مكسب يستاهل إنك تخلف وعدك أو تخسر احترامك لنفسك.','ماركوس أوريليوس'],
['The soul is dyed by the thoughts.','الروح بتتلوّن بالأفكار اللي بتفكر فيها، فخلّي أفكارك حلوة.','ماركوس أوريليوس'],
['Avoid the unhappy and unlucky (Law 10, "Infection").','ابعد عن الناس اللي بتنشر الحزن والنكد، العدوى بتنتقل.','روبرت غرين، القانون ١٠ (صياغة بالمعنى)'],
['Do not act as if thou wert going to live ten thousand years. While it is in thy power, be good.','ماتعيشش كأنك هتعيش ألف سنة. طول ما إنت قادر، كن إنسان كويس.','ماركوس أوريليوس'],
['So much depends on reputation: guard it with your life.','سمعتك أغلى حاجة عندك، احميها بأفعالك.','روبرت غرين، القانون ٥ (صياغة بالمعنى)'],
['If thou art pained by any external thing, it is not this thing that disturbs thee, but thy own judgement about it.','لو حاجة برّه ضايقتك، مش هي اللي ضايقتك، حكمك عليها هو اللي ضايقك، وده في إيدك تغيّره.','ماركوس أوريليوس'],
['Does any one do wrong? It is to himself that he does the wrong.','اللي بيغلط، بيغلط في حق نفسه الأول.','ماركوس أوريليوس'],
['Confine thyself to the present.','خليك في اللحظة اللي إنت فيها.','ماركوس أوريليوس'],
['How much trouble he avoids who does not look to see what his neighbour says or does, but only to what he does himself, that it may be just and pure.','كام وجع دماغ بيوفّره اللي مش بيراقب جاره بيقول إيه وبيعمل إيه، وبيركز إن اللي بيعمله هو يبقى عادل ونضيف.','ماركوس أوريليوس'],
['Begin the morning by saying to thyself, I shall meet with the busy-body, the ungrateful, arrogant, deceitful, envious, unsocial.','ابدأ يومك وإنت عارف إنك هتقابل ناس مزعجة ومش شاكرة. جهّز نفسك وماتتفاجئش.','ماركوس أوريليوس']];
var EX=[['pushup','ضغط (ممكن من على الركبة)','٨ × ٣ مرات'],['squat','سكوات: قعدة وقومة','١٢ × ٣ مرات'],['plank','بلانك: ثبات على الكوعين','٢٠ ثانية × ٣'],['jack','قفز بفتح الرجلين واليدين','٣٠ ثانية × ٣'],['lunge','لانج: خطوة لقدام ونزلة','١٠ لكل رجل']];
function fig(k){var s='stroke="#16463a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"',g;
 if(k==='pushup')g='<circle cx="22" cy="40" r="7" fill="#16463a"/><path d="M30 46 L96 58 M96 58 L112 66 M44 50 L44 70 M62 53 L62 70" '+s+'/><path d="M5 72H115" stroke="#bbb" stroke-width="2"/>';
 else if(k==='squat')g='<circle cx="58" cy="16" r="8" fill="#16463a"/><path d="M58 24 L54 52 L80 58 L80 78 M54 52 L38 62 L50 78 M56 32 L84 40" '+s+'/><path d="M20 80H100" stroke="#bbb" stroke-width="2"/>';
 else if(k==='plank')g='<circle cx="20" cy="44" r="7" fill="#16463a"/><path d="M28 50 L100 60 M30 50 L30 68 L42 68 M100 60 L110 70" '+s+'/><path d="M5 72H115" stroke="#bbb" stroke-width="2"/>';
 else if(k==='jack')g='<circle cx="60" cy="14" r="8" fill="#16463a"/><path d="M60 22 L60 52 L40 80 M60 52 L80 80 M60 30 L30 12 M60 30 L90 12" '+s+'/>';
 else g='<circle cx="55" cy="16" r="8" fill="#16463a"/><path d="M55 24 L55 50 L85 56 L85 80 M55 50 L35 68 L28 82 M55 32 L75 44" '+s+'/><path d="M15 84H105" stroke="#bbb" stroke-width="2"/>';
 return '<svg viewBox="0 0 120 90" width="104" height="78">'+g+'</svg>'}
// routine habits: level 1 starts with the first 3, one more every 14 days
var HAB=[
['top1','بعد الصلاة: كوباية مية واكتب أهم حاجة النهارده','m'],['breath','قبل ما ترد وإنت متضايق: نفس طويل وعدّ لخمسة','a'],
['phone10','١٠ دقايق مع ريتال ومراتك من غير موبايل','e'],['good1','اكتب جملة عن حاجة عدّت كويس','e'],
['sleep','قبل النوم: سيب الموبايل، أذكار النوم، وجهّز بكرة في سطر','e'],
['dhuhr','صلاة الظهر في وقتها','a'],['azm','أذكار الصباح','m'],['ex','تمرين ٥ دقايق','m'],
['tafsir','ورد التفسير (١٧ آية)','a'],['water2','كوباية مية بعد الضهر','a'],['asr','صلاة العصر في وقتها','a'],['aze','أذكار المساء','e']];
var SLOT={m:'الصبح',a:'بعد الضهر',e:'بالليل'};
function level(n){return Math.min(HAB.length,2+Math.floor((Math.max(1,n)-1)/14))}
var CHEER=['كل خطوة صغيرة بتفرق. كمّل يا بطل.','النهارده يوم حلو، وإنت قده.','ابدأ صغير وكمّل، ده الطريق.','إنت بتبني عادات بتفضل معاك.','خطوة النهارده أحسن من كمال مثالي بكرة.','ربنا يعينك، إنت ماشي صح.'];
function routineDone(iso){var n=dayNo(iso),L=level(n),d=S.days[iso];if(!d)return{c:0,t:L};var c=0;for(var i=0;i<L;i++)if(d.routine&&d.routine[HAB[i][0]])c++;return{c:c,t:L}}
function streak(iso){var s=0,k=iso,first=true;for(var i=0;i<4000;i++){var r=routineDone(k);if(dayNo(k)<1)break;if(r.c>=Math.ceil(r.t/2)&&r.c>0)s++;else if(!first)break;first=false;k=addDays(k,-1)}return s}
// ---- Quran
var Q=null,CO={},POD=null,TIPS=[];
function loadTips(){return fetch('tips.json').then(function(r){return r.json()}).then(function(a){TIPS=a}).catch(function(){})}
function loadPod(){return fetch('podcast.json?'+Date.now()).then(function(r){return r.json()}).then(function(a){POD=a}).catch(function(){POD=POD||[]})}
function loadData(){return Promise.all([fetch('quran.json').then(function(r){return r.json()}),fetch('colloq.json').then(function(r){return r.json()})]).then(function(a){Q=a[0];CO=a[1]})}
// ---- ui
var tab=localStorage.getItem('dk_tab')||'today',viewDay=null,tafOff=0,showOrig={};
var T=[['today','اليوم','<path d="M3 11l9-8 9 8v10H3z"/>'],['routine','الروتين','<path d="M5 13l4 4L19 7"/>'],['pod','بودكاست','<path d="M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4"/>'],['sched','الجدول','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],['tafsir','التفسير','<path d="M4 5a3 3 0 013-2h13v16H7a3 3 0 00-3 3zM4 19V5"/>'],['book','دفتري','<path d="M6 3h12v18H6zM9 8h6M9 12h6"/>']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function drop(){return '<svg class="drop" viewBox="0 0 24 24"><path d="M12 2s7 7.5 7 13a7 7 0 01-14 0c0-5.5 7-13 7-13z"/></svg>'}
function render(){
 var now=cairoNow(),iso=now.iso,n=Math.max(1,dayNo(iso)),h=hijri(iso),p=prayers(iso),v=document.getElementById('view'),top=v.scrollTop;
 var tabs=T.map(function(t){return '<button data-t="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'"><svg viewBox="0 0 24 24">'+t[2]+'</svg>'+t[1]+'</button>'}).join('');
 document.getElementById('tabs').innerHTML=tabs;
 v.innerHTML=({today:vToday,routine:vRoutine,sched:vSched,pod:vPod,tafsir:vTafsir,book:vBook})[tab](iso,n,h,p,now);
 v.scrollTop=top;bind(iso,n)}
function head(iso,n,h,title,sub){var dt=parts(iso);return '<div class="hero"><small>'+DAYS[dow(iso)]+' '+AR(dt.d)+' '+MONTHS[dt.m-1]+' '+AR(dt.y)+(h?' · '+AR(h.d)+' '+h.m+' '+AR(h.y)+' هـ':'')+'</small><h1>'+title+'</h1><small>'+sub+'</small></div>'}
function nextPrayer(p,now){var m=toMin(now.hm);for(var i=0;i<PN.length;i++){if(PN[i][0]==='sunrise')continue;if(toMin(p[PN[i][0]])>m)return PN[i]}return null}
function reminders(iso,n,h){var r=[],w=dow(iso);if(w===1||w===4)r.push('صيام يوم '+DAYS[w]+' (سنة)');if(w===5){r.push('سورة الكهف والصلاة على النبي ﷺ');r.push('غسل الجمعة والتطيّب')}
 if(h&&h.d>=13&&h.d<=15)r.push('الأيام البيض ('+AR(h.d)+' من الشهر الهجري)، صيامها سنة (التاريخ الهجري تقريبي)');
 if(n%3===0&&w!==5)r.push('ميعاد الاستحمام النهارده');
 if(!r.length)r.push('أذكار الصباح والمساء، ومكالمة تصل بيها رحمك');return r}
function goalsKey(iso){return iso.slice(0,7)}
function ring(c,t){var r=30,L=2*Math.PI*r,f=t?L*c/t:0;return '<svg width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="'+r+'" fill="none" stroke="#e9e6da" stroke-width="8"/><circle cx="38" cy="38" r="'+r+'" fill="none" stroke="#b8902b" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+f+' '+L+'" transform="rotate(-90 38 38)" style="transition:stroke-dasharray .6s ease"/><text x="38" y="44" text-anchor="middle" font-size="18" font-weight="700" fill="#16463a" font-family="DK">'+AR(c)+'/'+AR(t)+'</text></svg>'}
function tipCard(n){if(!TIPS.length)return '';var t=TIPS[(n-1)%TIPS.length];return '<div class="card"><h3>نصيحة اليوم</h3><div style="font-size:17px;line-height:1.9">'+esc(t.t)+'</div><a class="tog" href="'+esc(t.url)+'" target="_blank" rel="noopener">المصدر: '+esc(t.src)+' (The Art of Manliness)</a></div>'}
var PT=['fajr','dhuhr','asr','maghrib','isha'];
function prayCard(d){var pd=d.pray||{},c=PT.filter(function(k){return pd[k]}).length;
 return '<div class="card"><h3>صلواتي النهارده ('+AR(c)+' من ٥)</h3><div class="pb">'+PT.map(function(k){var nm=PN.filter(function(x){return x[0]===k})[0][1];return '<button class="pbtn'+(pd[k]?' on':'')+'" data-pray="'+k+'">'+(pd[k]?'✓ ':'')+'صليت '+nm+'</button>'}).join('')+'</div><div class="sm" id="pmsg">'+(c?'الحمد لله':'اضغط لما تصلي. من غير حساب ولا لوم.')+'</div></div>'}
var MS={1:['بدايتك حلوة. أول يوم هو أصعب خطوة وإنت عملتها.','يوم جديد وخطوة جديدة، ربنا يبارك فيك.'],
3:['٣ أيام ورا بعض! العادة بدأت تتبني، كمّل بالهدوء ده.','٣ أيام متواصلة، ما شاء الله عليك.'],
7:['أسبوع كامل! ثباتك ده أحلى من أي حماس مؤقت. الحمد لله.','٧ أيام ورا بعض، إنت بتبني حاجة حقيقية.'],
14:['أسبوعين متواصلين! ده بقى جزء من يومك. ربنا يثبتك.','١٤ يوم من الالتزام، ما شاء الله، فخور بيك.'],
21:['٣ أسابيع! العادة بقت أسهل بكتير من الأول.'],
30:['شهر كامل من الثبات! ده إنجاز كبير، الحمد لله وبارك الله فيك.'],
60:['شهرين من الاستمرار! إنت بقيت إنسان منظّم بجد.'],
100:['١٠٠ يوم! حاجة كبيرة جداً، ربنا يتقبل منك ويثبتك.'],
365:['سنة كاملة! ما شاء الله، ربنا يديم عليك الثبات.']};
var GEN=['شغل جميل النهارده، كمّل بهدوء.','الحمد لله، خطوة كمان في الطريق الصح.','الاستمرار أهم من الكمال، وإنت ماشي صح.','كل حاجة صغيرة بتتحسب، ربنا يبارك فيك.','حلو أوي، إنت بتبني عادات بتفضل معاك.','ما شاء الله، نفس هادي وخطوات ثابتة.','ربنا يعينك ويقوّيك، كمّل.','بالراحة وبثبات، وده اللي بيوصّل.'];
function actDay(iso){var d=S.days[iso];if(!d)return false;var p=0;for(var k in(d.pray||{}))if(d.pray[k])p++;var r=0;for(var h in(d.routine||{}))if(d.routine[h])r++;return p>0||r>0||(d.cups||0)>0}
function actStreak(iso){var s=0,k=iso,first=true;for(var i=0;i<4000;i++){if(dayNo(k)<1)break;if(actDay(k))s++;else if(!first)break;first=false;k=addDays(k,-1)}return s}
function encCard(iso,d,n){var st=actStreak(iso),pc=PT.filter(function(k){return d.pray&&d.pray[k]}).length,rd=routineDone(iso),g=S.goals[goalsKey(iso)]||[],m;
 if(!actDay(iso))return '<div class="card enc"><div class="sm" style="font-size:14px;color:#1d2b27">'+(st?'الحمد لله على اللي فات. ابدأ النهارده بأي خطوة صغيرة.':'ابدأ بأي خطوة صغيرة النهارده، وأنا معاك.')+'</div></div>';
 if(MS[st]&&(d.pray&&pc||rd.c||d.cups))m=MS[st][n%MS[st].length];
 else if(pc===5)m='أتممت الصلوات الخمس النهارده، الحمد لله. تقبّل الله منك.';
 else if(d.cups>=8)m='كملت ٨ كوبايات مية، جسمك بيشكرك!';
 else if(rd.c>0&&rd.c===rd.t)m='خلّصت روتين النهارده كله، ما شاء الله!';
 else m=GEN[(n+pc+rd.c+(d.cups||0))%GEN.length];
 return '<div class="card enc"><h3>تشجيع</h3><div class="encm">'+m+'</div>'+(st>1?'<div class="sm">'+AR(st)+' يوم ورا بعض</div>':'')+'</div>'}
function vToday(iso,n,h,p,now){
 var d=day(iso),np=nextPrayer(p,now),w=WIS[(n-1)%WIS.length],e=EX[(n-1)%EX.length],rem=reminders(iso,n,h),rd=routineDone(iso),g=S.goals[goalsKey(iso)]||[],gd=g.filter(function(x){return x.done}).length;
 var ap=S.appts.filter(function(a){return !a.date||a.date>=iso});
 var cups='';for(var i=1;i<=8;i++)cups+='<button class="cup" data-cup="'+i+'" aria-label="كوباية '+i+'"><svg viewBox="0 0 24 28" width="30" height="34"><path d="M5 3h14l-2 22H7z" fill="'+(d.cups>=i?'#2a8fbd':'none')+'" stroke="#2a8fbd" stroke-width="2" stroke-linejoin="round"/></svg></button>';
 return head(iso,n,h,'دفتر كمال','اليوم '+AR(n)+' · طنطا')+'<div class="pad pull">'+
 '<div class="card next">'+(np?'<div><small>الصلاة الجاية</small><br><span class="n">'+np[1]+'</span></div><b>'+p[np[0]]+'</b>':'<div><small>كل الصلوات خلصت</small><br><span class="n">فجر بكره '+p.fajr+'</span></div>')+'</div>'+
 '<div class="pr">'+PN.filter(function(x){return x[0]!=='sunrise'}).map(function(x){return '<div class="'+(np&&np[0]===x[0]?'on':'')+'">'+x[1]+'<b>'+p[x[0]]+'</b></div>'}).join('')+'</div>'+
 prayCard(d)+encCard(iso,d,n)+
 '<div class="card cheer" data-go="routine"><div class="ring">'+ring(rd.c,rd.t)+'<div><h3 style="margin:0">روتين النهارده</h3><div class="sm" style="font-size:14px;color:#1d2b27">'+CHEER[n%CHEER.length]+'</div></div></div></div>'+
 '<div class="card"><h3>اليوم كان إزاي؟</h3><div class="mood">'+[['good','حلو'],['ok','عادي'],['bad','وحش']].map(function(m){return '<button data-mood="'+m[0]+'" class="'+(d.mood===m[0]?'sel':'')+'">'+m[1]+'</button>'}).join('')+'</div></div>'+
 tipCard(n)+'<div class="card"><h3>حكمة اليوم</h3><div style="font-size:17px;line-height:1.9">'+esc(w[1])+'</div><div class="sm" style="direction:ltr;text-align:left;margin-top:4px">'+esc(w[0])+'</div><div class="sm">'+esc(w[2])+'</div></div>'+
 '<div class="row"><div class="card"><h3>فكّرني</h3>'+rem.map(function(x){return '• '+esc(x)}).join('<br>')+'</div></div>'+
 '<div class="card"><h3>'+drop()+' شرب المية ('+AR(d.cups)+' من ٨)</h3><div style="display:flex;justify-content:space-between">'+cups+'</div><div class="sm">اضغط على كوباية كل ما تشرب. فكّر نفسك كل ساعتين.</div></div>'+
 '<div class="card"><h3>رياضة ٥ دقايق، يلا يا بطل</h3><div style="display:flex;gap:12px;align-items:center">'+fig(e[0])+'<div><b>'+e[1]+'</b><br>'+e[2]+'<br><span class="sm">سخّن خفيف، ولو في وجع وقّف.</span></div></div></div>'+
 '<div class="card" data-go="book"><h3>أهداف الشهر</h3>'+(g.length?AR(gd)+' من '+AR(g.length)+' اتعملوا<div class="bar"><div style="width:'+(gd/g.length*100)+'%"></div></div>':'<span class="sm">لسه مكتبتش أهداف الشهر ده. اضغط واكتب.</span>')+'</div>'+
 (ap.length?'<div class="card"><h3>مواعيد مهمة</h3>'+ap.slice(0,4).map(function(a){return '• '+esc(a.t)+(a.date?' <span class="sm">('+a.date+')</span>':'')}).join('<br>')+'</div>':'')+
 '<div class="card"><h3>ملاحظات وتفاصيل اليوم</h3><textarea id="notes" rows="5" placeholder="اكتب هنا...">'+esc(d.notes)+'</textarea></div></div>'}
function vRoutine(iso,n){
 var d=day(iso),L=level(n),rd=routineDone(iso),sk=streak(iso),nextIn=14-((n-1)%14);
 var out=head(iso,n,null,'روتيني','صغير ويكبر معاك')+'<div class="pad pull"><div class="card cheer"><h3>سلسلة الأيام</h3>'+(sk?'<b style="font-size:28px;color:#16463a">'+AR(sk)+'</b> يوم متتاليين':'<b style="color:#16463a">ابدأ النهارده</b>')+'<br><span class="sm">اليوم يتحسب لما تخلّص نص الخطوات على الأقل. لو فاتك يوم، ابدأ من جديد من غير زعل.</span><div class="ring" style="margin-top:8px">'+ring(rd.c,rd.t)+'<span class="sm">خطوات النهارده</span></div></div>';
 ['m','a','e'].forEach(function(s){var items=HAB.slice(0,L).filter(function(x){return x[2]===s});if(!items.length)return;
  out+='<div class="sec">'+SLOT[s]+'</div><div class="card">'+items.map(function(x){var on=d.routine[x[0]];return '<div class="chk '+(on?'done':'')+'" data-hab="'+x[0]+'"><i>'+(on?'✓':'')+'</i><span>'+x[1]+'</span></div>'}).join('')+'</div>'});
 out+=tipCard(n)+'<div class="card"><span class="sm">المستوى '+AR(L-1)+'. بنبدأ بخطوتين، وكل أسبوعين بتتضاف خطوة جديدة'+(L<HAB.length?' (الخطوة الجاية بعد '+AR(nextIn)+' يوم)':' (وصلت لكل الخطوات)')+'.</span></div></div>';return out}
function vSched(iso,n,h,p,now){
 var d=day(iso),cur=Math.floor(toMin(now.hm)/60),pm={};PN.forEach(function(x){var hh=Math.floor(toMin(p[x[0]])/60);(pm[hh]=pm[hh]||[]).push(x[1]+' '+p[x[0]])});
 var rows='';for(var hh=0;hh<24;hh++){var lab=hh===0?'١٢ ص':hh<12?AR(hh)+' ص':hh===12?'١٢ ظ':AR(hh-12)+' م';
  rows+='<div class="h"><div class="t">'+lab+'</div><div class="c '+(pm[hh]?'p ':'')+(hh===cur?'now':'')+'">'+(pm[hh]?'<div class="pl">'+pm[hh].join(' · ')+'</div>':'')+'<input type="text" data-hr="'+hh+'" value="'+esc(d.hours[hh]||'')+'" placeholder="'+(pm[hh]?'':'اكتب هنا...')+'"></div></div>'}
 return head(iso,n,h,'جدول اليوم','اكتب على أي ساعة. الساعة الحالية متعلّمة')+'<div class="pad" style="margin-top:-14px">'+rows+'<div class="sm" style="text-align:center">مواقيت الصلاة لطنطا (طريقة الهيئة المصرية العامة للمساحة)</div></div>'}
function vTafsir(iso,n,h,p){
 var N=Q?Q.length:6236,start=((n-1+tafOff)*PER),round=Math.floor(start/N)+1,idx=((start%N)+N)%N;
 var body='';if(!Q)body='<div class="card">بيحمّل...</div>';else{var last=-1;
  for(var i=0;i<PER;i++){var k=(idx+i)%N,v=Q[k],key=v[0]+':'+v[1];
   if(v[1]===1||i===0){if(i===0||v[1]===1){body+='<div class="sn">'+esc(v[4])+'</div>';if(v[1]===1&&v[0]!==1&&v[0]!==9)body+='<div class="bis">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>'}}
   var has=CO[key],orig=showOrig[key]||!has;
   body+='<div class="vc"><div class="v">'+esc(v[2])+' ﴿'+AR(v[1])+'﴾</div><span class="bd '+(orig?'o':'')+'">'+(orig?'التفسير الميسر (الأصلي)':'التفسير الميسر بكلام مبسّط')+'</span><div class="tf">'+esc(orig?v[3]:has)+'</div>'+(has?'<button class="tog" data-o="'+key+'">'+(orig?'ارجع للمبسّط':'شوف الميسر الأصلي')+'</button>':'<div class="sm">النسخة المبسّطة لآية دي هتتضاف قريب. ده نص الميسر الأصلي.</div>')+'</div>'}}
 return head(iso,n,h,'تفسير اليوم','ختمة رقم '+AR(round)+' · '+AR(PER)+' آية'+(tafOff?' · يوم '+AR(n+tafOff):''))+'<div class="pad pull"><div class="card" style="display:flex;gap:8px"><button class="btn alt sm" data-taf="-1" style="flex:1">اليوم اللي فات</button><button class="btn alt sm" data-taf="0" style="flex:1">ورد النهارده</button><button class="btn alt sm" data-taf="1" style="flex:1">اليوم الجاي</button></div>'+body+'</div>'}
function vPod(iso,n,h){
 var body=POD===null?'<div class="card">بيحمّل...</div>':!POD.length?'<div class="card"><span class="sm">مفيش حلقات لسه. هتظهر هنا كل يوم.</span></div>':POD.slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,60).map(function(p){var dt=parts(p.date);
  return '<div class="card"><span class="bd">'+esc(p.show)+'</span> <span class="sm">'+AR(dt.d)+' '+MONTHS[dt.m-1]+' '+AR(dt.y)+'</span><div style="font-weight:700;margin:4px 0">'+esc(p.title)+'</div><div class="tf" style="white-space:pre-line">'+esc(p.text)+'</div>'+(p.link?'<a class="tog" href="'+esc(p.link)+'" target="_blank" rel="noopener">المصدر الأصلي (بالإنجليزي)</a>':'')+'</div>'}).join('');
 return head(iso,n,h,'بودكاست','ترجمة بالعامية المصرية كل يوم')+'<div class="pad pull">'+body+'</div>'}
function vBook(iso,n,h){
 var k=goalsKey(iso),g=S.goals[k]||[],mn=MONTHS[parts(iso).m-1]+' '+AR(parts(iso).y);
 return head(iso,n,h,'دفتري','أهدافي ومواعيدي')+'<div class="pad pull"><div class="card"><h3>أهداف شهر '+mn+'</h3>'+(g.length?g.map(function(x,i){return '<div class="chk '+(x.done?'done':'')+'" data-g="'+i+'"><i>'+(x.done?'✓':'')+'</i><span>'+esc(x.t)+'</span><button class="x" data-gx="'+i+'">×</button></div>'}).join(''):'<span class="sm">ابدأ بهدف أو اتنين بس. الشهر الجديد بيبدأ فاضي لوحده.</span>')+'<div style="display:flex;gap:6px;margin-top:8px"><input type="text" id="gin" placeholder="هدف جديد..."><button class="btn sm" id="gadd">زوّد</button></div></div>'+
 '<div class="card"><h3>مواعيد مهمة</h3>'+(S.appts.length?S.appts.map(function(a,i){return '<div class="chk"><span>'+esc(a.t)+(a.date?' <span class="sm">('+a.date+')</span>':'')+'</span><button class="x" data-ax="'+i+'">×</button></div>'}).join(''):'<span class="sm">مفيش مواعيد.</span>')+'<input type="text" id="ain" placeholder="ميعاد جديد..." style="margin-top:8px"><div style="display:flex;gap:6px;margin-top:6px"><input type="date" id="adate" style="flex:1;font:inherit;border:1.5px solid #d9d6c9;border-radius:12px;padding:8px"><button class="btn sm" id="aadd">زوّد</button></div></div>'+
 '<div class="card"><h3>نسخة احتياطية</h3><div class="sm" style="margin-bottom:8px">كل اللي بتكتبه محفوظ على موبايلك بس. لو مسحت بيانات المتصفح هيضيع، فخد نسخة من وقت لوقت.</div><button class="btn alt" id="exp">احفظ نسخة احتياطية</button><label class="btn alt" style="margin-top:8px">رجّع نسخة<input type="file" id="imp" accept=".json" hidden></label></div></div>'}
function bind(iso,n){
 var v=document.getElementById('view');
 var nt=document.getElementById('notes');if(nt)nt.oninput=function(){day(iso).notes=nt.value;save()};
 v.querySelectorAll('[data-hr]').forEach(function(i){i.oninput=function(){day(iso).hours[i.dataset.hr]=i.value;save()}});
 v.querySelectorAll('[data-mood]').forEach(function(b){b.onclick=function(){day(iso).mood=b.dataset.mood;save();render()}});
 v.querySelectorAll('[data-pray]').forEach(function(b){b.onclick=function(){var d=day(iso);d.pray=d.pray||{};var k=b.dataset.pray;d.pray[k]=!d.pray[k];save();render();if(d.pray[k]){var m=document.getElementById('pmsg');if(m){m.textContent='الحمد لله، تقبّل الله';m.style.color='#1d6b57'}}}}); 
 v.querySelectorAll('[data-cup]').forEach(function(b){b.onclick=function(){var d=day(iso),c=+b.dataset.cup;d.cups=d.cups===c?c-1:c;save();render()}});
 v.querySelectorAll('[data-hab]').forEach(function(b){b.onclick=function(){var r=day(iso).routine;r[b.dataset.hab]=!r[b.dataset.hab];save();render()}});
 v.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go)}});
 v.querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){showOrig[b.dataset.o]=!showOrig[b.dataset.o];render()}});
 v.querySelectorAll('[data-taf]').forEach(function(b){b.onclick=function(){var x=+b.dataset.taf;tafOff=x===0?0:tafOff+x;render();v.scrollTop=0}});
 var gk=goalsKey(iso);
 var ga=document.getElementById('gadd');if(ga)ga.onclick=function(){var i=document.getElementById('gin');if(i.value.trim()){(S.goals[gk]=S.goals[gk]||[]).push({t:i.value.trim(),done:false});save();render()}};
 v.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(e){if(e.target.dataset.gx)return;var g=S.goals[gk][+b.dataset.g];g.done=!g.done;save();render()}});
 v.querySelectorAll('[data-gx]').forEach(function(b){b.onclick=function(){S.goals[gk].splice(+b.dataset.gx,1);save();render()}});
 var aa=document.getElementById('aadd');if(aa)aa.onclick=function(){var i=document.getElementById('ain');if(i.value.trim()){S.appts.push({t:i.value.trim(),date:document.getElementById('adate').value||''});save();render()}};
 v.querySelectorAll('[data-ax]').forEach(function(b){b.onclick=function(){S.appts.splice(+b.dataset.ax,1);save();render()}});
 var ex=document.getElementById('exp');if(ex)ex.onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='daftar-kamal-backup-'+iso+'.json';a.click()};
 var im=document.getElementById('imp');if(im)im.onchange=function(){var f=im.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{S=JSON.parse(r.result);save();render();alert('تم')}catch(e){alert('الملف مش صحيح')}};r.readAsText(f)}}
function go(t){tab=t;localStorage.setItem('dk_tab',t);document.getElementById('view').scrollTop=0;render()}
document.getElementById('tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)go(b.dataset.t)});
if(qs.get('tab'))tab=qs.get('tab');
loadData().then(function(){render()});loadTips().then(function(){render()});loadPod().then(function(){if(tab==='pod')render()});render();
setInterval(function(){var a=document.activeElement;if(a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'))return;render()},60000);

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
})();
