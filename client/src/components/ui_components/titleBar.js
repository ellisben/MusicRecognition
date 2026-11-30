import "./titleBar.css";

export function initTitleBar({ title }) {
  const titleDiv = document.createElement("div");
  titleDiv.id = "title-div";

  const h1 = document.createElement("h1");
  h1.textContent = title;

  titleDiv.appendChild(h1);

  return titleDiv;
}