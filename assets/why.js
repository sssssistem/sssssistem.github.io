/* 빠진 까닭 이름표 (2026-12-29). 종목 신호등에서 80점 이상 종목이 왜 빠졌는지 시장 · 업종 · 종목 몫으로 보여 줌.
   자료: data/attract/index.json 의 why (stock_attract/scripts/why.py). 자료에 why 가 없으면 아무것도 안 그림.
   화면 뼈대에 기대지 않게 #detail · #rank 와 stocks-ready 만 씀. 숫자 76 · 62 · 52 의 근거는 research/why_label */
(function () {
  var det = document.getElementById("detail"), body = document.querySelector("#rank tbody");
  if (!det || !body) return;
  var KIND = {
    market: { ko: "시장 탓", c: "var(--whyM)", img: "market", h: "길이 다 막혔어요", p: "시장이 풀리면 같이 움직이는 편이에요", v: 76 },
    sector: { ko: "업종 탓", c: "var(--whyS)", img: "sector", h: "이 차선만 막혔어요", p: "업종이 풀려야 움직여요", v: 62 },
    stock: { ko: "종목 탓", c: "var(--whyO)", img: "stock", h: "이 차만 고장 났어요", p: "초록불이어도 못 갈 수 있어요", v: 52 },
    old: { ko: "오래 눌림", c: "var(--whyL)" }
  }, ORDER = ["market", "sector", "stock", "old"], by = {}, list = [], pick = "", all = false;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var pct = function (v) { var t = Math.abs(v).toFixed(1); return (+t === 0 ? "" : v > 0 ? "+" : "−") + t + "%"; };
  var tag = function (t, sm) { return '<i class="whyTag' + (sm ? " sm" : "") + '" style="--c:' + KIND[t].c + '">' + KIND[t].ko + "</i>"; };
  var nm = function (t) { return esc(by[t] && by[t].name_ko || t); };

  function bar(w) {
    if (w.t === "old") return "";
    var cell = function (v, c) { return v ? '<i style="width:' + v + "%;background:var(--why" + c + ')"></i>' : ""; };
    return '<div class="whyBar" role="img" aria-label="빠진 몫: 시장 ' + w.m + "%, 업종 " + w.s + "%, 종목 " + w.o + '%"><div>' + cell(w.m, "M") + cell(w.s, "S") + cell(w.o, "O") + "</div></div>";
  }
  function line(w) {
    if (w.t === "old") return w.r >= 3 ? "석 달 동안 조금 올랐지만 아직 많이 눌린 자리예요." : "오래전에 빠져서 석 달째 그대로예요.";
    if (w.t === "market") return "나스닥이 " + pct(w.n) + " 빠지는 동안 같이 밀렸어요.";
    if (w.t === "sector") return (w.p && w.p.length ? w.p.map(nm).join(" · ") + "도 같이 빠졌어요. " : "") + "비슷한 10종목 평균 " + pct(w.pr);
    if (w.pr == null) return "시장이나 업종보다 이 종목 사정이 커요.";
    return "비슷한 10종목은 평균 " + pct(w.pr) + (w.pr >= .05 ? " 올랐는데 이 종목은 빠졌어요." : "였어요.");
  }

  // 상세 화면 안: 고른 종목의 까닭
  function onDetail() {
    var s = by[det.dataset.ticker], w = s && s.why;
    if (!w || det.getAttribute("aria-busy") || det.querySelector(".whyNow")) return;
    var box = document.createElement("div");
    box.className = "whyNow" + (det.classList.contains("signalView") ? " ssPanel" : "");
    box.innerHTML = '<div class="whyTop"><h3>왜 빠졌을까?</h3>' + tag(w.t) + "<b>석 달 동안 " + pct(w.r) + "</b></div>" + bar(w)
      + (w.t === "old" ? "" : '<div class="whyKey"><span style="--c:var(--whyM)">시장 ' + w.m + '%</span><span style="--c:var(--whyS)">업종 ' + w.s + '%</span><span style="--c:var(--whyO)">종목 ' + w.o + "%</span></div>")
      + "<p>" + line(w) + "</p>";
    (det.querySelector(".comment") || det.firstElementChild).after(box);
  }
  // 순위표: 종목 이름 옆에 작은 이름표 (신호등 칸은 휴대폰에서 화면 밖이라)
  function onRank() {
    body.querySelectorAll("tr[data-t]").forEach(function (tr) {
      var s = by[tr.dataset.t], td = tr.children[0];
      if (s && s.why && td && !td.querySelector(".whyTag")) td.insertAdjacentHTML("beforeend", " " + tag(s.why.t, true));
    });
  }
  // 설명과 지금 종목
  function draw(sec) {
    var on = list.filter(function (s) { return s.why.t === pick; }), rows = all ? on : on.slice(0, 5);
    sec.querySelector(".whyPick").innerHTML = ORDER.map(function (t) {
      return '<button type="button" data-k="' + t + '" aria-pressed="' + (t === pick) + '" style="--c:' + KIND[t].c + '"><b>' + list.filter(function (s) { return s.why.t === t; }).length + "</b>" + KIND[t].ko + "</button>";
    }).join("");
    sec.querySelector(".whyRows").innerHTML = rows.map(function (s) {
      return '<button type="button" data-t="' + esc(s.ticker) + '"><span class="whyHead"><b>' + esc(s.name_ko || s.name) + "</b><small>" + esc(s.ticker) + "</small><i>" + s.score.toFixed(1) + "점</i></span>" + bar(s.why)
        + '<span class="whyLine">석 달 동안 <b>' + pct(s.why.r) + "</b> · " + line(s.why) + "</span></button>";
    }).join("") + (on.length > rows.length ? '<button type="button" class="whyMore">' + (on.length - rows.length) + "종목 더 보기</button>" : "") || '<p class="whyNone">지금은 없어요.</p>';
  }
  function section(date) {
    var sec = document.createElement("section");
    sec.className = "card whyCard"; sec.id = "why";
    sec.innerHTML = '<div><h2>왜 빠졌을까?</h2><p class="whySub">점수가 같아도 빠진 까닭은 달라요</p></div><div class="whyCases">' + ORDER.slice(0, 3).map(function (t) {
      var k = KIND[t];
      return '<div class="whyCase" style="--c:' + k.c + '"><div class="whyPic"><img src="assets/why_' + k.img + '.webp" alt="" width="456" height="426" loading="lazy"></div><div>' + tag(t) + "<strong>" + k.h + "</strong><small>" + k.p + "</small><em>" + k.v + "%</em><span>제자리로 돌아옴</span></div></div>";
    }).join("") + '</div><p class="whyNote">2006년부터 초록불이 켜진 S&amp;P 500 종목 가운데 2년 안에 1년 고점을 되찾은 비율이에요. 나스닥도 제자리로 돌아온 경우만 셌어요. 오를 종목을 고르는 표시가 아니라, 무엇이 풀려야 하는지 보여 주는 설명이에요.</p>'
      + '<div class="whyNowHead"><h3>지금 80점 이상 ' + list.length + "종목</h3><small>" + esc(date) + ' 종가</small></div><div class="whyPick" role="group" aria-label="빠진 까닭 고르기"></div><div class="whyRows"></div>'
      + '<p class="whyNote">최근 60거래일 하락을 나스닥, 비슷하게 움직이는 10종목, 그 종목 사정으로 나눴어요. 막대 가운데에 걸린 색이 이름표예요. 하락이 5%보다 작으면 나누지 않고 오래 눌림이라고 적어요.</p>';
    sec.onclick = function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.k) { pick = b.dataset.k; all = false; draw(sec); sec.querySelector('[data-k="' + pick + '"]').focus(); }
      else if (b.dataset.t) { if (typeof show === "function") show(b.dataset.t); else location.hash = b.dataset.t; }
      else { all = true; draw(sec); }
    };
    draw(sec);
    document.getElementById("rank").closest("section").before(sec);
  }

  function start() {
    if (list.length || typeof LIST === "undefined" || !LIST.length) return;
    LIST.forEach(function (s) { by[s.ticker] = s; });
    list = LIST.filter(function (s) { return s.why && KIND[s.why.t] && isFinite(s.score); }).sort(function (a, b) { return b.score - a.score; });
    if (!list.length) return;
    pick = ORDER.find(function (t) { return list.some(function (s) { return s.why.t === t; }); });
    section(typeof INDEX !== "undefined" && INDEX ? INDEX.date : "");
    new MutationObserver(onRank).observe(body, { childList: true }); onRank();
    new MutationObserver(onDetail).observe(det, { childList: true, attributes: true, attributeFilter: ["aria-busy", "data-ticker"] }); onDetail();
  }
  var css = document.createElement("style");
  css.textContent = `
:root{--whyM:#2563eb;--whyS:#c2620a;--whyO:#d9362f;--whyL:#64748b}
.whyTag{display:inline-block;font-style:normal;white-space:nowrap;font-size:13px;font-weight:700;line-height:1.4;color:#fff;background:var(--c);padding:3px 11px 4px;border-radius:99px;letter-spacing:-.02em}
.whyTag.sm{font-size:11px;padding:1px 8px 2px;margin-left:4px}
.whyBar{position:relative;padding-top:15px}.whyBar>div{display:flex;gap:2px;height:14px;border-radius:5px;overflow:hidden}.whyBar i{display:block;height:100%}
.whyBar:before{content:"절반";position:absolute;top:0;left:50%;transform:translateX(-50%);font-size:10px;line-height:13px;opacity:.7}
.whyBar:after{content:"";position:absolute;left:calc(50% - 1px);bottom:-3px;width:2px;height:20px;border-radius:2px;background:currentColor}
.whyNow{display:grid;gap:11px;min-width:0}.whyNow:not(.ssPanel){background:var(--sunk);border-radius:16px;padding:16px 18px}
.whyTop{display:flex;flex-wrap:wrap;align-items:center;gap:6px 9px}.whyTop h3{margin:0;font-size:17px;font-weight:700;letter-spacing:-.03em}.whyTop>b{margin-left:auto;font-size:14px}
.whyNow p{margin:0;font-size:14px}.whyKey{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}.whyKey span:before{content:"";display:inline-block;width:9px;height:9px;border-radius:3px;background:var(--c);margin-right:5px}
.whyCard h3{margin:0;font-size:17px;letter-spacing:-.03em}.whySub{margin:4px 0 0;color:var(--muted);font-size:14px}
.whyCases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.whyCase{border-radius:18px;overflow:hidden;background:var(--sunk);min-width:0}
.whyPic{background:linear-gradient(color-mix(in srgb,var(--c) 20%,var(--panel)),color-mix(in srgb,var(--c) 7%,var(--panel)));display:grid;place-items:center}.whyPic img{display:block;width:min(100%,230px);height:auto}
.whyCase>div:last-child{padding:14px 16px 16px;align-self:center}.whyCase strong{display:block;margin-top:8px;font-size:18px;line-height:1.3;letter-spacing:-.045em}.whyCase small{display:block;color:var(--muted);font-size:13px;letter-spacing:-.02em}
.whyCase em{font-style:normal;font-weight:800;font-size:28px;line-height:1.2;letter-spacing:-.05em;color:color-mix(in srgb,var(--c) 78%,var(--ink));margin-right:6px}.whyCase em+span{font-size:12.5px;color:var(--muted);white-space:nowrap}
.whyNote{margin:0;font-size:12.5px;line-height:1.65;color:var(--muted)}.whyNowHead{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:4px}.whyNowHead small{color:var(--muted);font-size:13px}
.whyPick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.whyPick button{font:inherit;font-size:13px;color:var(--ink);background:var(--sunk);border:2px solid transparent;border-radius:14px;padding:8px 2px 9px;cursor:pointer;letter-spacing:-.03em}
.whyPick b{display:block;font-size:22px;line-height:1.2;color:color-mix(in srgb,var(--c) 78%,var(--ink))}.whyPick button[aria-pressed=true]{border-color:var(--c)}
.whyRows{display:grid}.whyRows>button{display:grid;gap:7px;width:100%;font:inherit;text-align:left;color:var(--ink);background:none;border:0;border-top:1px solid var(--line);padding:14px 2px;cursor:pointer}.whyRows>button:first-child{border-top:0}
.whyHead{display:flex;align-items:baseline;gap:7px;min-width:0}.whyHead b{font-size:16px;letter-spacing:-.03em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.whyHead small{color:var(--muted);font-size:12px}.whyHead i{font-style:normal;margin-left:auto;font-size:14px;white-space:nowrap}
.whyLine{font-size:13.5px;color:var(--muted)}.whyLine b{color:var(--ink)}.whyRows>.whyMore{text-align:center;font-weight:700;font-size:14px;color:var(--accent-ink,var(--ink))}.whyNone{margin:0;padding:14px 0;color:var(--muted)}
@media(max-width:700px){.whyCases{grid-template-columns:1fr}.whyCase{display:grid;grid-template-columns:44% 1fr}#rank .whyTag{display:table;margin:3px 0 0}}
`;
  document.head.append(css);
  document.addEventListener("stocks-ready", start);
  start();
})();
