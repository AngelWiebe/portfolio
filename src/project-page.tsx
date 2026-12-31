import { createRoot } from "react-dom/client";
import Header from "./components/Header";
import "./App.scss";
import "./i18n";

const header = document.getElementById("project-header");
if (header) {
  createRoot(header).render(<Header projectSlug={header.dataset.projectSlug} />);
}
