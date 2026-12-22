// Wipe X — batch-delete your own X posts, replies, and reposts
// locally inside your logged-in browser tab. No servers, no API keys.
//
// Run it on https://x.com/<your-handle> (Posts), then again on Replies.
// Tap the red Stop button (or run it a second time) to stop.
// The readable source of bookmarklet.txt.

(async () => {
  // Second run toggles the wipe off.
  if (window._w) {
    window._w = 0;
    return;
  }
  window._w = 1;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Floating Stop button with a live counter.
  const btn = document.createElement('button');
  btn.style.cssText =
    'position:fixed;bottom:20px;right:16px;z-index:999999;padding:10px 14px;' +
    'border-radius:999px;background:#e11d48;color:#fff;font:600 13px sans-serif;' +
    'border:none;box-shadow:0 4px 12px rgba(0,0,0,.4)';
  btn.onclick = () => {
    window._w = 0;
    btn.textContent = 'Stopping...';
  };
  document.body.appendChild(btn);

  const skipped = new WeakSet(); // posts that are not ours or can't be deleted
  let deleted = 0;
  let unreposted = 0;
  let idle = 0;

  const update = () => {
    btn.textContent = `Stop (${deleted} del · ${unreposted} unrt)`;
  };
  update();

  while (window._w) {
    const tweets = [...document.querySelectorAll('article[data-testid="tweet"]')]
      .filter((el) => !skipped.has(el));

    // Nothing actionable on screen: scroll for more, stop after 6 empty tries.
    if (!tweets.length) {
      window.scrollBy(0, 1000);
      await sleep(1800);
      if (++idle >= 6) break;
      continue;
    }
    idle = 0;

    const tweet = tweets[0];
    tweet.scrollIntoView({ block: 'center' });
    await sleep(300);

    // Repost: undo it.
    const unretweet = tweet.querySelector('button[data-testid="unretweet"]');
    if (unretweet) {
      unretweet.click();
      await sleep(400);
      const confirm = document.querySelector('[data-testid="unretweetConfirm"]');
      if (confirm) {
        confirm.click();
        unreposted++;
        update();
        await sleep(1100 + Math.random() * 900);
        continue;
      }
    }

    // Own post or reply: open the "..." menu and delete.
    const caret = tweet.querySelector('button[data-testid="caret"]');
    if (!caret) {
      skipped.add(tweet);
      continue;
    }
    caret.click();
    await sleep(450);

    const delItem = [...document.querySelectorAll('[role="menuitem"]')]
      .find((el) => el.textContent.trim() === 'Delete');

    if (delItem) {
      delItem.click();
      await sleep(450);
      const confirm = document.querySelector('[data-testid="confirmationSheetConfirm"]');
      if (confirm) {
        confirm.click();
        deleted++;
        update();
        await sleep(1100 + Math.random() * 900);
        continue;
      }
    }

    // Not deletable (e.g. someone else's post): close the menu and skip it.
    (document.querySelector('[data-testid="mask"]') || document.body).click();
    skipped.add(tweet);
    await sleep(300);
  }

  btn.textContent = `Done (${deleted} del · ${unreposted} unrt)`;
  setTimeout(() => btn.remove(), 4000);
})();
