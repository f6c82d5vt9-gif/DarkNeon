// Inter, Raleway를 따로 불러옴. 실패해도 페이지는 기본 글꼴로 그대로 동작
export function loadFonts() {
  if (document.getElementById("c-fonts")) return
  const link = document.createElement("link")
  link.id = "c-fonts"
  link.rel = "stylesheet"
  link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Raleway:wght@600&display=swap"
  document.head.appendChild(link)
}
