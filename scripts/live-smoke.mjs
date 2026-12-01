import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const base=process.env.LIVE_URL || 'https://laglow-skincare.vercel.app';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const checks=[];
for(const path of ['/','/shop','/consultant','/cart','/checkout','/track','/admin','/privacy','/terms','/not-a-real-laglow-page']){
 const r=await page.goto(base+path,{waitUntil:'networkidle',timeout:60000});
 checks.push({path,status:r.status(),url:page.url(),title:await page.title(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
 if(page.url().includes('vercel.com/login'))throw Error('Vercel deployment protection blocks public testing');
}
await page.goto(base,{waitUntil:'networkidle'});
const imgs=await page.locator('img').evaluateAll(els=>els.map(e=>({src:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0})));
await page.screenshot({path:'/home/user/laglow/artifacts/live-home-mobile.png',fullPage:true});
const sitemap=await page.request.get(base+'/sitemap.xml');
const robots=await page.request.get(base+'/robots.txt');
const result={base,checks,imgs,errors,sitemap:{status:sitemap.status(),body:await sitemap.text()},robots:{status:robots.status(),body:await robots.text()}};
await writeFile('/home/user/laglow/artifacts/live-smoke-results.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));await browser.close();
