"""Run from repo root with python tests/test_app.py after installing Playwright."""
import io
import os
import wave
import tempfile
import json
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def test_app():
    server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
    Thread(target=server.serve_forever, daemon=True).start()
    errors, outside = [], []
    url = 'http://127.0.0.1:%s/' % server.server_port
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page = browser.new_page(viewport={'width':1340,'height':960})
        page.set_default_timeout(3500)
        page.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
        page.on('request',lambda r: outside.append(r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
        page.goto(url)
        click = page.click
        text = page.inner_text
        read = page.evaluate
        def snap(name):
            if os.getenv('SHOTS'):
                page.screenshot(path=os.path.join(os.environ['SHOTS'],name+'.png'),full_page=True)
        snap('today')
        assert text('#heading') and read('d.shelf.length===0 && !d.online')
        click('#settings')
        page.fill('#userName','Robin')
        page.fill('#eveningName','Evening star')
        for item in page.locator('#palettes button').all():
            item.click()
            assert read('document.documentElement.dataset.theme===d.theme')
        click('#finished')
        click('#pm')
        assert 'Robin' in text('#greet') and 'Evening star' in text('#voice')
        click('#change')
        snap('projects')
        assert page.locator('[data-build]').count()==5
        click('[data-build=beacon]')
        click('#lite')
        assert '0 of 2' in text('#count')
        click('[data-i="0"]')
        click('[data-i="1"]')
        assert '1 / 6' in text('#label')
        click('#all')
        click('#change')
        click('[data-build=mill]')
        click('#all')
        assert '0 / 6' in text('#label')
        click('#am')
        click('#all')
        page.reload()
        assert read('d.name==="Robin" && d.project==="mill" && d.theme==="midnight"')
        assert '1 / 6' in text('#label')
        click('#change')
        click('[data-build=beacon]')
        assert '1 / 6' in text('#label')
        click('#companion')
        sound=io.BytesIO()
        with wave.open(sound,'wb') as wav:
            wav.setparams((1,2,8000,0,'NONE','not compressed'))
            wav.writeframes(b'\\0'*4000)
        page.set_input_files('#voiceFile',{'name':'test.wav','mimeType':'audio/wav','buffer':sound.getvalue()})
        page.wait_for_selector('#playerSpace audio')
        click('#lineDone')
        page.reload()
        assert read('!!lineFor(0)[0] && !backupData().data.clips')
        click('#companion')
        click('#removeLine')
        page.wait_for_selector('#playerSpace button')
        click('#lineDone')
        assert read('!lineFor(0)[0]')
        click('[data-page=shelf]')
        click('#catalogue')
        click('#suggestions button:first-child')
        click('#doneScan')
        assert read('d.shelf.length===1 && !!d.shelf[0].ingredients')
        click('#add')
        page.fill('#name','My cleanser')
        click('#store')
        assert read('d.shelf.length===2')
        click('[data-page=journal]')
        with page.expect_download() as download:
            click('#download')
        path=Path(tmp)/'backup.json'
        download.value.save_as(path)
        data=json.loads(path.read_text())
        assert len(data['data']['awards'])==2
        page.set_input_files('#backupFile',path)
        with page.expect_navigation():
            click('#confirmRestore')
        assert read('d.name==="Robin" && d.shelf.length===2')
        page.set_viewport_size({'width':375,'height':812})
        snap('phone')
        for t in ['today','shelf','journal']:
            click('[data-page='+t+']')
            assert read('document.documentElement.scrollWidth<=innerWidth')
        click('[data-page=today]')
        click('#settings')
        assert read("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
        click('#finished')
        assert read('projects.every(p=>p.layers.length===7 && p.steps.length===6)')
        assert read("due({mode:'alternate',start:'2026-01-01'},'2026-01-03') && !due({mode:'alternate',start:'2026-01-01'},'2026-01-02')")
        assert not errors,errors
        assert not outside,outside
        browser.close()
    server.shutdown()
    print('Tend browser checks passed')

if __name__=='__main__':
    test_app()
