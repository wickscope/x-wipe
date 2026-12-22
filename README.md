# Wipe X

A zero-server bookmarklet that batch-deletes your X posts, replies, and reposts (undoes reposts) locally inside your own logged-in browser tab.

- Runs entirely in your browser. No servers, no API keys, no login sharing.
- Clicks the same Delete / Undo Repost buttons you would click by hand.
- Shows a floating red **Stop** button with a live counter of deleted posts and undone reposts.
- Works on phone (Safari / Chrome) and desktop.

## Phone setup (Safari / Chrome)

1. Bookmark any page and name it **Wipe X**.
2. Open your bookmarks, tap **Edit** on **Wipe X**, and replace its URL with the full contents of [`bookmarklet.txt`](bookmarklet.txt). Save.
3. Open `https://x.com/<your-handle>` in Safari or Chrome (not the X app), then open your bookmarks and tap **Wipe X**.

## Desktop

Open `https://x.com/<your-handle>`, press `F12` (or `Cmd+Option+J` on Mac), go to **Console**, paste the contents of [`wipe-x.js`](wipe-x.js) or [`bookmarklet.txt`](bookmarklet.txt) (without the `javascript:` prefix), and press Enter. If pasting is blocked, type `allow pasting` first.

## Usage

- Run it on the **Posts** tab, then switch to **Replies** and run it again.
- Tap the red **Stop** button (or run it again) to stop.
- If X rate-limits you after a few hundred deletions, refresh the page and run it again later.
- Deletions are permanent. Review what is on the page before starting.

## Bookmarklet

```js
javascript:(async()=>{if(window._w){window._w=0;return;}window._w=1;const s=ms=>new Promise(r=>setTimeout(r,ms)),b=document.createElement('button');b.style.cssText='position:fixed;bottom:20px;right:16px;z-index:999999;padding:10px 14px;border-radius:999px;background:#e11d48;color:#fff;font:600 13px sans-serif;border:none;box-shadow:0 4px 12px rgba(0,0,0,.4)';b.onclick=()=>{window._w=0;b.textContent='Stopping...';};document.body.appendChild(b);const skip=new WeakSet();let d=0,u=0,i=0;const upd=()=>b.textContent=`Stop (${d} del · ${u} unrt)`;upd();while(window._w){const ts=[...document.querySelectorAll('article[data-testid="tweet"]')].filter(e=>!skip.has(e));if(!ts.length){window.scrollBy(0,1000);await s(1800);if(++i>=6)break;continue;}i=0;const t=ts[0];t.scrollIntoView({block:'center'});await s(300);const ur=t.querySelector('button[data-testid="unretweet"]');if(ur){ur.click();await s(400);const c=document.querySelector('[data-testid="unretweetConfirm"]');if(c){c.click();u++;upd();await s(1100+Math.random()*900);continue;}}const k=t.querySelector('button[data-testid="caret"]');if(!k){skip.add(t);continue;}k.click();await s(450);const del=[...document.querySelectorAll('[role="menuitem"]')].find(e=>e.textContent.trim()==='Delete');if(del){del.click();await s(450);const c=document.querySelector('[data-testid="confirmationSheetConfirm"]');if(c){c.click();d++;upd();await s(1100+Math.random()*900);continue;}}(document.querySelector('[data-testid="mask"]')||document.body).click();skip.add(t);await s(300);}b.textContent=`Done (${d} del · ${u} unrt)`;setTimeout(()=>b.remove(),4000);})();
```

## License

[MIT](LICENSE)
