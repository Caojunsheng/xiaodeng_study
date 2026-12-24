"""Run with Python Playwright and Chromium. No changes to the user's browser."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def local_server():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()


def exercise(page, url):
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("request", lambda r: requests.append(r.url))
    page.set_default_timeout(8000)
    page.goto(url)
    assert not any(("/audio/" in path and not path.endswith("/clips/cat.mp3")) or "/friends." in path or "/park." in path for path in requests)
    assert page.evaluate("all.size===342 && [...all.keys()].every(id=>pictures[id]||swatches[id])")

    def click(selector):
        page.locator(selector).first.click()

    def play(mode):
        click(f'[data-play="{mode}"]')

    def home():
        click('nav [data-to="home"]')

    # Exercise a cold game before the parent/gallery pages can fetch any atlases.
    play("park")
    play("feed")
    page.wait_for_function("session?.game?.mode==='feed'")
    page.wait_for_function("""() => {
        const next=session.questions[1];
        return session.game.choices[1].every(i=>thumbnails.get(i.id)?.naturalWidth>0)
          && (selectedVoice('en') || buffers.has(clipURL(next,false)));
    }""")
    assert not any('/images/words-' in url or url.endswith('.json') for url in requests)
    assert all('/images/cards/' in path for path in page.locator('.choices image').evaluate_all(
        "nodes=>nodes.map(el=>el.href.baseVal).map(path=>new URL(path,location.href).pathname)"))
    page.evaluate("""() => {
        for(let k=0;k<3;k++)act('question');
        document.getElementById('audioSwitch').click();
    }""")
    page.wait_for_timeout(300)
    assert page.evaluate("!playing && player.paused && !utterance")
    click("#audioSwitch")
    home()

    # Use real controls so the test also exercises persisted teacher settings.
    click("#parent")
    page.select_option('[data-setting="advance"]', "manual")
    for mode in ("sound", "hide", "feed", "bubble", "road", "english", "cars"):
        home()
        game = mode not in ("english", "cars")
        if game:
            play("park")
            play(mode)
        else:
            if mode == "cars":
                click('nav [data-to="cars"]')
            click('[data-round="-1"]')
            if mode == "cars":
                assert not page.locator(".explore").count()
            elif page.locator(".explore").count():
                play("scene")
                play("resume")
            else:
                page.wait_for_selector(".world")
            for _ in range(5 if mode == "cars" else 3):
                click('[data-action="next"]')
        if mode == "sound":
            page.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('/nature/'))")
        for n in range(5 if mode == "cars" else 3):
            target = page.evaluate("session.questions[session.index].id")
            before = page.evaluate("id=>stat(all.get(id)).total", target)
            click(f'[data-choice]:not([data-choice="{target}"])')
            click(f'[data-choice="{target}"]')
            assert page.evaluate("id=>data.stars.includes(id)", target) == (mode != "cars")
            assert page.evaluate("id=>stat(all.get(id)).total", target) == before + int(not game)
            page.wait_for_selector("#cheer:visible")
            if n == 0:
                page.wait_for_function("!praisePlayer.paused && praisePlayer.currentTime>0")
                click('[data-action="question"]')
                assert page.evaluate("praisePlayer.paused")
            click("#advance")
        page.wait_for_selector(".finish")
        print(mode, "OK", flush=True)

    earned = page.evaluate("data.stars")
    page.reload()
    assert page.evaluate("data.stars") == earned
    home()
    play("park")
    play("ocean")
    play("swim")
    home()
    play("garden")
    page.wait_for_selector(".world")
    click(".z-land")
    assert not page.locator(".z-buttons, [data-play=road]").count()
    click(".z-label")
    click("[data-friend]")
    click(".picture [data-to=home]")
    play("park")
    play("book")
    click('nav [data-to="cars"]')
    assert page.locator("[data-brand]").count() == 100
    click("[data-brand]")
    page.wait_for_selector("[data-brand][aria-pressed=true]")
    assert page.evaluate("document.body.scrollWidth<=innerWidth")
    # Review, saved family observations and the two separate progress stores.
    click('nav [data-to="gallery"]')
    click('[data-filter="1"]')
    click('[data-word="apple"]')
    click('dialog [data-say="apple"]')
    click('dialog .close')
    click('#parent')
    click('[data-filter="1"]')
    click('[data-mark="apple"]')
    click('dialog input[data-j="1"]')
    click('dialog .close')
    page.reload()
    assert page.evaluate("stat(all.get('apple')).observed[1]")
    for mode in ('words', 'cars'):
        click('nav [data-to="review"]')
        click(f'[data-mode="{mode}"]')
        click('[data-action="review"]')
        assert page.evaluate('session.isReview && !!session.car') == (mode == 'cars')
        click('[data-action="next"]')
        click('[data-action="prev"]')
        assert page.evaluate('session.index===0')
    click('#parent')
    click('[data-action="reset"]')
    click('[data-action="clear"]')
    assert page.evaluate("seen(bank(true))===0 && seen(bank(false))>0")
    home()
    click('#parent')
    click('[data-setting="still"]')
    page.select_option('[data-setting="advance"]', 'auto')
    home()
    play('garden')
    page.wait_for_selector('.world')
    click('.z-land')
    assert page.evaluate("!$('.z-land').getAnimations({subtree:true}).length")
    page.evaluate("start([all.get('apple')])")
    click('[data-action="next"]')
    click('[data-choice="apple"]')
    page.wait_for_selector('.finish')
    click('.high-five')
    assert "击掌成功" in page.inner_text('#cheer')
    print("Gallery, review, settings, observations, reset, auto advance and high five OK")
    assert not errors, errors
    print("Collections, sound, scenes and logos OK")


if __name__ == "__main__":
    with local_server() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        exercise(browser.new_page(viewport={"width": 390, "height": 844}), url)
        browser.close()
