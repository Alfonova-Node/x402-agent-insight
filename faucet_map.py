import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        ctx = browser.contexts[0]
        # reuse the faucet page opened by probe (last tab)
        page = ctx.pages[-1] if ctx.pages else None
        print("URL:", page.url if page else None)
        if page and "faucet.circle" not in page.url:
            page = None
        if not page:
            page = await ctx.new_page()
            await page.goto("https://faucet.circle.com", timeout=60000, wait_until="domcontentloaded")
            await page.wait_for_timeout(4000)
        info = await page.evaluate("""() => {
          const out = {inputs: [], selects: [], buttons: [], sitekeys: [], scripts: []};
          document.querySelectorAll('input').forEach(i => out.inputs.push({type:i.type, ph:i.placeholder, name:i.name, id:i.id, cls:(i.className||'').slice(0,60)}));
          document.querySelectorAll('select').forEach(s => out.selects.push({id:s.id, name:s.name, opts:Array.from(s.options).map(o=>o.value+':'+o.text).slice(0,30)}));
          document.querySelectorAll('button').forEach(b => out.buttons.push({t:(b.innerText||'').trim().slice(0,40), id:b.id, cls:(b.className||'').slice(0,60)}));
          document.querySelectorAll('.g-recaptcha,[data-sitekey]').forEach(e => out.sitekeys.push(e.getAttribute('data-sitekey')));
          document.querySelectorAll('script[src*="recaptcha"]').forEach(s => out.scripts.push(s.src));
          // combobox patterns (react-select etc)
          out.combos = Array.from(document.querySelectorAll('[role=combobox],[role=listbox],[class*=select]')).map(e=>({tag:e.tagName, id:e.id, cls:(e.className||'').toString().slice(0,60), txt:(e.innerText||'').slice(0,60)})).slice(0,10);
          out.gtoken = !!document.getElementById('g-recaptcha-response');
          return out;
        }""")
        import json
        print(json.dumps(info, indent=1)[:2500])

asyncio.run(main())
