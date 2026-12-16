import asyncio, sys
from playwright.async_api import async_playwright

URL = "https://faucet.circle.com"
OUT = "/root/x402-demo/faucet.png"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        ctx = browser.contexts[0]
        page = await ctx.new_page()
        await page.goto(URL, timeout=60000, wait_until="domcontentloaded")
        await page.wait_for_timeout(5000)
        print("TITLE:", await page.title())
        print("URL:", page.url)
        body = await page.inner_text("body")
        print("BODY:", body[:1500])
        await page.screenshot(path=OUT)
        print("SHOT:", OUT)

asyncio.run(main())
