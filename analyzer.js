"use strict";
(() => {
 const MAX_INPUT=5000;
 const SHORTENERS=new Set(["bit.ly","tinyurl.com","t.co","is.gd","cutt.ly","rb.gy","ow.ly","buff.ly","lnkd.in","shorturl.at","rebrand.ly"]);
 const EXECUTABLE=/\.(?:exe|msi|bat|cmd|scr|ps1|apk|dmg|pkg|js|jar|iso)(?:$|[?#])/i;
 const URL_PATTERN=/(?:https?:\/\/|www\.)[^\s<>"']+|(?<![@\w.-])(?:[\p{L}\d](?:[\p{L}\d-]{0,61}[\p{L}\d])?\.)+[\p{L}]{2,}(?::\d{1,5})?(?:\/[^\s<>"']*)?/giu;
 const DANGEROUS_SCHEME=/\b(?:javascript|data|vbscript|file):/gi;
 const BRANDS={paypal:["paypal.com"],google:["google.com","google.co.uk","google.jo"],microsoft:["microsoft.com","live.com","outlook.com"],apple:["apple.com","icloud.com"],amazon:["amazon.com","amazon.co.uk","amazon.ae"],facebook:["facebook.com","fb.com"],instagram:["instagram.com"],whatsapp:["whatsapp.com"],telegram:["telegram.org","t.me"],netflix:["netflix.com"],ebay:["ebay.com"]};
 const WEIGHTS={reasonDangerousScheme:40,reasonUpfrontFee:28,reasonIp:24,reasonBrandLookalike:24,reasonSensitive:22,reasonAt:20,reasonExecutable:20,reasonShort:18,reasonPuny:18,reasonInternational:15,reasonPayment:15,reasonHttp:10,reasonSuspiciousPort:10,reasonExtremeDiscount:10,reasonRedirect:10,reasonUrgency:8,reasonFreeMail:7,reasonMultiple:5,reasonNoRefund:5,reasonBareDomain:3};
 const clean=value=>value.replace(/[),.;!?،؛\]}]+$/u,"").replace(/^["'(<\[]+|["')>\]]+$/gu,"");
 const ip=host=>/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)||(host.startsWith("[")&&host.endsWith("]"));
 function inspect(input,type){
  const text=String(input??"").slice(0,MAX_INPUT), findings=[];
  const add=(code,evidence)=>{if(!findings.some(item=>item.code===code))findings.push({code,weight:WEIGHTS[code]||5,evidence:evidence||""});};
  for(const match of text.matchAll(DANGEROUS_SCHEME))add("reasonDangerousScheme",match[0]);
  if(/(?:urgent|immediately|act now|within\s+24\s+hours|suspended|verify now|limited time|عاجل|فوراً|فورا|خلال\s*24|سيتم إيقاف|إيقاف حساب|آخر فرصة|اضغط الآن|تصرف الآن)/iu.test(text))add("reasonUrgency");
  if(/(?:password|passcode|one[- ]time|otp|verification code|security code|cvv|pin code|كلمة المرور|رمز التحقق|رمز otp|الرقم السري|بيانات البطاقة|كود التأكيد)/iu.test(text))add("reasonSensitive");
  if(/(?:send|pay|transfer|deposit|wire|gift card|crypto|bitcoin|رسوم التسجيل|ادفع|حوّل|حول|أرسل مبلغ|رسوم تفعيل|محفظة إلكترونية|عملات رقمية)/iu.test(text))add("reasonPayment");
  const urls=[...new Set((text.match(URL_PATTERN)||[]).map(clean).filter(Boolean))];
  if(urls.length>1)add("reasonMultiple",String(urls.length));
  for(const candidate of urls){
   try{
    const explicit=/^https?:\/\//i.test(candidate);
    if(!explicit)add("reasonBareDomain");
    const parsed=new URL(candidate.startsWith("www.")?"https://"+candidate:(explicit?candidate:"https://"+candidate));
    const host=parsed.hostname.toLowerCase().replace(/\.$/,"");
    if(SHORTENERS.has(host)||[...SHORTENERS].some(domain=>host.endsWith("."+domain)))add("reasonShort",host);
    if(explicit&&parsed.protocol!=="https:")add("reasonHttp",host);
    if(ip(host))add("reasonIp",host);
    if(parsed.username||parsed.password||candidate.includes("@"))add("reasonAt");
    if(host.split(".").some(label=>label.startsWith("xn--")))add("reasonPuny",host);
    if(/[^\x00-\x7F]/.test(host))add("reasonInternational",host);
    if(EXECUTABLE.test(parsed.pathname+parsed.search))add("reasonExecutable",parsed.pathname);
    if(parsed.port&&!["80","443"].includes(parsed.port))add("reasonSuspiciousPort",parsed.port);
    for(const [brand,domains] of Object.entries(BRANDS)){
     if(host.includes(brand)&&!domains.some(domain=>host===domain||host.endsWith("."+domain))){add("reasonBrandLookalike",brand);break;}
    }
    for(const [key,value] of parsed.searchParams.entries()){
     if(/^(?:url|redirect|redirect_uri|next|continue|return|returnurl|target|destination)$/i.test(key)&&/^https?:\/\//i.test(value)){add("reasonRedirect",key);break;}
    }
   }catch(_){if(/^https?:\/\//i.test(candidate))add("reasonMalformed");}
  }
  if(type==="job"){
   if(/(?:gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)/i.test(text))add("reasonFreeMail");
   if(/(?:registration fee|training fee|processing fee|pay to apply|upfront fee|رسوم توظيف|رسوم تقديم|ادفع قبل المقابلة|رسوم تدريب قبل العمل)/iu.test(text))add("reasonUpfrontFee");
  }
  if(type==="shopping"){
   if(/(?:[8-9]\d\s?%\s?(?:off|discount|خصم)|خصم\s?(?:8\d|9\d)\s?%|90\s?%\s?خصم)/iu.test(text))add("reasonExtremeDiscount");
   if(/(?:no refunds|no return|non-refundable|لا يوجد استرجاع|لا يمكن الاستبدال|لا نقبل الإرجاع)/iu.test(text))add("reasonNoRefund");
  }
  findings.sort((x,y)=>y.weight-x.weight);
  const score=Math.min(100,findings.reduce((sum,item)=>sum+item.weight,0));
  const level=score>=65?"critical":score>=35?"high":score>=15?"caution":score>0?"low":"none";
  return Object.freeze({findings:Object.freeze(findings),score,level,scannedUrls:urls.length,inputLength:text.length});
 }
 window.NABRASAnalyzer=Object.freeze({inspect,MAX_INPUT});
})();