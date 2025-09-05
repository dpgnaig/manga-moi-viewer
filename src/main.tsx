import { createRoot } from 'react-dom/client'
import './index.css'
import 'antd/dist/reset.css'
import App from './App.tsx'
import { SpinningProvider } from './hooks/SpinningContext.tsx'

createRoot(document.getElementById('root')!).render(
  <SpinningProvider>
    <App />
  </SpinningProvider>

)
