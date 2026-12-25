/* 시스템 트레이딩 공용 스크립트: 머리글(탭), 링크, 숫자 표시 */
(function () {
  // 화면 밝기: auto(휴대폰 설정 따라) · light · dark. 이 기기에 기억 (2026-12-02)
  var TKEY = "theme";
  function getTheme() { try { return localStorage.getItem(TKEY) || "auto"; } catch (e) { return "auto"; } }
  function applyTheme(t) { if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
  applyTheme(getTheme());
  var TICON = {
    auto: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"></path></svg>',
    light: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>',
    dark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>'
  };
  var TNAME = { auto: "자동(휴대폰 설정)", light: "밝게", dark: "어둡게" };
  function themeButton() {
    var t = getTheme();
    return '<button type="button" class="theme-btn" data-theme-btn aria-label="화면 밝기: ' + TNAME[t] + ' (누르면 바뀜)" title="화면 밝기: ' + TNAME[t] + '">' + TICON[t] + "</button>";
  }
  function wireTheme() {
    document.querySelectorAll("[data-theme-slot]").forEach(function (el) { el.innerHTML = themeButton(); });
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-theme-btn]"); if (!b) return;
      var order = ["auto", "light", "dark"], t = order[(order.indexOf(getTheme()) + 1) % 3];
      try { localStorage.setItem(TKEY, t); } catch (e) {}
      applyTheme(t);
      document.querySelectorAll("[data-theme-btn]").forEach(function (x) { x.outerHTML = themeButton(); });
    });
  }
  // 텔레그램·구글 시트 주소. 비어 있으면 버튼이 '준비 중'으로 보여요.
  var LINKS = { telegram: "https://t.me/ssistemd", sheet: "", member: "" };

  var PAGE = location.pathname.split("/").pop().toLowerCase() || "home.html";
  // 첫 항목은 각 메뉴의 기본 진입점입니다.
  var menus = [
    ["홈", [["home.html","홈"]], "M3 10 12 3l9 7v11h-6v-7H9v7H3Z"],
    ["시장", [["market.html","시장 요약"],["score.html","신호등"],["stocks.html","개별주"]], "M3 4v16h18M6 14l5-5 4 3 6-7"],
    ["운용", [["overview.html","한눈에"],["five.html","퇴근 후 5분"]], "M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8a9 9 0 0 0-8-8Z"],
    ["전략", [["tide.html","TIDE"],["bitgak.html","빗각"],["alpha.html","ALPHA"],["accum.html","적립식"]], "M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4"],
    ["더보기", [["app.html","앱·알림"]], "M4 12h1m6 0h1m6 0h1"]
  ];
  var personal = ["내 화면", [["my_tide.html","TIDE 전체"],["my_deungdae.html","등대"],["my_bitgak.html","빗각 지금"]]];
  function header() {
    var active = menus.concat([personal]).find(function (group) {
      return group[1].some(function (tab) { return tab[0] === PAGE; });
    });
    var mine = active === personal;
    try { mine = mine || !!localStorage.getItem("vault_pass"); } catch (e) {}
    function link(group, mobile) {
      var selected = group === active || (mobile && group === menus[4] && active === personal);
      var icon = mobile ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + group[2] + '"/></svg>' : "";
      return '<a href="' + group[1][0][0] + '"' + (selected ? ' aria-current="location"' : '') + '>' + icon + group[0] + '</a>';
    }
    var mast = document.createElement("header");
    mast.className = "hn";
    mast.innerHTML = '<div class="in"><a class="b" href="home.html">시스템 트레이딩</a>' +
      '<nav class="desktop-links" aria-label="주 메뉴">' +
      menus.slice(1).map(function (g) { return link(g, false); }).join("") + '</nav>' +
      (mine ? link(personal, false) : "") + themeButton() + '</div>';
    var old = document.querySelector("header.hn");
    if (old) old.replaceWith(mast);
    else document.body.prepend(mast);
    var bar = document.createElement("nav");
    bar.className = "site-dock";
    bar.setAttribute("aria-label","주 메뉴");
    bar.innerHTML = menus.map(function (g) { return link(g, true); }).join("");
    document.body.appendChild(bar);
    if (!active || active[1].length < 2) return;
    var nav = document.createElement("nav");
    nav.className = "pagetabs";
    nav.setAttribute("aria-label",active[0]);
    nav.innerHTML = active[1].map(function (tab) {
      return '<a href="' + tab[0] + '"' + (tab[0] === PAGE ? ' aria-current="page"' : '') + '>' + tab[1] + '</a>';
    }).join("");
    var main = document.querySelector("main.page") || document.querySelector("main");
    if (main) main.prepend(nav);
    else {
      var wrap = document.createElement("div");
      wrap.className = "pagetabs-wrap";
      wrap.appendChild(nav);
      mast.after(wrap);
    }
    var current = nav.querySelector("[aria-current]");
    if (current) nav.scrollLeft = current.offsetLeft - nav.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }

  function links() {
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var url = LINKS[a.getAttribute("data-link")];
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
      else { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); a.title = "준비 중"; }
    });
  }

  window.MD = {
    json: function (url) {
      return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    },
    // 신호등 (2026-12-24): 90점 이상 초록 · 80점대 노랑 · 그 아래 빨강
    lampName: function (s) { return s >= 90 ? "초록불" : s >= 80 ? "노란불" : "빨간불"; },
    lamp: function (s) { var k = s >= 90 ? "g" : s >= 80 ? "y" : "r"; return '<span class="lamp ' + k + '" role="img" aria-label="' + (k === "g" ? "초록불" : k === "y" ? "노란불" : "빨간불") + '"><i></i><i></i><i></i></span>'; },
    // 탭 위쪽 캐릭터 말풍선 (2026-12-24)
    say: function (b, t) { var x = document.getElementById("sayB"), y = document.getElementById("sayS"); if (x) x.textContent = b; if (y) y.textContent = t || ""; },
    pct: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      d = d === undefined ? 1 : d;
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d) + "%";
    },
    signed: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d === undefined ? 1 : d);
    },
    esc: function (s) {
      return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    md: function (iso) { // "2026-11-18" → "11.18"
      if (!iso) return "";
      var p = String(iso).slice(0, 10).split("-");
      return p.length === 3 ? p[1] + "." + p[2] : iso;
    }
  };

  // 앱(홈 화면에 추가)과 푸시 알림용 서비스 워커
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (e) { console.log("[앱] 서비스 워커 등록 실패", e); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () { header(); links(); wireTheme(); });
})();
