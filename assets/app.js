// The PHP version puts the list in the page (window.GALLERY);
// the GitHub Pages version loads it from media.json.
(function () {
  "use strict";
  if (window.GALLERY) return galleryStart(window.GALLERY);
  fetch("media.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(galleryStart)
    .catch(function () { galleryStart({ items: [], albums: [] }); });
})();

function galleryStart(data) {
  "use strict";
  data.items = data.items || [];
  data.albums = data.albums || [];
  var BATCH = 40;

  var grid = document.getElementById("grid");
  var filtersEl = document.getElementById("filters");
  var emptyEl = document.getElementById("empty");
  var countEl = document.getElementById("count");
  var moreEl = document.getElementById("more");

  var lb = document.getElementById("lightbox");
  var lbStage = document.getElementById("lbStage");
  var lbCaption = document.getElementById("lbCaption");

  var view = [];        // items in the current filter
  var shown = 0;        // how many of them are rendered
  var current = -1;     // index open in the lightbox
  var lastFocus = null;
  var filter = { kind: "all", album: null };

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function fmtDate(t) {
    return new Date(t * 1000).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  // ---------- header count ----------
  var nPhotos = data.items.filter(function (i) { return i.type === "photo"; }).length;
  var nVideos = data.items.length - nPhotos;
  countEl.textContent = [
    nPhotos ? plural(nPhotos, "photo") : "",
    nVideos ? plural(nVideos, "video") : ""
  ].filter(Boolean).join(" \u00b7 ");

  // ---------- filters ----------
  function addButton(label, onClick, pressed) {
    var b = el("button", { type: "button", "aria-pressed": pressed ? "true" : "false", text: label });
    b.addEventListener("click", function () {
      filtersEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      onClick();
    });
    filtersEl.appendChild(b);
  }
  if (data.items.length) {
    addButton("All", function () { setFilter("all", null); }, true);
    if (nPhotos && nVideos) {
      addButton("Photos", function () { setFilter("photo", null); });
      addButton("Videos", function () { setFilter("video", null); });
    }
    if (data.albums.length) {
      filtersEl.appendChild(el("span", { class: "sep", "aria-hidden": "true" }));
      data.albums.forEach(function (a) {
        addButton(a, function () { setFilter("all", a); });
      });
    }
  }

  function setFilter(kind, album) {
    filter = { kind: kind, album: album };
    view = data.items.filter(function (i) {
      return (kind === "all" || i.type === kind) && (album === null || i.album === album);
    });
    grid.innerHTML = "";
    shown = 0;
    renderMore();
    emptyEl.hidden = view.length > 0;
  }

  // ---------- tiles ----------
  var revealer = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
        });
      }, { rootMargin: "100px" })
    : null;

  function makeTile(item, index) {
    var media;
    if (item.type === "video") {
      // "#t=0.1" makes browsers show the first frame as a preview.
      media = el("video", { src: item.src + "#t=0.1", preload: "metadata", muted: "", playsinline: "" });
      media.muted = true;
    } else {
      media = el("img", { src: item.src, alt: item.title, loading: "lazy", decoding: "async" });
    }
    var kids = [media, el("span", { class: "label", text: item.title })];
    if (item.type === "video") kids.push(el("span", { class: "play", "aria-hidden": "true" }));

    var tile = el("button", {
      type: "button", class: "tile",
      "aria-label": (item.type === "video" ? "Play video: " : "Open photo: ") + item.title
    }, kids);
    tile.addEventListener("click", function () { openAt(index); });
    if (revealer) revealer.observe(tile); else tile.classList.add("in");
    return tile;
  }

  function renderMore() {
    var end = Math.min(shown + BATCH, view.length);
    var frag = document.createDocumentFragment();
    for (var i = shown; i < end; i++) frag.appendChild(makeTile(view[i], i));
    grid.appendChild(frag);
    shown = end;
  }

  // Load the next batch when the user nears the bottom.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && shown < view.length) renderMore();
    }, { rootMargin: "800px" }).observe(moreEl);
  } else {
    BATCH = Infinity;
  }

  // ---------- lightbox ----------
  function show(index) {
    current = (index + view.length) % view.length;
    var item = view[current];
    lbStage.innerHTML = "";
    var media = item.type === "video"
      ? el("video", { src: item.src, controls: "", autoplay: "", playsinline: "" })
      : el("img", { src: item.src, alt: item.title });
    lbStage.appendChild(media);
    lbCaption.textContent = item.title;
    var meta = [item.album, fmtDate(item.time), (current + 1) + " / " + view.length].filter(Boolean).join(" \u00b7 ");
    lbCaption.appendChild(el("small", { text: meta }));

    // Preload neighbouring photos so next/previous feel instant.
    [current + 1, current - 1].forEach(function (j) {
      var n = view[(j + view.length) % view.length];
      if (n && n.type === "photo") { var img = new Image(); img.src = n.src; }
    });
  }
  function openAt(index) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(index);
    document.getElementById("lbClose").focus();
  }
  function close() {
    lb.hidden = true;
    lbStage.innerHTML = "";   // stops any playing video
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.getElementById("lbClose").addEventListener("click", close);
  document.getElementById("lbPrev").addEventListener("click", function () { show(current - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbStage) close(); });

  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "Tab") {
      // keep keyboard focus inside the viewer
      var f = lb.querySelectorAll("button, video[controls]");
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  // Swipe left/right on phones.
  var x0 = null;
  lb.addEventListener("touchstart", function (e) {
    // Don't treat dragging a video's progress bar as a swipe.
    x0 = e.target.tagName === "VIDEO" ? null : e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  setFilter("all", null);
}
