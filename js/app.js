(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* index overlay */
  var indexBtn = document.getElementById("indexBtn");
  var indexNav = document.getElementById("indexNav");
  var indexLabel = document.getElementById("indexLabel");
  function setIndex(open){
    indexNav.classList.toggle("open", open);
    indexBtn.setAttribute("aria-expanded", open ? "true" : "false");
    indexLabel.textContent = open ? "CLOSE" : "INDEX";
    document.body.style.overflow = open ? "hidden" : "";
  }
  indexBtn.addEventListener("click", function(){
    setIndex(!indexNav.classList.contains("open"));
  });
  indexNav.addEventListener("click", function(e){
    if (e.target.closest("a")) setIndex(false);
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && indexNav.classList.contains("open")) setIndex(false);
  });

  /* scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function(el){ el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        /* fade in on entry, fade back out when scrolled away */
        entry.target.classList.toggle("in", entry.isIntersecting);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
  }

  /* vortex parallax */
  var layers = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  if (!reduced && layers.length) {
    var ticking = false;
    function update(){
      ticking = false;
      var vh = window.innerHeight;
      layers.forEach(function(layer){
        var rect = layer.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        layer.style.transform = "translateY(" + (progress * -46) + "px)";
      });
    }
    window.addEventListener("scroll", function(){
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* copy email */
  var copyBtn = document.getElementById("copyEmail");
  var copyNote = document.getElementById("copyNote");
  copyBtn.addEventListener("click", function(){
    var email = "2200032374cser@gmail.com";
    function done(ok){
      copyNote.textContent = ok ? "Copied — " + email : "Email: " + email;
      copyNote.classList.toggle("ok", ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function(){ done(true); }, function(){ done(false); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = email; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { done(document.execCommand("copy")); } catch (e) { done(false); }
      document.body.removeChild(ta);
    }
  });

  document.getElementById("toTop").addEventListener("click", function(){
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
})();

// After deploying the backend (Render/Railway), replace this with its URL:
  const API_BASE = "https://portfolio-main-backend-nzok.onrender.com";
  // Warm up the free-tier backend as soon as the page loads,
  // so it is awake by the time someone fills the form.
  fetch(API_BASE + "/api/requests", { method: "GET" }).catch(() => {});
  document.getElementById("request-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("request-status");
    const data = Object.fromEntries(new FormData(e.target));
    status.textContent = "Sending…";
    try {
      const r = await fetch(API_BASE + "/api/requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error();
      status.textContent = "Sent ✅ I will get back to you soon.";
      e.target.reset();
    } catch { status.textContent = "Could not send. Please email me instead."; }
  });

(function(){
    var el = document.getElementById("send-request");
    if (!el) return;
    if (!("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    new IntersectionObserver(function(entries){
      entries.forEach(function(e){ el.classList.toggle("in", e.isIntersecting); });
    }, { threshold: 0.12 }).observe(el);
  })();

(function(){
    /* preloader fade-out */
    var pre = document.getElementById("preloader");
    var fill = document.getElementById("loadFill"), pct = document.getElementById("loadPct");
    var progress = 0, loaded = false;
    window.addEventListener("load", function(){ loaded = true; });
    var timer = setInterval(function(){
      progress += loaded ? 14 : Math.random() * 9 + 2;
      if (!loaded && progress > 88) progress = 88;
      if (progress >= 100) {
        progress = 100; clearInterval(timer);
        setTimeout(function(){ if (pre) pre.classList.add("done"); }, 320);
      }
      if (fill) fill.style.width = progress + "%";
      if (pct) pct.textContent = Math.floor(progress) + "%";
    }, 110);
    setTimeout(function(){ loaded = true; }, 2600);

    /* scroll progress bar */
    var bar = document.getElementById("progress");
    window.addEventListener("scroll", function(){
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }, { passive: true });

    /* count-up stats */
    var stats = document.querySelectorAll(".stat b");
    if ("IntersectionObserver" in window) {
      var so = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (!e.isIntersecting) return;
          var el = e.target, raw = el.textContent.trim();
          var num = parseFloat(raw), suffix = raw.replace(/[\d.]/g, "");
          if (isNaN(num)) return;
          var dec = raw.indexOf(".") > -1 ? 2 : 0, t0 = null;
          function step(ts){
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / 1400, 1);
            el.textContent = (num * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suffix;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          so.unobserve(el);
        });
      }, { threshold: 0.4 });
      stats.forEach(function(s){ so.observe(s); });
    }

    /* 3D tilt on projects + cursor ring (desktop) */
    if (window.matchMedia("(hover:hover)").matches) {
      document.querySelectorAll(".project").forEach(function(card){
        card.addEventListener("mousemove", function(ev){
          var r = card.getBoundingClientRect();
          var x = (ev.clientX - r.left) / r.width - .5;
          var y = (ev.clientY - r.top) / r.height - .5;
          card.style.transform = "perspective(900px) rotateY(" + (x * 5) + "deg) rotateX(" + (-y * 5) + "deg) translateX(6px)";
        });
        card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
      });
      var dot = document.getElementById("cursorDot");
      document.addEventListener("mousemove", function(ev){
        dot.style.opacity = "1";
        dot.style.left = ev.clientX + "px";
        dot.style.top = ev.clientY + "px";
      });
      document.querySelectorAll("a,button").forEach(function(el){
        el.addEventListener("mouseenter", function(){ dot.style.width = "34px"; dot.style.height = "34px"; });
        el.addEventListener("mouseleave", function(){ dot.style.width = "14px"; dot.style.height = "14px"; });
      });
    }
  })();

(function(){
  /* typing role rotator */
  var roles=["full-stack web apps.","cloud solutions on AWS.","data-driven platforms.","booking & reservation systems.","things people actually use."];
  var el=document.getElementById("roleText"), ri=0, ci=0, del=false;
  function type(){
    var word=roles[ri];
    el.textContent=word.slice(0,ci);
    if(!del){ ci++; if(ci>word.length){del=true; return setTimeout(type,1500);} }
    else { ci--; if(ci===0){del=false; ri=(ri+1)%roles.length;} }
    setTimeout(type, del?34:62);
  }
  if(el) type();

  /* floating gold particles */
  var cv=document.getElementById("particles"), ctx=cv.getContext("2d"), W,H,pts=[];
  function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;}
  size(); addEventListener("resize",size);
  for(var i=0;i<55;i++) pts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.6,s:Math.random()*.45+.12,o:Math.random()*.5+.15,ph:Math.random()*6.28});
  (function draw(t){
    ctx.clearRect(0,0,W,H);
    pts.forEach(function(p){
      p.y-=p.s; p.x+=Math.sin(t/1600+p.ph)*.25;
      if(p.y<-6){p.y=H+6;p.x=Math.random()*W;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);
      ctx.fillStyle="rgba(160,120,55,"+p.o+")";ctx.fill();
    });
    requestAnimationFrame(draw);
  })(0);

  /* magnetic buttons + hero mouse parallax (desktop) */
  if(matchMedia("(hover:hover)").matches){
    document.querySelectorAll(".btn").forEach(function(b){
      b.addEventListener("mousemove",function(e){
        var r=b.getBoundingClientRect();
        b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.22)+"px,"+((e.clientY-r.top-r.height/2)*.32)+"px) scale(1.04)";
      });
      b.addEventListener("mouseleave",function(){b.style.transform="";});
    });
    var hero=document.querySelector(".hero");
    if(hero) hero.addEventListener("mousemove",function(e){
      var x=(e.clientX/innerWidth-.5), y=(e.clientY/innerHeight-.5);
      hero.style.transform="translate("+(x*-10)+"px,"+(y*-8)+"px)";
    });
  }
})();

