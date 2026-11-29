/** Save the sandbox-only native SVG component preview, without changing documents. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, cdpUrl } from "../../agent/lib/config.mjs";
import { browserSession, pages, evaluate, withPage } from "../../agent/lib/cdp.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../../..");
const round=Number(process.argv.find(a=>a.startsWith("--round="))?.slice(8)??3);
const keys=(process.argv.find(a=>a.startsWith("--keys="))?.slice(7)??"str,dex,wis,cha").split(",");
if(!Number.isInteger(round)||round<3||keys.some(k=>!["str","dex","con","int","wis","cha"].includes(k)))throw new Error("Invalid capture arguments");
const browser=await browserSession(cdpUrl(loadConfig()));
try {
  let found=false;
  for(const target of await pages(browser)){
    if(!target.url.includes("/game"))continue;
    const result=await evaluate(browser,target.targetId,`(() => {
      const p=globalThis.kitCechyPreview;
      if(!game?.user?.isGM || !game.world.id.startsWith("agent-") || !p?.rendered)return null;
      const icons=[...p.element.querySelectorAll("dnd5e-icon")];
      return {world:game.world.id,component:"dnd5e-icon",glyphs:${keys.length},components:icons.length,
        sizes:icons.slice(0,4).map(i=>i.getBoundingClientRect().width),
        paths:${JSON.stringify(keys)}.map(key=>({key,source:CONFIG.DND5E.abilities[key].icon})),
        previewOnly:true,documentsCreated:0};
    })()`,{timeoutMs:5000}).catch(()=>null);
    if(!result)continue;
    if(result.components!==keys.length*4 || JSON.stringify(result.sizes)!=="[64,32,24,16]")throw new Error("Unexpected component preview");
    const image=await withPage(browser,target.targetId,p=>p.send("Page.captureScreenshot",{format:"png"}));
    const screenshot=`logs/recording-prep/kit-cechy-20261128-r${round}.png`;
    fs.mkdirSync(path.dirname(path.join(root,screenshot)),{recursive:true});
    fs.writeFileSync(path.join(root,screenshot),Buffer.from(image.data,"base64"));
    fs.writeFileSync(path.join(root,`dev/icons/kit-pass/ui-check-r${round}.json`),JSON.stringify({date:"2026-11-28",...result,screenshot},null,2)+"\n");
    console.log(JSON.stringify({...result,screenshot}));
    found=true;
    break;
  }
  if(!found)throw new Error("No sandbox Cechy preview is open");
}finally{
  browser.close();
}
