import { DemoProvider } from './context/DemoContext'
import { SocialApp } from './social/SocialApp'

/** The site is the demo: a fictional social app ("Orbit") with Reality Check integrated. */
export default function App() {
  return (
    <DemoProvider>
      <SocialApp />
    </DemoProvider>
  )
}
