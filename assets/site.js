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

  // ---- phone auto-format (모든 연락처 칸) ----
  Array.prototype.forEach.call(document.querySelectorAll('input[type="tel"]'), function (phone) {
    phone.addEventListener("input", function () {
      var v = this.value.replace(/\D/g, "").slice(0, 11);
      if (v.length > 7) this.value = v.slice(0, 3) + "-" + v.slice(3, 7) + "-" + v.slice(7);
      else if (v.length > 3) this.value = v.slice(0, 3) + "-" + v.slice(3);
      else this.value = v;
    });
  });

  // ---- 상담 신청서 전송 (2026-12-13 개편) ----
  // 누르면 서버를 기다리지 않고 바로 '접수 완료' 화면으로 넘어가고, 전송은 뒤에서 끝까지 진행(keepalive).
  // 1순위: 구글 웹 앱(와와 전용 시트 기록 + 메일). 실패하거나 12초 안에 답이 없으면 FormSubmit으로 다시 보냄.
  // 두 곳 모두 실패한 것이 확인될 때만 신청서를 다시 보여 주고 전화 안내(입력한 내용은 그대로 둠).
  var LEAD_URL = "https://script.google.com/macros/s/AKfycbwjkRCFaQ_H4o9e1IFihs-BSxpOrNptt8GowvVdojCEWCkyBBcDk_VF5OclUysBzxZ6WA/exec";
  var BACKUP_URL = "https://formsubmit.co/ajax/ookkoo12@naver.com";
  function postLead(url, body, headers, ms) {
    var ac = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, ms) : 0;
    return fetch(url, { method: "POST", headers: headers, body: body, keepalive: true, signal: ac ? ac.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { return !!(r.ok && j && String(j.success) === "true"); }, function () { return false; }); })
      .catch(function () { return false; })
      .then(function (ok) { if (timer) clearTimeout(timer); return ok; });
  }
  function deliverLead(data) {
    var body = JSON.stringify(data);
    return postLead(LEAD_URL, body, { "Content-Type": "text/plain;charset=utf-8" }, 12000).then(function (ok) {
      if (ok) return true;
      return postLead(BACKUP_URL, body, { "Content-Type": "application/json", "Accept": "application/json" }, 20000);
    });
  }
  function leadId() { return "WW-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(); }
  function sget(k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }

  Array.prototype.forEach.call(document.querySelectorAll("form[data-lead]"), function (form) {
    var msg = form.querySelector(".form-msg");
    var sending = false;
    function showErr(text, el) {
      if (msg) { msg.textContent = text; msg.className = "form-msg err"; }
      if (el) el.focus();
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (sending) return;
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;
      if (msg) { msg.textContent = ""; msg.className = "form-msg"; }
      var tel = form.querySelector('input[type="tel"]');
      var digits = tel ? tel.value.replace(/\D/g, "") : "";
      if (digits.length < 9 || digits.length > 11) return showErr("연락처를 다시 확인해 주세요. (예: 010-1234-5678)", tel);
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === "submit" || el.type === "checkbox" || el.type === "button") return;
        data[el.name] = String(el.value || "").trim();
      });
      var id = leadId();
      data["접수번호"] = id;
      data["신청경로"] = form.getAttribute("data-lead");
      data["신청 페이지"] = location.href;
      data["처음 들어온 페이지"] = sget("vr_l") || location.href;
      data["유입 경로"] = sget("vr_r") || document.referrer || "(직접 접속)";
      data["접수시각"] = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
      sending = true;
      var kids = Array.prototype.slice.call(form.children);
      var done = document.createElement("div");
      done.className = "form-done";
      done.setAttribute("role", "status");
      done.innerHTML = '<h3>신청이 접수되었습니다</h3><p>담당자가 평일 10:00–19:00에 순서대로 연락드립니다.<br>급하시면 <a href="tel:+821031315305">010-3131-5305</a>로 전화 주세요.</p><p class="no">접수번호 ' + id + "</p>";
      kids.forEach(function (k) { k.hidden = true; });
      form.appendChild(done);
      document.body.classList.remove("typing");
      deliverLead(data).then(function (ok) {
        sending = false;
        if (ok) { form.reset(); return; }
        form.removeChild(done);
        kids.forEach(function (k) { k.hidden = false; });
        showErr("전송이 되지 않았습니다. 입력하신 내용은 그대로 있으니 다시 눌러 주시거나 010-3131-5305로 전화 주세요.");
      });
    });
  });

  // 입력 중에는 모바일 하단 버튼·채팅 버튼을 숨겨 입력칸을 가리지 않게 함
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("form[data-lead]") && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) document.body.classList.add("typing");
  });
  document.addEventListener("focusout", function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (!(a && a.closest && a.closest("form[data-lead]"))) document.body.classList.remove("typing");
    }, 60);
  });

  // 신청서가 화면에 보이는 동안은 떠 있는 채팅 버튼을 숨김(동의 문구·버튼을 가리지 않게)
  var leadForms = document.querySelectorAll("form[data-lead]");
  if (leadForms.length && "IntersectionObserver" in window) {
    var seen = new Set();
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      document.body.classList.toggle("form-in-view", seen.size > 0);
    }, { threshold: 0.05 });
    Array.prototype.forEach.call(leadForms, function (f) { fio.observe(f); });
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
