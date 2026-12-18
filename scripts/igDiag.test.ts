import { blockedSign } from "../api/_lib/igDiag.js";
let ng = 0;
const check = (l: string, c: boolean) => { if (!c) { ng++; console.error("NG", l); } };
check("ロボットの確かめ", blockedSign("<div id=captcha-form>") === "robot-check" && blockedSign("Our systems have detected unusual traffic") === "robot-check");
check("同意の画面", blockedSign('<a href="https://consent.google.com/x">') === "consent");
check("ふつうの画面", blockedSign("<html><a href='https://www.instagram.com/a/'>a</a></html>") === "");
console.log(`igDiag: ${ng ? "NG" : "OK"}`);
if (ng) process.exit(1);
