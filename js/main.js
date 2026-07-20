"use strict";

document.addEventListener("DOMContentLoaded",()=>{

  // 1. Nav scroll
  const nav=document.getElementById("nav");
 window.addEventListener("scroll",()=>nav.classList.toggle("scrolled",window.scrollY>60));
  // 2. Smooth scroll for specular buttons
  document.querySelectorAll(".specular-button").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const href=btn.dataset.href||btn.dataset.link;
      if(!href||href==="#") return;
      if(href.startsWith("#")){
        const t=document.querySelector(href);
        if(t) window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-70,behavior:"smooth"});
      } else {
        window.open(href,"_blank");
      }
    });
  });

  // 4. Stats counter
  document.querySelectorAll(".stat-num").forEach(el=>{
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          const target=parseInt(e.target.getAttribute("data-target"),10),dur=2000,start=performance.now();
          const tick=now=>{
            const p=Math.min((now-start)/dur,1);
            e.target.textContent=Math.floor((1-Math.pow(1-p,3))*target)+"+";
            if(p<1) requestAnimationFrame(tick);else e.target.textContent=target+"+";
          };
          requestAnimationFrame(tick);obs.unobserve(e.target);
        }
      });
    },{threshold:.5});
    obs.observe(el);
  });

  // 5. Hero entrance + Enhanced stagger reveal + Parallax
  // Hero entrance animation
  var heroContent = document.querySelector(".hero-content");
  if (heroContent) { heroContent.classList.add("hero-entrance"); setTimeout(function() { heroContent.classList.add("loaded"); }, 100); }

  // Enhanced stagger system
  document.querySelectorAll(".section-header").forEach(function(h) { h.classList.remove("reveal"); h.classList.add("reveal-item"); });
 document.querySelectorAll(".project-card,.strength-card,.about-experience").forEach(function(c) { c.classList.remove("reveal"); c.classList.add("reveal-item"); });
  document.querySelectorAll(".contact .reveal").forEach(function(c) { c.classList.remove("reveal"); c.classList.add("reveal-item"); });
 var sObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        var el = e.target;
        if (el.classList.contains("section-header")) {
          el.classList.add("revealed");
          var section = el.closest("section");
          if (section) {
            var items = section.querySelectorAll(".project-card,.strength-card,.about-experience");
            items.forEach(function(item, i) { setTimeout(function() { item.classList.add("revealed"); }, 250 + i * 140); });
          }
        } else {
          el.classList.add("revealed");
        }
        sObs.unobserve(el);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -60px 0px" });
  document.querySelectorAll(".reveal-item").forEach(function(el) { sObs.observe(el); });

  // Subtle parallax for project cards
  var pTick = false;
  window.addEventListener("scroll", function() {
    if (!pTick) { requestAnimationFrame(function() {
      document.querySelectorAll(".project-card").forEach(function(card) {
        var rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100 && rect.bottom > -100) {
          var speed = 0.08;
          var y = (rect.top - window.innerHeight / 2) * speed;
          var thumb = card.querySelector(".project-thumb");
          if (thumb) thumb.style.transform = "translateY(" + y.toFixed(1) + "px)";
        }
      });
      pTick = false;
    }); pTick = true; }
  });

  // 6. Active nav link

  // 6. Active nav link
 const secs=document.querySelectorAll("section[id]"),nls=document.querySelectorAll(".nav-link");
 window.addEventListener("scroll",()=>{
   let cur="";const sy=window.scrollY+80;
   secs.forEach(s=>{const t=s.offsetTop,h=s.offsetHeight;if(sy>=t&&sy<t+h)cur=s.getAttribute("id")});
    nls.forEach(l=>{const m=l.getAttribute("href")==="#"+cur;l.classList.toggle("active",m);l.style.color=m?"var(--text)":"var(--text-secondary)"});
 });


  // 7. Project Modal
 var modal = document.getElementById("projectModal");
 var modalInner = document.querySelector('.modal');
 var modalMedia = document.querySelector("#modalMedia .modal-media-inner");
  var modalTitle = document.getElementById("modalTitle");
  var modalDesc = document.getElementById("modalDesc");
  var modalClose = document.getElementById("modalClose");
  var modalPrev = document.getElementById("modalPrev");
  var modalNext = document.getElementById("modalNext");
  var modalCounter = document.getElementById("modalCounter");
  if (modal) {
    var currentMedia = [];
    var currentIndex = 0;
    var currentDescs = [];

    function showMedia() {
      // Update description based on current image
       if (currentDescs.length > currentIndex && currentMedia[currentIndex]) {
        modalDesc.textContent = currentDescs[currentIndex];
      } else {
        // Keep the project-level description for video/pdf
      }
      if (currentMedia.length === 0) {
        modalMedia.innerHTML = '<div style="padding:60px;color:var(--text-muted);font-size:.85rem;text-align:center">暂无媒体内容<br><span style="font-size:.72rem">请在项目卡片的 data-modal-images / data-modal-videos 中添加图片或视频路径</span></div>';
        modalPrev.style.display = "none";
        modalNext.style.display = "none";
        modalCounter.textContent = "";
        resetModalWidth();
        return;
      }
      modalPrev.style.display = "flex";
      modalNext.style.display = "flex";
      modalCounter.textContent = (currentIndex + 1) + " / " + currentMedia.length;
      var item = currentMedia[currentIndex];
      if (item.type === "image") {
        var img = document.createElement('img');
        img.style.cssText = 'max-width:100%;max-height:80vh;object-fit:contain;display:block;margin:0 auto';
        img.alt = modalTitle.textContent;
        img.loading = 'lazy';
        img.onload = function() {
          var vpw = window.innerWidth - 100;
          var vph = window.innerHeight - 180;
          var natW = img.naturalWidth;
          var natH = img.naturalHeight;
          if (natW && natH) {
            var ratio = natW / natH;
            var w = Math.min(natW, vpw);
            var h = w / ratio;
            if (h > vph) { h = vph; w = h * ratio; }
            modalInner.style.setProperty('--modal-w', Math.round(w) + 'px');
          }
        };
        img.src = item.src;
        modalMedia.innerHTML = '';
        modalMedia.appendChild(img);
       } else if (item.type === "video") {
          var videoEl = document.createElement('video');
          videoEl.controls = true;
          videoEl.autoplay = true;
          videoEl.muted = true;
          videoEl.style.cssText = 'max-width:100%;max-height:80vh;display:block;margin:0 auto';
          videoEl.addEventListener('loadedmetadata', function() {
            var vpw = window.innerWidth - 100;
            var vph = window.innerHeight - 180;
            var natW = videoEl.videoWidth;
            var natH = videoEl.videoHeight;
            if (natW && natH) {
              var ratio = natW / natH;
              var w = Math.min(natW, vpw);
              var h = w / ratio;
              if (h > vph) { h = vph; w = h * ratio; }
              modalInner.style.setProperty('--modal-w', Math.round(w) + 'px');
            }
          });
          videoEl.src = item.src;
          modalMedia.innerHTML = '';
          modalMedia.appendChild(videoEl);
        } else if (item.type === "pdf") {
        modalMedia.innerHTML = '<embed src="' + item.src + '" type="application/pdf" style="width:100%;min-height:80vh;border:none">';
        resetModalWidth();
      }
    }
    function resetModalWidth() {
      modalInner.style.setProperty('--modal-w', '900px');
    }

    // Open modal on project card click
    document.querySelectorAll(".project-card").forEach(function(card) {
      card.addEventListener("click", function() {
        var title = card.getAttribute("data-modal-title") || "";
        var desc = card.getAttribute("data-modal-desc") || "";
        var images = [];
        var videos = [];
        try { images = JSON.parse(card.getAttribute("data-modal-images") || "[]"); } catch(e) {}
        try { currentDescs = JSON.parse(card.getAttribute("data-modal-imagedescs") || "[]"); } catch(e) { currentDescs = []; }
        try { videos = JSON.parse(card.getAttribute("data-modal-videos") || "[]"); } catch(e) {}
        currentMedia = [];
        images.forEach(function(src) { currentMedia.push({ type: "image", src: src }); });
        videos.forEach(function(src) { currentMedia.push({ type: src.endsWith(".pdf") ? "pdf" : "video", src: src }); });
        currentIndex = 0;
        modalTitle.textContent = title;
        modalDesc.textContent = desc;
        showMedia();
        modal.classList.add("active");
        document.body.style.overflow = "hidden";
      });
    });

    modalClose.addEventListener("click", function() {
      modal.classList.remove("active");
      document.body.style.overflow = "";
      modalMedia.innerHTML = "";
    });

    modal.addEventListener("click", function(e) {
      if (e.target === modal) {
        modal.classList.remove("active");
        document.body.style.overflow = "";
        modalMedia.innerHTML = "";
      }
    });

    modalPrev.addEventListener("click", function() {
      if (currentMedia.length > 0) {
        currentIndex = (currentIndex - 1 + currentMedia.length) % currentMedia.length;
        showMedia();
      }
    });

    modalNext.addEventListener("click", function() {
      if (currentMedia.length > 0) {
        currentIndex = (currentIndex + 1) % currentMedia.length;
        showMedia();
      }
    });

    document.addEventListener("keydown", function(e) {
      if (!modal.classList.contains("active")) return;
      if (e.key === "Escape") {
        modal.classList.remove("active");
        document.body.style.overflow = "";
        modalMedia.innerHTML = "";
      }
      if (e.key === "ArrowLeft") {
        if (currentMedia.length > 0) {
          currentIndex = (currentIndex - 1 + currentMedia.length) % currentMedia.length;
          showMedia();
        }
      }
      if (e.key === "ArrowRight") {
        if (currentMedia.length > 0) {
          currentIndex = (currentIndex + 1) % currentMedia.length;
          showMedia();
        }
      }
    });
  }


  // 8. CursorGrid — interactive grid background for hero
  (function initCursorGrid() {
    var container = document.getElementById('heroGrid');
    if (!container) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'cursor-grid__canvas';
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var cfg = {
        cellSize: 30,
        color: '#36e8f3',
        radius: 140,
      falloff: 'smooth',
      holdTime: 400,
      fadeDuration: 800,
      lineWidth: 1.2,
        maxOpacity: 0.6,
      fillOpacity: 0,
      gridOpacity: 0,
      cellRadius: 0,
      clickPulse: true,
      pulseSpeed: 600
    };

    var FALLOFF_CURVES = {
      linear: function(t) { return t; },
      smooth: function(t) { return t * t * (3 - 2 * t); },
      sharp: function(t) { return t * t * t; }
    };

    function hexToRgb(hex) {
      var h = hex.replace('#', '');
      var v = h.length === 3 ? h.split('').map(function(c) { return c + c; }).join('') : h;
      var num = parseInt(v, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cols = 0, rows = 0, offX = 0, offY = 0;
    var alphas = new Float32Array(0);
    var touched = new Float64Array(0);
    var w = 0, h = 0;
    var pulses = [];
    var raf = 0;
    var running = false;
    var lastFrame = 0;

    function rebuild() {
      w = container.offsetWidth;
      h = container.offsetHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cfg.cellSize) + 1;
      rows = Math.ceil(h / cfg.cellSize) + 1;
      offX = (w - cols * cfg.cellSize) / 2;
      offY = (h - rows * cfg.cellSize) / 2;
      alphas = new Float32Array(cols * rows);
      touched = new Float64Array(cols * rows);
    }

    function cellCenter(i) {
      var cx = offX + (i % cols) * cfg.cellSize + cfg.cellSize / 2;
      var cy = offY + Math.floor(i / cols) * cfg.cellSize + cfg.cellSize / 2;
      return [cx, cy];
    }

    function energize(x, y, boost) {
      var r = Math.max(cfg.radius, 1);
      var ease = FALLOFF_CURVES[cfg.falloff] || FALLOFF_CURVES.linear;
      var now = performance.now();
      var minCol = Math.max(0, Math.floor((x - r - offX) / cfg.cellSize));
      var maxCol = Math.min(cols - 1, Math.floor((x + r - offX) / cfg.cellSize));
      var minRow = Math.max(0, Math.floor((y - r - offY) / cfg.cellSize));
      var maxRow = Math.min(rows - 1, Math.floor((y + r - offY) / cfg.cellSize));
      for (var cRow = minRow; cRow <= maxRow; cRow++) {
        for (var cCol = minCol; cCol <= maxCol; cCol++) {
          var i = cRow * cols + cCol;
          var cxcy = cellCenter(i);
          var cx = cxcy[0], cy = cxcy[1];
          var dist = Math.hypot(cx - x, cy - y);
          if (dist > r) continue;
          var level = ease(1 - dist / r) * cfg.maxOpacity * (boost || 1);
          if (level > alphas[i]) {
            alphas[i] = level;
            touched[i] = now;
          } else if (level > 0) {
            touched[i] = now;
          }
        }
      }
    }

    function draw(now) {
      var dt = Math.min(now - lastFrame, 50);
      lastFrame = now;
      ctx.clearRect(0, 0, w, h);
      var rgb = hexToRgb(cfg.color);
      var cr = rgb[0], cg = rgb[1], cb = rgb[2];

      if (cfg.gridOpacity > 0) {
        ctx.strokeStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + cfg.gridOpacity + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var cCol = 0; cCol <= cols; cCol++) {
          var gx = Math.round(offX + cCol * cfg.cellSize) + 0.5;
          ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
        }
        for (var cRow = 0; cRow <= rows; cRow++) {
          var gy = Math.round(offY + cRow * cfg.cellSize) + 0.5;
          ctx.moveTo(0, gy); ctx.lineTo(w, gy);
        }
        ctx.stroke();
      }

      for (var pi = pulses.length - 1; pi >= 0; pi--) {
        var pulse = pulses[pi];
        var age = (now - pulse.t0) / 1000;
        var ringR = age * cfg.pulseSpeed;
        if (ringR > Math.hypot(w, h)) { pulses.splice(pi, 1); continue; }
        var band = cfg.cellSize;
        var minCol = Math.max(0, Math.floor((pulse.x - ringR - band - offX) / cfg.cellSize));
        var maxCol = Math.min(cols - 1, Math.floor((pulse.x + ringR + band - offX) / cfg.cellSize));
        var minRow = Math.max(0, Math.floor((pulse.y - ringR - band - offY) / cfg.cellSize));
        var maxRow = Math.min(rows - 1, Math.floor((pulse.y + ringR + band - offY) / cfg.cellSize));
        for (var cRow = minRow; cRow <= maxRow; cRow++) {
          for (var cCol = minCol; cCol <= maxCol; cCol++) {
            var i = cRow * cols + cCol;
            var cxcy = cellCenter(i);
            var dist = Math.hypot(cxcy[0] - pulse.x, cxcy[1] - pulse.y);
            if (Math.abs(dist - ringR) < band / 2 && cfg.maxOpacity > alphas[i]) {
              alphas[i] = cfg.maxOpacity;
              touched[i] = now;
            }
          }
        }
      }

      var anyVisible = pulses.length > 0;
      var fadeStep = dt / Math.max(cfg.fadeDuration, 16);
      var half = cfg.cellSize / 2;

      for (var i = 0; i < alphas.length; i++) {
        var a = alphas[i];
        if (a <= 0) continue;
        if (now - touched[i] > cfg.holdTime) {
          a = Math.max(0, a - fadeStep);
          alphas[i] = a;
          if (a <= 0) continue;
        }
        anyVisible = true;
        var cxcy = cellCenter(i);
        var cx = cxcy[0], cy = cxcy[1];
        var gradient = ctx.createRadialGradient(cx, cy, half * 0.1, cx, cy, cfg.cellSize);
        gradient.addColorStop(0, 'rgba(' + cr + ',' + cg + ',' + cb + ',' + a + ')');
        gradient.addColorStop(1, 'rgba(' + cr + ',' + cg + ',' + cb + ',0)');
        var rx = cx - half + 0.5;
        var ry = cy - half + 0.5;
        var rs = cfg.cellSize - 1;
        ctx.beginPath();
        if (cfg.cellRadius > 0) { ctx.roundRect(rx, ry, rs, rs, cfg.cellRadius); }
        else { ctx.rect(rx, ry, rs, rs); }
        if (cfg.fillOpacity > 0) {
          ctx.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + (a * cfg.fillOpacity) + ')';
          ctx.fill();
        }
        ctx.strokeStyle = gradient;
        ctx.lineWidth = cfg.lineWidth;
        ctx.stroke();
      }

      if (anyVisible) { raf = requestAnimationFrame(draw); }
      else { running = false; if (cfg.gridOpacity <= 0) ctx.clearRect(0, 0, w, h); }
    }

    function wake() {
      if (running) return;
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(draw);
    }

    function toLocal(e) {
      var rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    }

    function onPointerMove(e) {
      var xy = toLocal(e);
      energize(xy[0], xy[1]);
      wake();
    }

    function onPointerDown(e) {
      if (!cfg.clickPulse) return;
      var xy = toLocal(e);
      pulses.push({ x: xy[0], y: xy[1], t0: performance.now() });
      wake();
    }

    function isInsideHero(clientX, clientY) {
      var heroRect = document.querySelector('.hero').getBoundingClientRect();
      return clientX >= heroRect.left && clientX <= heroRect.right && clientY >= heroRect.top && clientY <= heroRect.bottom;
    }

    function onDocPointerMove(e) {
      if (isInsideHero(e.clientX, e.clientY)) {
        onPointerMove(e);
      }
    }

    function onDocPointerDown(e) {
      if (isInsideHero(e.clientX, e.clientY)) {
        onPointerDown(e);
      }
    }

    var ro = new ResizeObserver(function() { rebuild(); wake(); });
    ro.observe(container);
    rebuild();
    wake();

    // Listen on document so pointermove fires even over the canvas overlay
    document.addEventListener('pointermove', onDocPointerMove);
    document.addEventListener('pointerdown', onDocPointerDown);

    window.addEventListener('beforeunload', function() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('pointermove', onDocPointerMove);
      document.removeEventListener('pointerdown', onDocPointerDown);
    });
  })();

});


// Copy functions for contact section
function copyEmail() {
  navigator.clipboard.writeText('1298838464@qq.com').catch(function() {
    // Fallback for older browsers
    var ta = document.createElement('textarea');
    ta.value = '1298838464@qq.com';
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
  showToast('已复制邮箱号');
}

function copyPhone() {
  navigator.clipboard.writeText('15250402477').catch(function() {
    var ta = document.createElement('textarea');
    ta.value = '15250402477';
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
  showToast('已复制电话号码');
}

function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.opacity = '1';
  if (window._toastTimer) clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function() {
    t.style.opacity = '0';
  }, 2000);
}
