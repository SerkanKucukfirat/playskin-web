/* DNA görselleri: destekleyen tarayıcılarda şeffaf zeminli döngü videosuyla değişir.
   Safari VP9 şeffaflığını göstermediği için orada ve hareket azaltma açıkken sabit görsel kalır. */
(function () {
  var ua = navigator.userAgent;
  var safari = /^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(ua);
  if (safari || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var probe = document.createElement('video');
  if (!probe.canPlayType('video/webm; codecs="vp09.00.10.08"')) return;
  document.querySelectorAll('img[data-dna-video]').forEach(function (img) {
    var v = document.createElement('video');
    for (var i = 0; i < img.attributes.length; i++) {
      var a = img.attributes[i];
      if (a.name !== 'src' && a.name !== 'alt' && a.name !== 'loading' && a.name !== 'data-dna-video') v.setAttribute(a.name, a.value);
    }
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.poster = img.getAttribute('src');
    v.preload = 'metadata';
    v.src = img.getAttribute('data-dna-video');
    img.replaceWith(v);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) v.play().catch(function () {}); else v.pause(); }); });
    io.observe(v);
  });
})();
