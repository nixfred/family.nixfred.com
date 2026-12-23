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
    name: "Ella Vasti Owen",
    meta: "December 7, 1914 – September 25, 2006",
    story: "Her daughter Marie wrote Ella Vasti Kelley. The memorial spells her maiden name Kelly. In her recording Ella tells the story of teaching, raising three children, caring for her siblings and helping to build a church.",
    status: "Family testimony · Kelly / Kelley"
  },
  theron: {
    branch: "Owen line · documented in oral history",
    name: "Theron Floyd Owen",
    meta: "Married Ella on December 18, 1937",
    story: "Marie remembered his middle name, Floyd. Ella recalled a chance meeting on election night in Decatur, a second date at church and a marriage in which, as she put it, “he let me be me.”",
    status: "Sourced · oral history"
  },
  mickey: {
    branch: "Owen line · Ella’s children",
    name: "Mickey Owen",
    meta: "Born June 1942",
    story: "Ella and Theron’s first child was born during World War II. Ella proudly recalled that he became national salesman of the year for MASS in 2002.",
    status: "Sourced · oral history"
  },
  "martha-marie": {
    branch: "Owen → Nix · joining generation",
    name: "Marie Owen Nix",
    meta: "Born October 6, 1945 · married Freddie Wright Nix Sr.",
    story: "Ella calls her second child ‘one of a kind.’ The transcript reads Martha Marie, while the census says Anne Marie. Her sons include Thomas Oliver Nix and Freddie Wright Nix Jr.",
    status: "Name unresolved · see line 15"
  },
  martha: {
    branch: "Owen / McKoy line · Ella’s children",
    name: "Martha Owen McKoy",
    meta: "Born July 13, 1948",
    story: "Ella and Theron’s youngest child married Rev. Bill McKoy and worked for many years with the Decatur–Oxford district of the Methodist Church.",
    status: "Sourced · oral history"
  },
  james: {
    branch: "Nix · Lithonia",
    name: "Lt. James Charles Nix",
    meta: "Father of Freddie Sr. · DeKalb County Police",
    story: "The 1950 census lists James, his wife Olive and their two sons. James and Officer Wilford Eugene Johnson were killed in the line of duty on Redan Road on September 7, 1952.",
    status: "Family, census and officer memorial"
  },
  olive: {
    branch: "Nix · Lithonia",
    name: "Olive Blanche Wright",
    meta: "Age 32 in 1950 · Georgia",
    story: "Listed as Olive Nix in the census, she was “Miss Olive” to her daughter-in-law Marie. Marie explained that her son Freddie Jr.’s middle name comes from Olive’s maiden name, Wright.",
    status: "Marie’s note and 1950 census"
  },
  "papa-red": {
    branch: "Nix family · Corley",
    name: "Marion Corley",
    meta: "Papa Red · Stepfather of Freddie Wright Nix Sr.",
    story: "Freddie Jr. remembers a kind, gentle postman beloved by the town. Papa Red loved his work and kept so many papers in the house that his grandson still remembers the fire hazard.",
    status: "Memories of Freddie Jr. and Marie"
  },
  "james-jr": {
    branch: "Nix · Lithonia",
    name: "James C. Nix Jr.",
    meta: "Older son of James C. Nix",
    story: "The enumerator gave both father and son the same initials. The younger James appears directly above Freddy, with both boys recorded as sons.",
    status: "1950 census · line 16"
  },
  "fred-sr": {
    branch: "Nix · Lithonia",
    name: "Freddie Wright Nix Sr.",
    meta: "Son of James and Olive",
    story: "Recorded as Freddy in 1950, he was the son of James Nix and Olive Blanche Wright. Marion Corley, known as Papa Red, was his stepfather. He and Marie Owen Nix are the parents of Thomas Oliver Nix and Freddie Wright Nix Jr.",
    status: "1950 census · line 17 and family account"
  },
  thomas: {
    branch: "Nix and Owen · Family testimony",
    name: "Thomas Oliver Nix",
    meta: "Son of Marie Owen Nix and Freddie Wright Nix Sr.",
    story: "His brother, Freddie Wright Nix Jr., confirmed their shared parents. Through Marie, the brothers are grandsons of Ella and Theron Owen. Through Freddie Sr., they are grandsons of James and Olive Nix.",
    status: "Family account · December 2026"
  },
  steward: {
    branch: "Nix and Owen · Family testimony",
    name: "Freddie Wright Nix Jr.",
    meta: "Son of Marie Owen Nix and Freddie Wright Nix Sr.",
    story: "Freddie is Thomas Oliver Nix’s brother. Credited as Fred Nix in the memorial to their grandmother Ella, he preserved her recorded memories for the family.",
    status: "Family account · December 2026"
  }
};

const places = {
  lithonia: ["Lithonia, Georgia", "Klondike Road, the Kelly farm, schools, church, and the Yellow Brick House."],
  conyers: ["Conyers, Georgia", "Ella and Theron married in a pastoral room before a Christmas tree on December 18, 1937."],
  milledgeville: ["Milledgeville, Georgia", "Ella attended summer sessions at Georgia State College for Women while teaching during the school year."],
  montgomery: ["Montgomery, Alabama", "Four years and three months during and after the war—work, the births of children, and lifelong friendship."],
  atlanta: ["Atlanta, Georgia", "Georgia State, where Ella completed her degree in 1960 and recalled being 46 years old."]
};

const sourceByPerson = {
  graylee: "#kelly-record", ari: "#homecoming", ella: "#owen-names",
  theron: "#courtship", mickey: "#owen-children", "martha-marie": "#owen-record",
  martha: "#owen-children", james: "#james-nix", olive: "#wright", "papa-red": "#papa-red",
  "james-jr": "#nix-record", "fred-sr": "#nix-record",
  thomas: "#brothers-account", steward: "#brothers-account"
};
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
    document.querySelector("#dialog-source").href = sourceByPerson[button.dataset.person] || "#sources";
    const share = document.querySelector("#share-person");
    share.dataset.share = "person-" + button.dataset.person;
    share.dataset.title = person.name;
    personDialog.showModal();
  });
});

// Profile links open the same dialog a visitor would reach through the family tree.
function openSharedProfile() {
  const card = Array.from(document.querySelectorAll(".person")).find(
    button => location.hash === "#person-" + button.dataset.person
  );
  if (!card) return;
  if (card.hidden) document.querySelector('.filter[data-branch="all"]').click();
  card.focus({ preventScroll: true });
  card.scrollIntoView({ block: "center", behavior: "instant" });
  card.click();
}
window.addEventListener("hashchange", openSharedProfile);
openSharedProfile();
personDialog.addEventListener("close", () => {
  if (location.hash.startsWith("#person-")) history.replaceState(null, "", "#tree");
});

document.querySelector("#dialog-source").addEventListener("click", () => personDialog.close());
document.querySelectorAll("dialog .dialog-close").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
}));

document.querySelectorAll(".filter, .time-filter").forEach(filter => {
  filter.setAttribute("aria-pressed", String(filter.classList.contains("active")));
  filter.addEventListener("click", () => {
    filter.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === filter)));
  });
});
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".person").forEach(person => {
    person.hidden = button.dataset.branch !== "all" && !person.classList.contains(button.dataset.branch);
  });
  document.querySelectorAll(".generation-label").forEach(label => {
    let card = label.nextElementSibling;
    while (card?.matches(".person[hidden]")) card = card.nextElementSibling;
    label.hidden = !card?.matches(".person");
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
