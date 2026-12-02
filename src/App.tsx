import { Shell } from './app/Shell'
import { StoreProvider } from './state/store'

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
