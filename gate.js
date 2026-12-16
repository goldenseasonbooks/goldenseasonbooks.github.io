/* Antes de abrir el regalo, pide nombre y email y los guarda en la planilla de Golden Season
   (formulario de Google "Lectores Golden Season"). Si la persona ya los dejó en este dispositivo,
   no se los vuelve a pedir. Si algo falla al enviar, igual se abre el regalo. */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd-dq_ufLqjQDmTMj20xvOkKJO4IKFrtUezX_DbkDcrZFQq9A/formResponse';
  var NOMBRE = 'entry.1339934882', EMAIL = 'entry.1943196538', REGALO = 'entry.2054642677';
  var KEY = 'gs_lector';
  var regalo = (document.currentScript && document.currentScript.getAttribute('data-regalo')) || 'Regalo';

  function yaRegistrado() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function recordar(n, m) { try { localStorage.setItem(KEY, JSON.stringify({ n: n, m: m })); } catch (e) {} }
  function datosGuardados() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  function enviar(n, m) {
    var d = new FormData();
    d.append(NOMBRE, n); d.append(EMAIL, m); d.append(REGALO, regalo);
    return fetch(FORM, { method: 'POST', mode: 'no-cors', body: d }).catch(function () {});
  }

  // si ya se registró antes, no se le pide nada; solo se anota (una vez) si abre el otro regalo
  if (yaRegistrado()) {
    var g = datosGuardados();
    var vista = false; try { vista = !!localStorage.getItem('gs_r_' + regalo); } catch (e) {}
    if (g && !vista) { enviar(g.n, g.m); try { localStorage.setItem('gs_r_' + regalo, '1'); } catch (e) {} }
    return;
  }

  var css = document.createElement('style');
  css.textContent =
    '#gs-gate{position:fixed;inset:0;z-index:9999;background:#fcf7ef;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:28px 18px;font-family:"Atkinson Hyperlegible",Verdana,system-ui,sans-serif;color:#3a2a1d}' +
    '#gs-gate .box{width:100%;max-width:560px;margin-top:4vh}' +
    '#gs-gate .brand{font:600 .95rem "Poppins","Segoe UI",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7a6450}' +
    '#gs-gate .brand b{color:#c98a2b}' +
    '#gs-gate h1{font:700 clamp(2rem,7vw,2.7rem)/1.1 "Poppins","Segoe UI",system-ui,sans-serif;margin:14px 0 10px}' +
    '#gs-gate p{font-size:1.25rem;line-height:1.5;color:#7a6450;margin:0 0 20px;text-wrap:balance}' +
    '#gs-gate label{display:block;font:600 1.15rem "Poppins","Segoe UI",system-ui,sans-serif;margin:16px 0 8px;color:#3a2a1d}' +
    '#gs-gate input{width:100%;box-sizing:border-box;font:1.35rem "Atkinson Hyperlegible",Verdana,sans-serif;padding:16px 16px;border:2px solid #ead9c2;border-radius:14px;background:#fffdf9;color:#3a2a1d}' +
    '#gs-gate input:focus{outline:3px solid #c98a2b;outline-offset:2px;border-color:#c98a2b}' +
    '#gs-gate button{width:100%;margin-top:24px;font:700 1.4rem "Poppins","Segoe UI",system-ui,sans-serif;background:#8a4f1d;color:#fffaf2;border:0;border-radius:16px;padding:18px;cursor:pointer}' +
    '#gs-gate button:disabled{opacity:.6}' +
    '#gs-gate .err{color:#a1361b;font-size:1.1rem;min-height:1.4em;margin-top:10px}' +
    '#gs-gate .lead{font-size:min(1.25rem,5.1vw);white-space:nowrap;color:#3a2a1d;font-weight:700;margin:0 0 8px}#gs-gate .small{font-size:.82rem;line-height:1.45;margin-top:16px;color:#7a6450;text-align:center}';
  document.head.appendChild(css);

  var gate = document.createElement('div');
  gate.id = 'gs-gate';
  gate.innerHTML =
    '<form class="box" novalidate>' +
    '<span class="brand"><b>Golden Season</b> · Un regalo para ti</span>' +
    '<h1>Antes de empezar</h1>' +
    '<p class="lead">Nos encantaría seguir en contacto.</p><p>Déjanos tu nombre y tu email<br>y te avisaremos cuando haya<br>libros y regalos nuevos.</p>' +
    '<label for="gs-n">Tu nombre</label><input id="gs-n" name="n" autocomplete="name" required>' +
    '<label for="gs-m">Tu email</label><input id="gs-m" name="m" type="email" inputmode="email" autocomplete="email" required>' +
    '<div class="err" id="gs-err" aria-live="polite"></div>' +
    '<button type="submit">Continuar</button>' +
    '<p class="small">No compartimos tus datos con nadie. Si un día no quieres recibir más emails, nos lo dices y listo.</p>' +
    '</form>';

  function mostrar() {
    document.body.appendChild(gate);
    document.documentElement.style.overflow = 'hidden';
    var f = gate.querySelector('form'), err = gate.querySelector('#gs-err');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.n.value.trim(), m = f.m.value.trim();
      if (!n) { err.textContent = 'Escribe tu nombre, por favor.'; f.n.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { err.textContent = 'Revisa tu email: parece que le falta algo.'; f.m.focus(); return; }
      err.textContent = ''; f.querySelector('button').disabled = true; f.querySelector('button').textContent = 'Un momento…';
      var listo = function () {
        recordar(n, m);
        try { localStorage.setItem('gs_r_' + regalo, '1'); } catch (e2) {}
        gate.remove(); document.documentElement.style.overflow = '';
      };
      enviar(n, m).then(listo, listo);
      setTimeout(listo, 4000);   // nunca dejar a nadie esperando
    });
    setTimeout(function () { gate.querySelector('#gs-n').focus(); }, 50);
  }
  if (document.body) mostrar(); else document.addEventListener('DOMContentLoaded', mostrar);
})();
