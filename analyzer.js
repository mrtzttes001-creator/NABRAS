"use strict";
(() => {
  const SHORTENERS = new Set(["bit.ly","tinyurl.com","t.co","is.gd","cutt.ly","rb.gy","ow.ly","buff.ly","lnkd.in"]);
  const EXECUTABLE = /\\.(?:exe|msi|bat|cmd|scr|ps1|apk|dmg|pkg|js)(?:$|[?#])/i;
  const URL_PATTERN = /(?:https?:\\/\\/|www\\.)[^\\s<>"']+|(?<![@\\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:[a-z]{2,}|xn--[a-z0-9-]{2,})(?::\\d{1,5})?(?:\\/[^\\s<>"']*)?/gi;
  function inspect(input, type) {
    const text = String(input || "").slice(0, 5000);
    const reasons = new Set();
    const urls = text.match(URL_PATTERN) || [];
    if (/(urgent|immediately|act now|within 24 hours|suspended|verify now|عاجل|فوراً|فورا|خلال 24|سيتم إيقاف|إيقاف حساب|آخر فرصة|اضغط الآن)/i.test(text)) reasons.add("reasonUrgency");
    if (/(password|passcode|one[- ]time|otp|verification code|cvv|pin code|كلمة المرور|رمز التحقق|رمز otp|الرقم السري|بيانات البطاقة)/i.test(text)) reasons.add("reasonSensitive");
    if (urls.length > 1) reasons.add("reasonTooMany");
    for (const raw of urls) {
      const candidate = raw.replace(/[),.;!?،؛]+$/, "");
      if (!/^https?:\\/\\//i.test(candidate)) reasons.add("reasonBareDomain");
      try {
        const parsed = new URL(candidate.startsWith("www.") ? "https://" + candidate : (/^https?:\\/\\//i.test(candidate) ? candidate : "https://" + candidate));
        const host = parsed.hostname.toLowerCase();
        if (SHORTENERS.has(host)) reasons.add("reasonShort");
        if (parsed.protocol !== "https:") reasons.add("reasonHttp");
        if (/^\\d{1,3}(\\.\\d{1,3}){3}$/.test(host)) reasons.add("reasonIp");
        if (parsed.username || parsed.password || candidate.includes("@")) reasons.add("reasonAt");
        if (host.startsWith("xn--") || host.split(".").some(label => label.startsWith("xn--"))) reasons.add("reasonPuny");
        if (EXECUTABLE.test(parsed.pathname + parsed.search)) reasons.add("reasonExecutable");
      } catch (_) {
        if (/^https?:/i.test(candidate)) reasons.add("reasonMalformed");
      }
    }
    if (type === "job" && /(?:gmail\\.com|yahoo\\.com|outlook\\.com)/i.test(text)) reasons.add("reasonFreeMail");
    return [...reasons];
  }
  window.NABRASAnalyzer = Object.freeze({ inspect });
})();