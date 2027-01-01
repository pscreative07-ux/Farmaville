/**
 * Farmaville RC33 mobile / desktop regression, against the built local static app.
 * Run after pnpm build. PLAYWRIGHT_MODULE points to installed playwright;
 * CHROMIUM_MODULE optionally points to @sparticuz/chromium (isolated runner).
 * No live backend, messages, orders, external requests, credentials or user data.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.argv[2]||'dist/public');
const screenshots=process.env.FV_SCREENSHOTS;
if(screenshots)fs.mkdirSync(screenshots,{recursive:true});
const origin='http://localhost:4173';
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.mp4':'video/mp4','.webm':'video/webm','.woff2':'font/woff2','.json':'application/json','.txt':'text/plain'};
const cases=[['android-small',360,800,true],['iphone-size',390,844,true],['android-large',430,932,true],['landscape',844,390,true],['desktop',1366,900,false]];
(async()=>{
 const pkg=process.env.CHROMIUM_MODULE?(await import(pathToFileURL(process.env.CHROMIUM_MODULE).href)).default:null;
 for(const [name,width,height,mobile] of cases.filter(c=>!process.env.FV_CASES||process.env.FV_CASES.split(",").includes(c[0]))){
  const browser=await chromium.launch({...(pkg?{executablePath:await pkg.executablePath(),args:pkg.args}:process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}:{}),headless:true});
  console.log('START',name,width,height,browser.version());
  try{
   const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
   const page=await context.newPage();page.setDefaultTimeout(8000);
   const errors=[],failed=[],posts=[],fontRequests=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)failed.push(r.status()+' '+r.url())});
   await page.route('**/*',async route=>{
    const url=route.request().url();
    if(!url.startsWith(origin)&&!url.startsWith('blob:'))return route.abort();
    if(url.startsWith('blob:'))return route.continue();
    if(url.includes('/api/assistant-intent')){
     if(route.request().method()==='POST')posts.push(route.request().postData());
     return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({enabled:true,intent:'search',term:'sabonete'})});
    }
    if(url.includes('/api/trpc'))return route.fulfill({status:200,contentType:'application/json',body:'[]'});
    const requested=decodeURIComponent(new URL(url).pathname);let file=path.join(root,requested);
    if(!fs.existsSync(file)||fs.statSync(file).isDirectory()){
     if(path.extname(requested))return route.fulfill({status:404,body:'missing test asset'});
     file=path.join(root,'index.html');
    }
    if(requested.endsWith('.woff2'))fontRequests.push(requested);
    return route.fulfill({path:file,contentType:types[path.extname(file)]||'application/octet-stream'});
   });
   const click=async locator=>mobile?locator.tap():locator.click();
   const goto=async route=>{await page.goto(origin+route,{waitUntil:'domcontentloaded'});await page.locator('#root').waitFor({state:'attached'})};
   const screenshot=async label=>{if(screenshots)await page.screenshot({path:path.join(screenshots,name+'-'+label+'.png'),animations:'disabled'})};
   const checkWidth=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),name+' page overflow');
   await goto('/');await page.getByRole('heading',{name:'O cuidado abre portas.'}).waitFor();
   await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.fonts.check('600 18px "DM Sans"')&&document.fonts.check('700 24px Manrope')));
   assert.ok(fontRequests.some(u=>u.includes('dm-sans'))&&fontRequests.some(u=>u.includes('manrope')),'local brand fonts not requested');
   await checkWidth();await screenshot('home');
   const launcher=page.getByRole('button',{name:'Conversar com o mascote da Farmaville',exact:true});
   await click(launcher);
   const panel=page.locator('#companion-panel');
   const checkPanel=async(w,h)=>{
    await panel.waitFor({state:'visible'});
    if(mobile)await page.waitForFunction(({w,h})=>{const el=document.getElementById('companion-panel');if(!el)return false;const b=el.getBoundingClientRect();return Math.abs(b.width-w)<3&&Math.abs(b.height-h)<3}, {w,h}, {timeout:4000});
    const b=await panel.boundingBox();
    assert.ok(await panel.evaluate(el=>getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).pointerEvents!=='none'));
    if(mobile){
     assert.ok(Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-w)<3&&Math.abs(b.height-h)<3,JSON.stringify(b));
     assert.equal(await panel.getAttribute('role'),'dialog');
     const geometry=await panel.evaluate(el=>{const r=el.querySelector('.companion-input').getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width,viewport:window.visualViewport?.height??innerHeight}});
     assert.ok(geometry.top>=0&&geometry.bottom<=geometry.viewport+2&&geometry.width<=w+2,JSON.stringify(geometry));
    }
   };
   await checkPanel(width,height);
   assert.equal(await page.locator('.pharmacy-app').evaluate(el=>el.inert),mobile);
   await screenshot('guide');
   if(mobile){
    await panel.getByRole('button',{name:'Minimizar personagem'}).focus();
    await page.keyboard.press('Shift+Tab');
    assert.ok(await panel.evaluate(el=>el.contains(document.activeElement)),'tab escaped modal');
   }
   // Actual approved MP3 via same-origin, verified SHA in app; no microphone permission.
   await click(panel.getByRole('button',{name:'Ouvir guia · Acolhedora'}));
   await panel.getByRole('button',{name:'Parar áudio',exact:true}).waitFor();
   await panel.getByText('Voz Acolhedora • áudio gerado localmente por IA.',{exact:true}).waitFor();
   await click(panel.getByRole('button',{name:'Parar áudio',exact:true}));
   await panel.getByRole('button',{name:'Ouvir guia · Acolhedora'}).waitFor();
   if(mobile&&width<500){
    // Small viewport simulates the available space, NOT a real system keyboard.
    await page.setViewportSize({width,height:410});
    await checkPanel(width,410);
    assert.ok(await panel.evaluate(el=>el.classList.contains('fv-keyboard-compact')));
    await panel.getByRole('textbox',{name:'Mensagem para o assistente'}).focus();
    await screenshot('keyboard-space');
    await page.setViewportSize({width,height});
    await checkPanel(width,height);
   }
   const ask=async q=>{await panel.getByRole('textbox',{name:'Mensagem para o assistente'}).fill(q);await click(panel.getByRole('button',{name:'Enviar mensagem'}))};
   await ask('sabonete');const first=await panel.locator('.companion-turn').last().locator('.companion-product a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
   assert.ok(first.length===4);
   await ask('o segundo');await ask('mais opções');const next=await panel.locator('.companion-turn').last().locator('.companion-product a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));assert.ok(next.length&&next.every(x=>!first.includes(x)));
   await ask('quero 2 sabonetes');await ask('o segundo');await ask('não, só um');assert.equal(await panel.locator('.companion-add').count(),1);await screenshot('quantity');
   await click(panel.locator('.companion-add'));assert.equal(await panel.locator('.companion-add').count(),0);
   assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('farmaville-shop-state')).cart[0].quantity===1));
   await ask('quanto custam dois');assert.equal(await panel.locator('.companion-add').count(),0);
   await ask('meu filho engoliu uma pilha, aceita pix?');assert.equal(await panel.getByRole('alert').count(),1);assert.equal(await panel.locator('.companion-product').count(),0);assert.equal(posts.length,0);
   await screenshot('urgent');
   await click(panel.getByRole('button',{name:'Fechar conversa'}));
   assert.equal(await page.locator('.pharmacy-app').evaluate(el=>el.inert),false);
   await goto('/carrinho');await page.getByRole('heading',{name:'Sua sacola.'}).waitFor();await checkWidth();await screenshot('cart');
   if(mobile&&width<=760){
    const jump=page.getByRole('button',{name:'Ver resumo',exact:true});
    const actual=page.getByRole('link',{name:'Revisar para WhatsApp'});
    await page.waitForFunction(()=>{const btn=document.querySelector('.fv-mobile-review button');const cta=document.querySelector('.fv-cart32-ticket .fv-action');return btn||cta&&cta.getBoundingClientRect().bottom<=innerHeight+3});
    if(await jump.isVisible()){
      await click(jump);assert.equal(await page.getByRole('region',{name:'Resumo da consulta'}).evaluate(el=>document.activeElement===el),true);
    } else assert.ok(await actual.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+3),'primary action must be in the viewport');
   }
   await click(page.getByRole('button',{name:/Aumentar quantidade de/}));await click(page.getByRole('button',{name:/Diminuir quantidade de/}));await click(page.getByRole('button',{name:/Retirar na loja/}));
   assert.equal(await page.getByRole('button',{name:/Retirar na loja/}).getAttribute('aria-pressed'),'true');
   const help=page.getByRole('button',{name:'Ajuda com a sacola'});await click(help);await checkPanel(width,height);
   await click(panel.getByRole('button',{name:'Fechar conversa'}));await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Ajuda com a sacola'));
   await click(page.getByRole('link',{name:'Revisar para WhatsApp'}));await page.getByRole('link',{name:'Continuar no WhatsApp'}).waitFor();assert.equal(await page.getByRole('button',{name:/Retirar na loja/}).getAttribute('aria-pressed'),'true');await checkWidth();await screenshot('checkout');
   const href=await page.getByRole('link',{name:'Continuar no WhatsApp'}).getAttribute('href');assert.ok(href.startsWith('https://wa.me/')&&decodeURIComponent(href).includes('Prefiro retirar na loja'));
   await click(page.getByRole('button',{name:'Ajuda',exact:true}));await checkPanel(width,height);await click(panel.getByRole('button',{name:'Fechar conversa'}));
   await goto('/carrinho');await click(page.getByRole('button',{name:/Remover /}));await page.getByRole('heading',{name:'Sua sacola está vazia.'}).waitFor();assert.equal(await page.getByRole('link',{name:'Revisar para WhatsApp'}).count(),0);
   await goto('/checkout');await page.getByRole('heading',{name:'Sua sacola está vazia.'}).waitFor();assert.equal(await page.getByRole('link',{name:'Continuar no WhatsApp'}).count(),0);
   await goto(first[0]);await page.getByRole('button',{name:'Adicionar à sacola',exact:true}).waitFor();
   await checkWidth();await screenshot('product');
   if(mobile)assert.equal(await page.locator('.companion-anchor').isVisible(),false);
   const productHelp=page.getByRole('button',{name:'Consultar este produto com o guia',exact:true});
   await click(productHelp);await checkPanel(width,height);
   assert.equal(await panel.locator('.companion-turn').last().locator('.companion-product a').getAttribute('href'),first[0]);
   await click(panel.getByRole('button',{name:'Fechar conversa'}));
   await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Consultar este produto com o guia'));
   const addBtn=page.getByRole('button',{name:'Adicionar à sacola',exact:true});
   await addBtn.scrollIntoViewIfNeeded();assert.ok(await addBtn.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return el===hit||el.contains(hit)}),'product action occluded');
   await click(page.getByRole('button',{name:'Aumentar quantidade',exact:true}));
   await click(page.getByRole('button',{name:'Adicionar à sacola',exact:true}));
   const drawerButton=page.locator('.product-cart-link');await click(drawerButton);
   const drawer=page.locator('.cart-drawer');await drawer.waitFor({state:'visible'});
   assert.ok(await drawer.getByText(/Sua sacola está vazia/).count()===0);
   assert.ok(await drawer.locator('.line-quantity span').innerText()==='2');
   await screenshot('drawer');
   const cta=drawer.getByRole('link',{name:'Revisar sacola'});assert.ok(await cta.evaluate(el=>{const r=el.getBoundingClientRect();return getComputedStyle(el).display==='flex'&&r.width>=200&&r.height>=52}),'drawer action fragmented');
   await click(drawer.getByRole('button',{name:'Fechar sacola'}));
   await goto('/carrinho');await click(page.getByRole('button',{name:/Remover /}));await page.getByRole('heading',{name:'Sua sacola está vazia.'}).waitFor();
   assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
   console.log('PASS',name,'home/font/guide/audio/quantity/pagination/urgent/cart/checkout/focus/empty/product/drawer, errors=0; network=local');
  } finally {await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
