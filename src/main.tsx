import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import ControlApp from "./control/ControlApp"
import Intro from "./control/Intro"
import "../styles/globals.css"

function Root() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // 기본 주소 = 조작 앱. 소개 페이지는 #/about (소개 페이지 안의 #concept 같은 이동 링크도 소개 페이지로)
  const isIntro = hash.startsWith("#/about") || /^#[A-Za-z]/.test(hash)
  return isIntro ? <Intro /> : <ControlApp />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
