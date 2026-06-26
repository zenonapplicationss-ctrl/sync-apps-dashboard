import React from 'react'
import ReactDOM from 'react-dom/client'
import { HeroUIProvider } from "@heroui/react";
import App from './App.jsx'
import './index.css'

// Force dark mode
document.documentElement.classList.add('dark');

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <HeroUIProvider>
            <main className="dark text-foreground bg-background">
                <App />
            </main>
        </HeroUIProvider>
    </React.StrictMode>,
)
