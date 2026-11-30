const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.CNC_URL || 'http://127.0.0.1:8765/skins/cnc-contour/';
(async () => {
  const browser = await chromium.launch({
    executablePath:process.env.CNC_CHROMIUM, args:['--no-sandbox']
  });
  try {
    for (const viewport of [{width:1280,height:800},{width:390,height:844},{width:320,height:568}]) {
      const context = await browser.newContext({viewport,deviceScaleFactor:1,
        isMobile:viewport.width < 711,hasTouch:viewport.width < 711});
      const page = await context.newPage();
      const errors = [];
      const nonlocal = [];
      await context.route('**/*', route => {
        if (!route.request().url().startsWith(new URL(url).origin + '/')) {
          nonlocal.push(route.request().url());
          return route.abort();
        }
        return route.continue();
      });
      page.on('pageerror', e => errors.push(String(e)));
      page.on('response', r => { if (r.status() >= 400) errors.push(r.url()+' '+r.status()); });
      await page.goto(url,{waitUntil:'networkidle'});
      const bounds = await page.locator('.dock').boundingBox();
      assert(Math.abs(bounds.width-viewport.width*.87) < 1);
      assert.equal(bounds.height,68);
      assert(Math.abs(bounds.x+ bounds.width/2 - viewport.width/2) < 1);
      assert(Math.abs(viewport.height-(bounds.y+bounds.height)-2)<1);
      assert(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
      const show = async name => page.locator(`[data-go=${name}]`).click();
      const tabs=page.locator('[role=tab]');
      await tabs.first().focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await tabs.last().getAttribute('aria-selected'),'true');
      await page.keyboard.press('Home');
      assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
      await show('params');
      await page.locator('[data-kind=Дуга]').click();
      assert.equal(await page.locator('[data-kind=Дуга]').getAttribute('aria-pressed'),'true');
      await page.locator('#diameter').fill('0');
      await page.getByRole('button',{name:'Применить'}).click();
      assert.equal(await page.locator('#diameter').getAttribute('aria-invalid'),'true');
      await page.locator('#diameter').fill('58');
      await page.getByRole('button',{name:'Применить'}).click();
      assert.equal(await page.locator('#diameter').getAttribute('aria-invalid'),null);
      assert.equal(await page.locator('#coord').textContent(),'58.000');
      await show('coords');
      assert(await page.getByRole('button',{name:'MPF / SPF'}).isDisabled());
      const [download] = await Promise.all([
        page.waitForEvent('download'),page.getByRole('link',{name:'Тестовый DXF'}).click()
      ]);
      assert.equal(download.suggestedFilename(),'step.dxf');
      assert.equal(await download.failure(),null);
      await show('draw');
      if (process.env.CNC_SHOTS && viewport.width!==320) {
        const file=viewport.width===1280?'desktop':'mobile';
        await page.screenshot({path:`${process.env.CNC_SHOTS}/${file}.png`});
      }
      assert.deepEqual(errors,[]);
      assert.deepEqual(nonlocal,[]);
      console.log(`Chromium ${viewport.width}x${viewport.height}: dock, tabs, field, states, DXF download, no external requests`);
      await context.close();
    }
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
