const people = {
  graylee: {
    branch: "Kelly line · documented in oral history",
    name: "Graylee Kelly",
    meta: "Farmer · Klondike Road near Lithonia, Georgia",
    story: "Ella remembered her father as a farmer who raised ten children with Ari Dini Abbott Kelly. During the Depression he arranged credit for school tuition and helped Ella secure the loan that made summer college possible.",
    status: "Sourced · 3 archive chapters"
  },
  ari: {
    branch: "Abbott / Kelly line · documented in oral history",
    name: "Ari Dini Abbott Kelly",
    meta: "Mother of ten · died at age 52",
    story: "Ella called her mother an angel. During the Depression, Ari’s collard patch fed neighbors who had little or nothing. Near the end of her life, she asked Ella and Theron to come home and see the three youngest children through school.",
    status: "Sourced · oral history"
  },
  ella: {
    branch: "Kelly → Owen · primary narrator",
    name: "Ella Kelly Owen",
    meta: "December 7, 1914 – September 25, 2006",
    story: "Teacher, mother, special-education advocate, church builder, and the first great narrator of this archive. Her recorded account spans rural childhood, the Depression, wartime, family sacrifice, education, and faith in action.",
    status: "Primary source · recorded testimony"
  },
  theron: {
    branch: "Owen line · documented in oral history",
    name: "Theron Owen",
    meta: "Married Ella on December 18, 1937",
    story: "Theron and Ella reconnected in Decatur in 1936. Ella said marrying him was the best decision she ever made: he supported her education, helped raise their children, and immediately agreed to return home to care for her younger siblings.",
    status: "Sourced · oral history"
  },
  mickey: {
    branch: "Owen line · living details limited",
    name: "Mickey Owen",
    meta: "Born 1942",
    story: "Ella and Theron’s first child was born during World War II. Ella proudly recalled that he became national salesman of the year for MASS in 2002.",
    status: "Sourced · oral history"
  },
  "martha-marie": {
    branch: "Owen → Nix · joining generation",
    name: "Martha Marie Owen Nix",
    meta: "Born 1945 · married Fred Nix Sr.",
    story: "The second of Ella and Theron’s three children, Martha Marie forms the documented bridge between the Owen and Nix family names. Ella described her as ‘one of a kind’ and deeply devoted to family.",
    status: "Sourced · family memorial archive"
  },
  martha: {
    branch: "Owen / McKoy line · living details limited",
    name: "Martha Owen McKoy",
    meta: "Born 1948",
    story: "Ella and Theron’s youngest child married Rev. Bill McKoy and worked for many years with the Decatur–Oxford district of the Methodist Church.",
    status: "Sourced · oral history"
  },
  "fred-sr": {
    branch: "Nix line · research threshold",
    name: "Fred Nix Sr.",
    meta: "Married Martha Marie Owen",
    story: "The public memorial identifies Fred Nix Sr. as Martha Marie Owen’s husband. This is the current documentary threshold for the Nix branch; earlier generations should be added only after family-held names and records anchor the search.",
    status: "Open research · identity anchor needed"
  },
  steward: {
    branch: "Nix line · present-day steward",
    name: "Fred Nix Jr.",
    meta: "Creator of the Ella Owen memorial archive",
    story: "Fred preserved Ella’s oral history as a browsable memorial with transcript, chapters, people, places, and historical context. For privacy, no further living-person details are included here.",
    status: "Public authorship · private genealogy omitted"
  }
};

const places = {
  lithonia: ["Lithonia, Georgia", "Klondike Road, the Kelly farm, schools, church, and the Yellow Brick House."],
  conyers: ["Conyers, Georgia", "Ella and Theron married in a pastoral room before a Christmas tree on December 18, 1937."],
  milledgeville: ["Milledgeville, Georgia", "Ella attended summer sessions at Georgia State College for Women while teaching during the school year."],
  montgomery: ["Montgomery, Alabama", "Four years and three months during and after the war—work, the births of children, and lifelong friendship."],
  atlanta: ["Atlanta, Georgia", "Georgia State, where Ella completed her degree in 1960 and recalled being 46 years old."]
};

const confidenceLabels = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
  conflict: "Date conflict"
};

function confidenceTag(level, note = "") {
  const tag = document.createElement("span");
  tag.className = `confidence-tag confidence-${level}`;
  tag.textContent = confidenceLabels[level] || "Confidence not rated";
  if (note) tag.title = note;
  tag.setAttribute("aria-label", note ? `${tag.textContent}: ${note}` : tag.textContent);
  return tag;
}

document.querySelectorAll("[data-confidence]").forEach(item => {
  item.appendChild(confidenceTag(item.dataset.confidence, item.dataset.confidenceNote));
});

const personDialog = document.querySelector("#person-dialog");
document.querySelectorAll(".person").forEach(button => {
  button.addEventListener("click", () => {
    const person = people[button.dataset.person];
    const dialogConfidence = document.querySelector("#dialog-confidence");
    document.querySelector("#dialog-branch").textContent = person.branch;
    document.querySelector("#dialog-name").textContent = person.name;
    document.querySelector("#dialog-meta").textContent = person.meta;
    document.querySelector("#dialog-story").textContent = person.story;
    document.querySelector("#dialog-status").textContent = person.status;
    dialogConfidence.className = `confidence-tag confidence-${button.dataset.confidence}`;
    dialogConfidence.textContent = confidenceLabels[button.dataset.confidence];
    dialogConfidence.title = button.dataset.confidenceNote || "";
    personDialog.showModal();
  });
});

document.querySelectorAll("dialog .dialog-close").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
}));

document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".person").forEach(person => {
    person.classList.toggle("filtered", button.dataset.branch !== "all" && !person.classList.contains(button.dataset.branch));
  });
}));

document.querySelectorAll(".time-filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".time-filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".timeline-item").forEach(item => {
    item.classList.toggle("hidden", button.dataset.category !== "all" && !item.dataset.category.includes(button.dataset.category));
  });
}));

document.querySelectorAll(".place").forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.place;
  document.querySelectorAll(".place, .map-point").forEach(el => el.classList.toggle("active", el.dataset.place === key));
  const caption = document.querySelector("#map-caption");
  caption.innerHTML = `<b>${places[key][0]}</b><span>${places[key][1]}</span>`;
  caption.appendChild(confidenceTag(button.dataset.confidence, button.dataset.confidenceNote));
}));

document.querySelector("#open-research").addEventListener("click", () => document.querySelector("#research-dialog").showModal());
document.querySelectorAll(".research-open-button").forEach(button => button.addEventListener("click", () => document.querySelector("#research-dialog").showModal()));

const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector("#site-nav");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
}

setMenu(false);
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  setMenu(!open);
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  setMenu(false);
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) setMenu(false);
});

document.querySelector("#year").textContent = new Date().getFullYear();
