// ---------- scroll reveal ----------
// Gate the hidden-by-default state behind a class added only once this
// script has actually run, so a slow/blocked/erroring load never leaves
// content invisible.
document.documentElement.classList.add("js-ready");

const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// ---------- command palette ----------
const cmdk = document.getElementById("cmdk");
const cmdkInput = document.getElementById("cmdkInput");
const cmdkList = document.getElementById("cmdkList");

const commands = [
  { name: "download", hint: "download", action: () => scrollToId("download") },
  { name: "features", hint: "features", action: () => scrollToId("features") },
  { name: "local-first", hint: "local-first", action: () => scrollToId("local-first") },
  { name: "dumps", hint: "dumps", action: () => scrollToId("dumps") },
  { name: "top", hint: "home", action: () => scrollToId("top") },
];

let activeIndex = 0;

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  closeCmdk();
}

function renderList(filter = "") {
  const q = filter.trim().toLowerCase();
  const filtered = commands.filter((c) => c.name.includes(q));
  cmdkList.innerHTML = "";
  filtered.forEach((c, i) => {
    const row = document.createElement("div");
    row.className = "cmdk__item" + (i === activeIndex ? " is-active" : "");
    row.innerHTML = `<span>${c.name}</span><small>${c.hint}</small>`;
    row.addEventListener("mouseenter", () => {
      activeIndex = i;
      renderList(cmdkInput.value);
    });
    row.addEventListener("click", () => c.action());
    cmdkList.appendChild(row);
  });
  return filtered;
}

function openCmdk() {
  cmdk.hidden = false;
  activeIndex = 0;
  cmdkInput.value = "";
  renderList();
  requestAnimationFrame(() => cmdkInput.focus());
  document.body.style.overflow = "hidden";
}

function closeCmdk() {
  cmdk.hidden = true;
  document.body.style.overflow = "";
}

document.getElementById("openCmdk").addEventListener("click", openCmdk);
document.getElementById("openCmdkFooter").addEventListener("click", openCmdk);
cmdk.querySelectorAll("[data-cmdk-close]").forEach((el) => el.addEventListener("click", closeCmdk));

cmdkInput.addEventListener("input", () => {
  activeIndex = 0;
  renderList(cmdkInput.value);
});

cmdkInput.addEventListener("keydown", (e) => {
  const filtered = renderList(cmdkInput.value);
  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = Math.min(activeIndex + 1, filtered.length - 1);
    renderList(cmdkInput.value);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = Math.max(activeIndex - 1, 0);
    renderList(cmdkInput.value);
  } else if (e.key === "Enter") {
    if (filtered[activeIndex]) filtered[activeIndex].action();
  } else if (e.key === "Escape") {
    closeCmdk();
  }
});

document.addEventListener("keydown", (e) => {
  const isMod = e.metaKey || e.ctrlKey;

  if (isMod && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdk.hidden ? openCmdk() : closeCmdk();
  } else if (e.key === "Escape" && !cmdk.hidden) {
    closeCmdk();
  }
});
