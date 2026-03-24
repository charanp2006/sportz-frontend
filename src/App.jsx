import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { WSProvider } from './context/WSContext.jsx';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';

export default function App() {
  return (
    <WSProvider>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-[1400px] mx-auto px-5 py-5 flex flex-col" style={{ height: '100vh' }}>
          <Header />
          <main className="flex-1 min-h-0">
            <Routes>
              <Route path="/" element={<Home />} />
            </Routes>
          </main>
        </div>
      </div>
    </WSProvider>
  );
}
