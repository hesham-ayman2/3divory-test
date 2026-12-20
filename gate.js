// GitHub test copy only: a password screen before the pages show. The screen runs in the browser, so it keeps
// casual visitors out; the code itself is public on GitHub.
(function () {
  var H = '7ec926b2ceccbaec1a080d6115e7e7424c26eb3d17d0e33a5d34108ea4f94f88', K = '3divory-gate';
  try { if (localStorage.getItem(K) === H) return } catch (e) {}
  var root = document.documentElement; root.style.visibility = 'hidden';
  function show() {
    var d = document.createElement('div');
    d.setAttribute('style', 'visibility:visible;position:fixed;inset:0;z-index:2147483647;background:#1b0c3a;display:flex;align-items:center;justify-content:center;font-family:monospace');
    d.innerHTML = '<form style="background:#fff;border:4px solid #000;box-shadow:6px 6px 0 #ff3fa4;padding:22px;width:min(320px,86vw);text-align:center">'
      + '<div style="font-weight:700;font-size:20px;color:#7b2ff7;margin-bottom:6px">3DIVORY · TEST</div>'
      + '<div style="font-size:13px;color:#333;margin-bottom:14px">Enter the password · أدخل كلمة المرور</div>'
      + '<input type="password" autocomplete="current-password" style="width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:3px solid #000">'
      + '<button style="margin-top:12px;width:100%;padding:10px;font:700 15px monospace;background:#ffd23f;border:3px solid #000;cursor:pointer">ENTER</button>'
      + '<div data-e style="min-height:18px;margin-top:8px;font-size:12px;color:#e0245e"></div></form>';
    document.body.appendChild(d);
    var f = d.querySelector('form'), i = d.querySelector('input'), e = d.querySelector('[data-e]'); i.focus();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(i.value)).then(function (b) {
        var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2) }).join('');
        if (h !== H) { e.textContent = 'Wrong password · كلمة المرور غير صحيحة'; i.value = ''; i.focus(); return }
        try { localStorage.setItem(K, H) } catch (x) {}
        d.remove(); root.style.visibility = '';
      });
    });
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
