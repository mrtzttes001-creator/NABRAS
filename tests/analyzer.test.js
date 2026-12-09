"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("analyzer.js", "utf8");
const sandbox = { window: {}, URL };
vm.runInNewContext(source, sandbox);
const inspect = sandbox.window.NABRASAnalyzer.inspect;

test("detects shortened and non-HTTPS links", () => {
  const result = inspect("http://bit.ly/example", "link");
  assert.ok(result.includes("reasonShort"));
  assert.ok(result.includes("reasonHttp"));
});

test("detects bare domains without claiming they are malicious", () => {
  const result = inspect("Please visit example.com for details", "message");
  assert.ok(result.includes("reasonBareDomain"));
  assert.equal(result.includes("reasonSensitive"), false);
});

test("detects requests for credentials and urgent pressure", () => {
  const result = inspect("عاجل: أدخل كلمة المرور ورمز التحقق الآن", "message");
  assert.ok(result.includes("reasonUrgency"));
  assert.ok(result.includes("reasonSensitive"));
});

test("detects executable downloads and IP destinations", () => {
  const result = inspect("http://192.0.2.10/download.apk", "link");
  assert.ok(result.includes("reasonIp"));
  assert.ok(result.includes("reasonExecutable"));
});

test("benign plain text produces no indicators", () => {
  assert.equal(inspect("Hello, this is a normal note.", "message").length, 0);
});

test("input is bounded to 5000 characters", () => {
  assert.equal(inspect("x".repeat(5000) + " urgent password", "message").length, 0);
});
