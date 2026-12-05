import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'tinybase/ui-react'
import App from './App'
import { AccountProvider } from './lib/account'
import './index.css'
import { isDevSite } from './lib/env'
import { routeNation } from './lib/nation'
import { defaultNation } from './lib/progress'
import { startPersistence, store } from './store/store'
import { DevRibbon } from './ui/DevRibbon'

// Make the dev deployment obvious in the browser tab, not just on the page.
if (isDevSite()) document.title = `DEV · ${document.title}`

const theme = createTheme({
  primaryColor: 'green',
  defaultRadius: 'md',
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
})

async function boot(): Promise<void> {
  // Load the saved game and settings before the first render, so the game
  // controller starts from them rather than dealing a fresh hand first.
  await startPersistence()
  routeNation(defaultNation())
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Provider store={store}>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          <DevRibbon />
          <AccountProvider>
            <App />
          </AccountProvider>
        </MantineProvider>
      </Provider>
    </StrictMode>,
  )
}

void boot()
