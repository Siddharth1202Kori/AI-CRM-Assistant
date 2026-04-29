import React from 'react';
import InteractionForm from './components/InteractionForm';
import ChatAssistant from './components/ChatAssistant';
import InteractionLog from './components/InteractionLog';
import Toast from './components/Toast';

function App() {
  return (
    <div className="app-container">
      <header className="header">
        <h1>Log HCP Interaction</h1>
        <p className="header-subtitle">AI-powered CRM for Healthcare Professionals</p>
      </header>
      
      <main className="main-grid">
        <div className="left-column">
          <InteractionForm />
          <InteractionLog />
        </div>
        
        <div className="right-column">
          <ChatAssistant />
        </div>
      </main>
      
      <Toast />
    </div>
  );
}

export default App;