/* --- level 4: Lucky's ideas (2026-12-27) --- */
(function(){
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  /* shine sweep styles for project + certificate cards */
  var style = document.createElement("style");
  style.textContent =
    ".cert{position:relative;overflow:hidden}" +
    ".project::after,.cert::after{content:'';position:absolute;top:0;bottom:0;left:-70%;width:45%;" +
    "background:linear-gradient(105deg,transparent,rgba(212,175,105,.28),transparent);" +
    "transform:skewX(-18deg);pointer-events:none;z-index:4}" +
    ".project:hover::after,.cert:hover::after,.cert:focus-visible::after{left:125%;transition:left .9s ease}" +
    ".hero-name h1{cursor:pointer}" +
    ".gold-bit{position:fixed;z-index:999;pointer-events:none;border-radius:2px}";
  document.head.appendChild(style);

  /* decode/scramble section labels as they scroll into view */
  var glyphs = "◎✦/\\<>#01";
  function scramble(el){
    var original = el.textContent, frame = 0, total = 22;
    var timer = setInterval(function(){
      frame++;
      var settled = Math.floor((frame / total) * original.length);
      var out = original.slice(0, settled);
      for (var i = settled; i < original.length; i++) {
        out += original[i] === " " ? " " : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (frame >= total) { clearInterval(timer); el.textContent = original; }
    }, 34);
  }
  if ("IntersectionObserver" in window) {
    var lo = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        scramble(e.target);
        lo.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".label .serif").forEach(function(el){ lo.observe(el); });
  }

  /* hidden delight: click the big name, gold burst */
  var name = document.querySelector(".hero-name h1");
  if (name) {
    name.title = "Psst — click me";
    name.addEventListener("click", function(ev){
      var colors = ["#d4af69", "#b49a77", "#111110", "#e8d5a8"];
      for (var i = 0; i < 30; i++) {
        var bit = document.createElement("span");
        bit.className = "gold-bit";
        var size = 5 + Math.random() * 7;
        bit.style.width = size + "px";
        bit.style.height = size * (Math.random() > .5 ? 1 : .45) + "px";
        bit.style.background = colors[i % colors.length];
        bit.style.left = ev.clientX + "px";
        bit.style.top = ev.clientY + "px";
        document.body.appendChild(bit);
        var angle = Math.random() * Math.PI * 2;
        var dist = 90 + Math.random() * 230;
        var dx = Math.cos(angle) * dist;
        var dy = Math.sin(angle) * dist - 90;
        var anim = bit.animate([
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
          { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + (dy + 260) + "px)) rotate(" + (Math.random() * 540 - 270) + "deg)", opacity: 0 }
        ], { duration: 950 + Math.random() * 550, easing: "cubic-bezier(.17,.67,.35,1)" });
        (function(b){ anim.onfinish = function(){ b.remove(); }; })(bit);
      }
    });
  }
})();
