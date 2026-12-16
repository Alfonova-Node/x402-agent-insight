import asyncio, json
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        ctx = browser.contexts[0]
        page = await ctx.new_page()
        await page.goto("https://faucet.circle.com", timeout=60000, wait_until="domcontentloaded")
        await page.wait_for_timeout(6000)
        info = await page.evaluate("""() => ({
          url: location.href,
          sitekeys: Array.from(document.querySelectorAll('.g-recaptcha,[data-sitekey]')).map(e=>e.getAttribute('data-sitekey')),
          scripts: Array.from(document.querySelectorAll('script[src*="recaptcha"]')).map(s=>s.src),
          gtoken: !!document.getElementById('g-recaptcha-response'),
          netbtn: (()=>{const b=[...document.querySelectorAll('button')].find(x=>/testnet/i.test(x.innerText)); return b?b.innerText:null})(),
          netopts: (()=>{const l=[...document.querySelectorAll('ul[role=listbox] li, [role=option]')]; return l.map(x=>x.innerText.trim()).slice(0,25)})(),
          sendbtn: (()=>{const b=[...document.querySelectorAll('button')].find(x=>/^send/i.test(x.innerText.trim())); return b?{t:b.innerText.trim(), disabled:b.disabled}:null})(),
          addr: (()=>{const i=[...document.querySelectorAll('input')].find(x=>/wallet address/i.test(x.placeholder||'')); return i?i.id:null})(),
        })""")
        print(json.dumps(info, indent=1))

asyncio.run(main())
