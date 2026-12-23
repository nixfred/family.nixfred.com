const confidenceLabels = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
  conflict: "Conflict"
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
  const tag = confidenceTag(item.dataset.confidence, item.dataset.confidenceNote);
  if (item.closest(".record, .chapter")) {
    const details = document.createElement("details");
    details.className = "rating";
    const summary = document.createElement("summary");
    summary.append(tag, " Why?");
    details.append(summary, item.dataset.confidenceNote);
    item.after(details);
  } else {
    item.appendChild(tag);
  }
});
