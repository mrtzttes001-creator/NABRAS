"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync("analyzer.js","utf8");
const sandbox={window:{},URL};
vm.runInNewContext(source,sandbox);
const inspect=sandbox.window.NABRASAnalyzer.inspect;
const codes=(text,type="link")=>inspect(text,type).findings.map(item=>item.code);
test("detects shortened and non-HTTPS links",()=>{const found=codes("http://bit.ly/example");assert.ok(found.includes("reasonShort"));assert.ok(found.includes("reasonHttp"));});
test("detects domains pasted without protocol",()=>assert.ok(codes("Visit example.com for details","message").includes("reasonBareDomain")));
test("detects sensitive-data requests and urgency",()=>{const found=codes("عاجل: أدخل كلمة المرور ورمز التحقق الآن","message");assert.ok(found.includes("reasonUrgency"));assert.ok(found.includes("reasonSensitive"));});
test("detects IP-based executable downloads",()=>{const found=codes("http://192.0.2.10/download.apk");assert.ok(found.includes("reasonIp"));assert.ok(found.includes("reasonExecutable"));});
test("detects brand-lookalike domains",()=>assert.ok(codes("https://paypal-security.example.net").includes("reasonBrandLookalike")));
test("detects dangerous active-content schemes",()=>assert.ok(codes("javascript:alert(1)").includes("reasonDangerousScheme")));
test("detects embedded redirect parameters",()=>assert.ok(codes("https://example.com/?next=https://evil.example").includes("reasonRedirect")));
test("detects unusual ports",()=>assert.ok(codes("https://example.com:8448/login").includes("reasonSuspiciousPort")));
test("flags upfront employment fees",()=>assert.ok(codes("Pay a registration fee before interview","job").includes("reasonUpfrontFee")));
test("flags extreme discounts and restrictive refunds",()=>{const found=codes("90% off today. No refunds.","shopping");assert.ok(found.includes("reasonExtremeDiscount"));assert.ok(found.includes("reasonNoRefund"));});
test("normal text yields no signals",()=>assert.equal(inspect("Hello, this is a normal note.","message").findings.length,0));
test("score is bounded and groups combined signals",()=>{const result=inspect("Urgent: password http://bit.ly/a");assert.ok(result.score>0&&result.score<=100);assert.equal(result.level,"high");});
test("input is bounded to 5000 characters",()=>{const result=inspect("x".repeat(5000)+" urgent password","message");assert.equal(result.findings.length,0);assert.equal(result.inputLength,5000);});

const htmlSource=fs.readFileSync("index.html","utf8");
const appSource=fs.readFileSync("app.js","utf8");
const engineSource=fs.readFileSync("analyzer.js","utf8");
test("page loads analyzer before the interface controller",()=>{
 assert.ok(htmlSource.indexOf('src="analyzer.js"')>=0);
 assert.ok(htmlSource.indexOf('src="analyzer.js"')<htmlSource.indexOf('src="app.js"'));
});
test("all controller DOM references exist in the page",()=>{
 const ids=[...appSource.matchAll(/\$\("([^"]+)"\)/g)].map(match=>match[1]);
 for(const id of new Set(ids))assert.ok(htmlSource.includes('id="'+id+'"'),"Missing element: "+id);
});
test("every analyzer finding has a user-facing translation",()=>{
 const findingCodes=[...engineSource.matchAll(/add\("(reason[A-Z]\w*)"/g)].map(match=>match[1]);
 for(const code of new Set(findingCodes))assert.ok(appSource.includes(code+":"),"Missing translation: "+code);
});
test("script markup contains no escaped newline separator",()=>{
 assert.equal(htmlSource.includes("\\n  <script src=\"app.js\""),false);
});
test("known official brand domain is not marked as a lookalike",()=>{
 assert.equal(codes("https://paypal.com").includes("reasonBrandLookalike"),false);
});

const page=htmlSource;
const dashboardCss=fs.readFileSync("styles.css","utf8");
test("dashboard contains a right-side navigation and mobile menu",()=>{
 assert.ok(page.includes('class="sidebar"'));
 assert.ok(page.includes('id="menuToggle"'));
 assert.ok(page.includes('id="mobileScrim"'));
});
test("dashboard keeps all four working checker categories",()=>{
 for(const type of ["link","message","job","shopping"])assert.ok(page.includes('data-type="'+type+'"'));
 assert.ok(appSource.includes('document.querySelectorAll(".category-card")'));
});
test("dashboard includes live activity instead of fabricated sample checks",()=>{
 assert.ok(page.includes('id="activityList"'));
 assert.ok(page.includes('id="activityEmpty"'));
 assert.ok(appSource.includes("function addActivity"));
});
test("responsive breakpoints cover desktop, tablet and phone widths",()=>{
 assert.ok(dashboardCss.includes("@media(max-width:1150px)"));
 assert.ok(dashboardCss.includes("@media(max-width:850px)"));
 assert.ok(dashboardCss.includes("@media(max-width:600px)"));
});
