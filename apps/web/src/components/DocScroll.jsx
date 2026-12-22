import { useLayoutEffect } from "react";

/** Trang cuộn bằng cửa sổ thay vì #root (html.doc-scroll ở index.css). Đặt làm con đầu tiên của trang. */
export default function DocScroll() {
  useLayoutEffect(() => {
    const html = document.documentElement, root = document.getElementById("root"), y = root?.scrollTop || 0;
    html.classList.add("doc-scroll");
    window.scrollTo(0, y);
    return () => {
      const back = window.scrollY;
      html.classList.remove("doc-scroll");
      if (root) root.scrollTop = back;
    };
  }, []);
  return null;
}
