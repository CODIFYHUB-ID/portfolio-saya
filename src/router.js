// Minimal client-side routing for the portfolio (no extra library):
// "/" is the one-page portfolio, "/project/:slug" is a project detail page.
import { useEffect, useState } from "react";

export const slugify = (text = "") =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const projectPath = (project) => `/project/${slugify(project.title)}`;

export function navigate(to) {
  if (to === location.pathname + location.hash) return;
  window.history.pushState(null, "", to);
  window.dispatchEvent(new Event("locationchange"));
}

export function usePath() {
  const [path, setPath] = useState(() => location.pathname);
  useEffect(() => {
    const update = () => setPath(location.pathname);
    window.addEventListener("popstate", update);
    window.addEventListener("locationchange", update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("locationchange", update);
    };
  }, []);
  return path;
}

/** Link that navigates without a page reload (still a real <a href> for new tabs and SEO). */
export function linkProps(to, onClick) {
  return {
    href: to,
    onClick: (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onClick?.(e);
      navigate(to);
    },
  };
}
