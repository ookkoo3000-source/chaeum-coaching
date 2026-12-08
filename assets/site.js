(function () {
  "use strict";

  // ---- mobile menu ----
  var mb = document.querySelector(".menu-btn");
  var mn = document.getElementById("mobileNav");
  if (mb && mn) {
    mb.addEventListener("click", function () {
      var open = mn.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---- reveal on scroll ----
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- phone auto-format ----
  var phone = document.getElementById("f-phone");
  if (phone) {
    phone.addEventListener("input", function () {
      var v = this.value.replace(/\D/g, "").slice(0, 11);
      if (v.length > 7) this.value = v.slice(0, 3) + "-" + v.slice(3, 7) + "-" + v.slice(7);
      else if (v.length > 3) this.value = v.slice(0, 3) + "-" + v.slice(3);
      else this.value = v;
    });
  }

  // ---- form submit via fetch ----
  var form = document.getElementById("applyForm");
  var msg = document.getElementById("formMsg");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = "전송 중…";
      msg.className = "form-msg";
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      }).then(function (r) {
        if (r.ok) {
          form.reset();
          msg.textContent = "신청이 접수되었습니다. 담당자가 곧 연락드리겠습니다.";
          msg.className = "form-msg ok";
          btn.textContent = "신청 완료";
        } else {
          throw new Error("bad response");
        }
      }).catch(function () {
        msg.textContent = "전송에 실패했습니다. 010-3131-5305로 전화 주시면 바로 도와드리겠습니다.";
        msg.className = "form-msg err";
        btn.disabled = false;
        btn.textContent = "무료 학습진단 신청하기";
      });
    });
  }

  // ---- center finder (centers.html) ----
  // 지점 데이터는 assets/centers.json 하나로 관리합니다. centers.html의 카드 HTML은
  // .gemini_tmp/gen_centers.py가 그 JSON에서 생성하므로, 이 스크립트는 생성된
  // .center-card 엘리먼트를 data-region/data-search 속성 기준으로 보이고/숨기기만 합니다.
  var centerGrid = document.getElementById("centerGrid");
  if (centerGrid) {
    var cards = Array.prototype.slice.call(centerGrid.querySelectorAll(".center-card"));
    var countEl = document.getElementById("centerCount");
    var emptyEl = document.getElementById("centerEmpty");
    var searchEl = document.getElementById("centerSearch");
    var chips = document.querySelectorAll(".finder-chip");
    var activeRegion = "all";

    function applyFilter() {
      var q = (searchEl.value || "").trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var region = card.getAttribute("data-region");
        var hay = card.getAttribute("data-search") || "";
        var regionOk = activeRegion === "all" || region === activeRegion;
        var searchOk = !q || hay.indexOf(q) !== -1;
        var show = regionOk && searchOk;
        card.hidden = !show;
        if (show) visible++;
      });
      countEl.textContent = visible;
      emptyEl.hidden = visible > 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        activeRegion = chip.getAttribute("data-region");
        applyFilter();
      });
    });
    searchEl.addEventListener("input", applyFilter);

    applyFilter();
  }
})();


/* 방문 보고(텔레그램): 페이지 주소·유입 경로·무작위 방문자 번호만 보냅니다. 이름·연락처 같은 입력 내용은 보내지 않습니다. */
(function () {
  var EP = 'https://visit-report.ookkoo12.workers.dev/e';
  if (window.__vr || navigator.webdriver || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])|\.github\.io$/.test(location.hostname)) return;
  window.__vr = 1;
  function send(t) {
    try {
      var v = localStorage.getItem('vr_id');
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('vr_id', v); }
      if (!sessionStorage.getItem('vr_l')) { sessionStorage.setItem('vr_l', location.href); sessionStorage.setItem('vr_r', document.referrer || ''); }
      var b = JSON.stringify({ t: t, p: location.pathname, l: sessionStorage.getItem('vr_l'), r: sessionStorage.getItem('vr_r'), v: v });
      if (!(navigator.sendBeacon && navigator.sendBeacon(EP, b))) fetch(EP, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(function () {});
    } catch (e) {}
  }
  var first = false;
  try { first = !sessionStorage.getItem('vr_l'); } catch (e) {}
  send('pageview');
  if (!first && /\/thanks(\.html)?\/?$/.test(location.pathname)) send('form_submit_success');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) send('tel_click');
    else if (/^sms:/i.test(h)) send('sms_click');
    else if (/kakao\.com/i.test(h)) send('kakao_click');
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute) return;
    var act = (f.getAttribute('action') || '') + (f.getAttribute('data-endpoint') || '');
    if (!/formsubmit|script\.google/i.test(act) && f.id !== 'leadForm') return;
    var nx = f.querySelector('input[name="_next"]');
    if (nx && /thanks/.test(nx.value)) return;
    if (!f.checkValidity || f.checkValidity()) send('form_submit');
  }, true);
  window.addEventListener('load', function () {
    try { if (typeof window.ChannelIO === 'function') window.ChannelIO('onShowMessenger', function () { send('chat_click'); }); } catch (e) {}
  });
})();

/* 방문 통계(site-stats): 통계 화면용 스크립트를 불러옵니다. 입력 내용·이름·연락처는 보내지 않습니다. */
(function () { try { if (window.__va) return; window.__va = 1; var s = document.createElement('script'); s.async = true;
  s.src = 'https://site-stats.ookkoo12.workers.dev/v.js';
  document.head.appendChild(s); } catch (e) {} })();
