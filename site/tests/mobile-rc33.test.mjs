import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("RC33 assistant can be a mobile dialog without hiding itself",()=>{
 const css=source("client/src/companion.css");
 assert.match(css, /\[role="dialog"\]\[aria-modal="true"\]:not\(#companion-panel\)/);
 assert.doesNotMatch(css, /\[role="dialog"\]\[aria-modal="true"\]\) \.farmaville-companion\{visibility:hidden/);
 const panel=source("client/src/components/FarmavilleCompanion.tsx");
 assert.match(panel,/window\.visualViewport/);
 assert.match(panel,/el\.inert=true/);
 assert.match(panel,/el\.inert=wasInert/);
 assert.match(panel,/aria-modal=\{mobile\?true:undefined\}/);
});
test("RC33 local brand fonts include Latin / Latin extended and OFL license",()=>{
 const html=source("client/index.html");
 assert.doesNotMatch(html,/fonts\.googleapis\.com|fonts\.gstatic\.com/);
 for(const family of ["dm-sans","manrope"]){
  for(const subset of ["latin","latin-ext"])assert.ok(existsSync(new URL("../client/public/farmaville/fonts/"+family+"-"+subset+"-wght-normal.woff2",import.meta.url)));
  assert.match(source("client/public/farmaville/fonts/"+family+"-OFL.txt"),/SIL OPEN FONT LICENSE/);
 }
 assert.match(source("client/public/farmaville/fonts/fonts.css"),/font-family: 'DM Sans'/);
 assert.match(source("client/public/farmaville/fonts/fonts.css"),/font-family: 'Manrope'/);
});
test("RC33 verified voice playback supports cached retry without changing approved files",()=>{
 const panel=source("client/src/components/FarmavilleCompanion.tsx");
 assert.match(panel,/preparedAudio\.current\.set\(entry\.id,bytes\)/);
 assert.match(panel,/const started=audio\.play\(\);\s*const trackPromise=decodeJaw\(bytes\)/);
 assert.match(panel,/NotAllowedError/);
});
