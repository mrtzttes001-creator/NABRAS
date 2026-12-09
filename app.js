"use strict";
(() => {
 const $=id=>document.getElementById(id);
 const input=$("contentInput"), analyze=$("analyzeBtn"), clear=$("clearBtn"), error=$("formError"), panel=$("resultPanel");
 if(!input||!analyze||!clear||!panel||!window.NABRASAnalyzer){
  if(error){error.textContent="تعذر تحميل مكونات التحقق. حدّث الصفحة وحاول مرة أخرى.";error.hidden=false;}
  return;
 }
 let currentType="link",language="ar",currentResult=null,lastReport="";
 const copyButton=$("copyResultBtn"),copyStatus=$("copyStatus");
 const i18n={
 ar:{
  eyebrow:"وعيٌ رقمي يبدأ بخطوة",headline:["قبل أن تثق،","تحقّق."],lead:"افهم الإشارات خلف الروابط والرسائل والعروض الرقمية. نَبْراس يساعدك على التمهّل، ورؤية ما يستحق الانتباه قبل اتخاذ القرار.",trust:"تحليل توعوي يشرح المؤشرات — وليس ضماناً مطلقاً للأمان.",
  scanKicker:"مساحة التحقق",scanTitle:"ما الذي تريد فحصه؟",link:"رابط",message:"رسالة",job:"عرض عمل",shopping:"عرض شراء",
  inputLabel:{link:"الصق الرابط الذي تريد التحقق منه",message:"الصق الرسالة التي تريد تحليلها",job:"الصق تفاصيل عرض العمل",shopping:"الصق تفاصيل العرض أو المتجر"},
  noOpen:"لن نفتح الرابط تلقائياً",analyze:"ابدأ التحقق",clear:"مسح",copy:"نسخ التقرير",copied:"تم نسخ التقرير.",copyFailed:"تعذر النسخ تلقائياً؛ انسخ التقرير يدوياً.",preliminary:"تحليل محلي أولي",
  disclaimer:"النتيجة مبنية على قواعد محلية وليست اتصالاً بقواعد تهديدات مباشرة. لا تثبت أن المحتوى آمن أو خبيث.",privacyShort:"لا ترسل كلمات مرور أو بيانات مالية أو معلومات شخصية حساسة.",
  metric1:"افهم قبل أن تضغط",metric2:"أسباب واضحة لا أحكام غامضة",metric3:"خصوصيتك جزء من الأمان",howKicker:"ببساطة ووضوح",howTitle:"ثلاث خطوات لاتخاذ قرار أوعى.",step1Title:"شارك المحتوى",step1Text:"أدخل رابطاً أو رسالة أو تفاصيل عرض تريد فهمه.",step2Title:"افهم الإشارات",step2Text:"راجع مؤشرات تستحق الانتباه والأسباب التي تقف خلفها.",step3Title:"اختر بحذر",step3Text:"استخدم التوصيات واتخذ قرارك بعد التحقق من المصدر.",
  privacyKicker:"الثقة تبدأ من هنا",privacyTitle:["الأمان لا يكتمل","دون الخصوصية."],privacyText:"نَبْراس مصمم ليطلب أقل قدر ممكن من البيانات. التحليل الحالي يتم محلياً داخل متصفحك ولا يرسل ما تلصقه إلى خادم.",tryNow:"جرّب مساحة التحقق ←",footer:"وعي رقمي أوضح. قرارات أكثر أماناً.",
  placeholder:"https://example.com",empty:"أدخل محتوى للتحقق منه أولاً.",long:"المحتوى طويل جداً. الحد الأقصى 5000 حرف.",missingEngine:"محرك التحقق غير متاح. أعد تحميل الصفحة.",
  resultTitle:"توجد مؤشرات تستحق الانتباه",resultLabel:{critical:"مؤشرات شديدة",high:"مؤشرات مرتفعة",caution:"مؤشرات متوسطة",low:"مؤشرات محدودة",none:"لا توجد مؤشرات واضحة"},
  summary:"رصد الفحص {count} مؤشراً يستحق المراجعة. الدرجة تجمع المؤشرات المكتشفة وليست احتمالاً رقمياً لوقوع الاحتيال.",cleanTitle:"لم تُرصد مؤشرات واضحة",cleanSummary:"لم تجد القواعد المحلية مؤشرات معروفة في المحتوى المدخل. هذا لا يثبت أن الرابط أو العرض آمن.",
  advice:"لا تدخل كلمات مرور أو رموز تحقق أو بيانات دفع. تحقق من الجهة عبر موقع أو رقم رسمي تحصل عليه بصورة مستقلة.",count:"عدد المؤشرات",signalScore:"مجموع المؤشرات",level:"مستوى المؤشرات",
  findings:{
   reasonDangerousScheme:"يحتوي النص على مخطط رابط نشط مثل javascript أو data؛ لا تفتحه.",
   reasonUpfrontFee:"عرض العمل يطلب دفع رسوم قبل التوظيف أو المقابلة؛ هذه علامة احتيال شائعة.",
   reasonIp:"الرابط يستخدم عنوان IP بدلاً من اسم نطاق واضح.",
   reasonBrandLookalike:"اسم النطاق يحتوي على اسم علامة معروفة ضمن عنوان مختلف؛ تحقق من النطاق الرسمي حرفياً.",
   reasonSensitive:"النص يطلب كلمة مرور أو رمز تحقق أو بيانات مالية حساسة.",
   reasonAt:"الرابط يحتوي على بيانات مستخدم أو رمز @ قد يخفي الوجهة الحقيقية.",
   reasonExecutable:"الرابط يشير إلى تنزيل ملف أو تطبيق قابل للتنفيذ.",
   reasonShort:"الرابط يستخدم خدمة اختصار تخفي وجهته النهائية.",
   reasonPuny:"النطاق يحتوي على ترميز Punycode قد يستخدم لتقليد اسم نطاق آخر.",
   reasonInternational:"اسم النطاق يحتوي على أحرف غير لاتينية؛ افحص تهجئته بعناية.",
   reasonPayment:"النص يطلب إرسال أموال أو تحويلها أو الدفع بعملة رقمية أو بطاقة هدايا.",
   reasonHttp:"الرابط لا يستخدم HTTPS؛ الاتصال قد لا يكون مشفراً.",
   reasonSuspiciousPort:"الرابط يستخدم منفذاً غير معتاد لموقع ويب.",
   reasonExtremeDiscount:"العرض يذكر خصماً استثنائياً كبيراً؛ قارن السعر وتحقق من المتجر.",
   reasonRedirect:"الرابط يحتوي على عنوان تحويل إلى موقع آخر؛ افحص الوجهة النهائية.",
   reasonUrgency:"النص يستخدم الاستعجال أو الضغط لدفعك إلى قرار سريع.",
   reasonFreeMail:"عرض العمل يستخدم بريداً عاماً بدلاً من نطاق جهة عمل رسمي.",
   reasonMultiple:"النص يحتوي على أكثر من رابط؛ يجب فحص كل وجهة على حدة.",
   reasonNoRefund:"المتجر يذكر عدم قبول الإرجاع أو الاسترداد؛ تحقق من سياسته وحقوقك.",
   reasonBareDomain:"تم إدخال اسم نطاق دون توضيح بروتوكول الاتصال؛ افحص العنوان قبل فتحه.",
   reasonMalformed:"تعذر تحليل صيغة أحد الروابط؛ تحقق من كتابته ومصدره يدوياً."
  }
 },
 en:{
  eyebrow:"Digital awareness starts with one step",headline:["Before you trust,","verify."],lead:"Understand the signals behind links, messages and online offers. NABRAS helps you pause and see what deserves attention before you decide.",trust:"An educational assessment of signals — not an absolute safety guarantee.",
  scanKicker:"Verification space",scanTitle:"What would you like to check?",link:"Link",message:"Message",job:"Job offer",shopping:"Shopping offer",
  inputLabel:{link:"Paste the link you want to check",message:"Paste the message you want to analyse",job:"Paste the job offer details",shopping:"Paste the offer or store details"},
  noOpen:"Links are never opened automatically",analyze:"Check now",clear:"Clear",copy:"Copy report",copied:"Report copied.",copyFailed:"Automatic copy failed; copy the report manually.",preliminary:"Preliminary local analysis",
  disclaimer:"This result uses local rules and does not query live threat feeds. It cannot prove that content is safe or malicious.",privacyShort:"Do not submit passwords, payment details or sensitive personal information.",
  metric1:"Understand before you click",metric2:"Clear reasons, not vague verdicts",metric3:"Privacy is part of safety",howKicker:"Simple and clear",howTitle:"Three steps toward a more informed decision.",step1Title:"Share the content",step1Text:"Enter a link, message or offer details you want to understand.",step2Title:"Understand the signals",step2Text:"Review noteworthy indicators and the reasons behind them.",step3Title:"Choose carefully",step3Text:"Use the guidance and verify the source before deciding.",
  privacyKicker:"Trust starts here",privacyTitle:["Safety is incomplete","without privacy."],privacyText:"NABRAS is designed to request as little data as possible. Analysis runs locally in your browser; submitted text is not sent to a server.",tryNow:"Try the checker →",footer:"Clearer digital awareness. Safer decisions.",
  placeholder:"Paste a link or message here…",empty:"Enter content to check first.",long:"Content is too long. The limit is 5,000 characters.",missingEngine:"The verification engine is unavailable. Reload the page.",
  resultTitle:"Signals deserve your attention",resultLabel:{critical:"Severe signals",high:"Elevated signals",caution:"Moderate signals",low:"Limited signals",none:"No clear signals"},
  summary:"The check found {count} indicators worth reviewing. The score aggregates detected indicators; it is not a probability of fraud.",cleanTitle:"No clear signals detected",cleanSummary:"The local rules did not find familiar indicators in the submitted content. This does not prove that a link or offer is safe.",
  advice:"Do not enter passwords, verification codes or payment details. Verify the organisation using an official website or phone number obtained independently.",count:"Indicators",signalScore:"Signal score",level:"Signal level",
  findings:{
   reasonDangerousScheme:"The text contains an active-link scheme such as javascript or data. Do not open it.",
   reasonUpfrontFee:"The job offer asks for payment before hiring or an interview; this is a common scam signal.",
   reasonIp:"The URL uses an IP address instead of a clear domain name.",
   reasonBrandLookalike:"The domain includes a known brand name inside a different address; compare it with the official domain.",
   reasonSensitive:"The text requests a password, verification code or sensitive financial data.",
   reasonAt:"The URL contains user information or an @ symbol that may conceal its actual destination.",
   reasonExecutable:"The link points to an executable file or app download.",
   reasonShort:"The URL uses a shortening service that hides its final destination.",
   reasonPuny:"The domain contains Punycode, which can be used to imitate another domain.",
   reasonInternational:"The domain contains non-Latin characters; inspect its spelling carefully.",
   reasonPayment:"The text requests money transfers, payments, cryptocurrency or gift cards.",
   reasonHttp:"The URL does not use HTTPS; the connection may not be encrypted.",
   reasonSuspiciousPort:"The URL uses an unusual port for a website.",
   reasonExtremeDiscount:"The offer advertises an exceptionally large discount; compare prices and verify the store.",
   reasonRedirect:"The URL contains a redirect destination; inspect where it ultimately leads.",
   reasonUrgency:"The text uses urgency or pressure to push a quick decision.",
   reasonFreeMail:"The job offer uses a generic email provider instead of an official employer domain.",
   reasonMultiple:"The text contains multiple links; each destination should be checked separately.",
   reasonNoRefund:"The store says it does not accept returns or refunds; review its policy and your rights.",
   reasonBareDomain:"A domain was pasted without an explicit protocol; verify the address before opening it.",
   reasonMalformed:"A URL could not be parsed; manually verify its format and source."
  }
 }
 };
 const richHeading=(el,parts)=>{el.replaceChildren(document.createTextNode(parts[0]),document.createElement("br"));const em=document.createElement("em");em.textContent=parts[1];el.appendChild(em);};
 function setLanguage(){
  const d=i18n[language];
  document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
   const key=el.dataset.i18n;
   if(key==="headline"||key==="privacyTitle"){richHeading(el,d[key]);return;}
   if(typeof d[key]==="string")el.textContent=d[key];
  });
  $("langToggle").textContent=language==="ar"?"EN ↗":"عربي ↗";
  $("inputLabel").textContent=d.inputLabel[currentType];
  input.placeholder=currentType==="link"?"https://example.com":d.placeholder;
  input.setAttribute("aria-label",d.inputLabel[currentType]);
  $("clearBtn").textContent=d.clear;copyButton.textContent=d.copy;
  document.querySelectorAll(".type-tab").forEach(btn=>{const active=btn.dataset.type===currentType;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));});
  if(currentResult)renderResult();
 }
 function reportText(result){
  const d=i18n[language],lines=["NABRAS — "+d.level+": "+d.resultLabel[result.level],d.signalScore+": "+result.score+"/100",d.count+": "+result.findings.length];
  result.findings.forEach((item,index)=>lines.push((index+1)+". "+(d.findings[item.code]||item.code)));
  lines.push(d.advice,d.disclaimer);return lines.join("\n");
 }
 function renderResult(){
  const d=i18n[language],r=currentResult,count=r.findings.length;
  $("resultTitle").textContent=count?d.resultTitle:d.cleanTitle;
  $("resultLabel").textContent=d.resultLabel[r.level];
  $("resultSummary").textContent=count?d.summary.replace("{count}",String(count)):d.cleanSummary;
  $("resultSymbol").textContent=r.level==="critical"||r.level==="high"?"!":r.level==="none"?"✓":"?";
  $("resultCount").textContent=String(count);$("resultScore").textContent=String(r.score)+"/100";$("resultLevel").textContent=d.resultLabel[r.level];
  const list=$("resultReasons");list.replaceChildren();list.hidden=count===0;
  r.findings.forEach(item=>{const li=document.createElement("li");li.textContent=d.findings[item.code]||item.code;list.appendChild(li);});
  $("resultAdvice").textContent=d.advice;panel.dataset.level=r.level;lastReport=reportText(r);panel.hidden=false;copyStatus.textContent="";
 }
 document.querySelectorAll(".type-tab").forEach(btn=>btn.addEventListener("click",()=>{
  currentType=btn.dataset.type;
  document.querySelectorAll(".type-tab").forEach(item=>{const active=item===btn;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));});
  $("inputLabel").textContent=i18n[language].inputLabel[currentType];input.placeholder=currentType==="link"?"https://example.com":i18n[language].placeholder;input.setAttribute("aria-label",i18n[language].inputLabel[currentType]);error.hidden=true;input.focus();
 }));
 input.addEventListener("input",()=>{$("charCount").textContent=input.value.length+" / 5000";error.hidden=true;if(currentResult)panel.hidden=true;});
 $("langToggle").addEventListener("click",()=>{language=language==="ar"?"en":"ar";setLanguage();});
 function runCheck(){
  error.hidden=true;panel.hidden=true;copyStatus.textContent="";
  const value=input.value.trim();
  if(!value){error.textContent=i18n[language].empty;error.hidden=false;input.focus();return;}
  if(value.length>5000){error.textContent=i18n[language].long;error.hidden=false;return;}
  try{
   if(!window.NABRASAnalyzer||typeof window.NABRASAnalyzer.inspect!=="function")throw new Error("engine_missing");
   currentResult=window.NABRASAnalyzer.inspect(value,currentType);renderResult();addActivity(value,currentResult);
   panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});
  }catch(_){error.textContent=i18n[language].missingEngine;error.hidden=false;}
 }
 analyze.addEventListener("click",runCheck);
 clear.addEventListener("click",()=>{input.value="";$("charCount").textContent="0 / 5000";error.hidden=true;panel.hidden=true;currentResult=null;lastReport="";copyStatus.textContent="";input.focus();});
 input.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key==="Enter")runCheck();});
 copyButton.addEventListener("click",async()=>{
  if(!lastReport)return;
  try{
   if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(lastReport);
   else{const helper=document.createElement("textarea");helper.value=lastReport;helper.style.position="fixed";helper.style.opacity="0";document.body.appendChild(helper);helper.select();const ok=document.execCommand("copy");helper.remove();if(!ok)throw new Error("copy_failed");}
   copyStatus.textContent=i18n[language].copied;
  }catch(_){copyStatus.textContent=i18n[language].copyFailed;}
 });

 const activityList=$("activityList"),activityEmpty=$("activityEmpty");
 function addActivity(value,result){
  if(!activityList||!activityEmpty)return;
  activityEmpty.hidden=true;
  const row=document.createElement("div");row.className="activity-row";
  const label=document.createElement("strong");label.textContent=value.replace(/\\s+/g," ").slice(0,62);
  const kind=document.createElement("span");kind.className="activity-kind";kind.textContent=({link:"رابط",message:"رسالة",job:"عرض عمل",shopping:"عرض شراء"})[currentType]||currentType;
  const status=document.createElement("span");status.className="activity-status "+(result.level==="none"||result.level==="low"?"safe":result.level==="critical"||result.level==="high"?"danger":"warn");status.textContent=({none:"لا مؤشرات واضحة",low:"مؤشرات محدودة",caution:"يحتاج مراجعة",high:"مؤشرات مرتفعة",critical:"مؤشرات شديدة"})[result.level];
  row.append(label,kind,status);activityList.prepend(row);while(activityList.children.length>5)activityList.lastElementChild.remove();
 }
 document.querySelectorAll(".category-card").forEach(card=>card.addEventListener("click",()=>{
  const tab=document.querySelector('.type-tab[data-type="'+card.dataset.type+'"]');
  if(tab)tab.click();$("scanner").scrollIntoView({behavior:"smooth",block:"center"});input.focus();
 }));
 const menuToggle=$("menuToggle"),sidebar=$("sidebar"),scrim=$("mobileScrim");
 function closeMenu(){sidebar.classList.remove("open");scrim.classList.remove("show");menuToggle.setAttribute("aria-expanded","false");}
 menuToggle.addEventListener("click",()=>{const open=!sidebar.classList.contains("open");sidebar.classList.toggle("open",open);scrim.classList.toggle("show",open);menuToggle.setAttribute("aria-expanded",String(open));});
 scrim.addEventListener("click",closeMenu);sidebar.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
 $("year").textContent=new Date().getFullYear();$("charCount").textContent=input.value.length+" / 5000";setLanguage();
})();