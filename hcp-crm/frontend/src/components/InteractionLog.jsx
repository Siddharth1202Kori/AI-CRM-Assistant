import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchInteractions, loadInteractionIntoForm } from '../features/crmSlice';
import { ClipboardList, Edit3, Smile, Meh, Frown, RefreshCw } from 'lucide-react';

const sentimentIcon = (s) => {
  if (!s) return <Meh size={14} color="#fbbf24" />;
  const lower = s.toLowerCase();
  if (lower === 'positive') return <Smile size={14} color="#4ade80" />;
  if (lower === 'negative') return <Frown size={14} color="#f87171" />;
  return <Meh size={14} color="#fbbf24" />;
};

const InteractionLog = () => {
  const dispatch = useDispatch();
  const interactions = useSelector((state) => state.crm.interactions);
  const listStatus = useSelector((state) => state.crm.listStatus);

  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  const handleEdit = (interaction) => {
    dispatch(loadInteractionIntoForm(interaction));
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="card interaction-log">
      <h2 className="card-title">
        <ClipboardList size={20} color="var(--primary)" />
        Interaction Log
        <button 
          className="btn-icon" 
          onClick={() => dispatch(fetchInteractions())}
          title="Refresh"
          style={{ marginLeft: 'auto' }}
        >
          <RefreshCw size={16} className={listStatus === 'loading' ? 'spin' : ''} />
        </button>
      </h2>
      
      {listStatus === 'loading' && interactions.length === 0 && (
        <div className="log-empty">Loading interactions...</div>
      )}
      
      {listStatus !== 'loading' && interactions.length === 0 && (
        <div className="log-empty">
          No interactions logged yet. Use the AI Assistant to log your first one!
        </div>
      )}
      
      <div className="log-list">
        {interactions.map((item) => (
          <div key={item.id} className="log-item">
            <div className="log-item-header">
              <span className="log-item-id">#{item.id}</span>
              <span className="log-item-type">{item.type}</span>
              <span className="log-item-date">{item.date}</span>
              {sentimentIcon(item.sentiment)}
              <button 
                className="btn-icon edit-btn" 
                onClick={() => handleEdit(item)}
                title="Load into form for editing"
              >
                <Edit3 size={14} />
              </button>
            </div>
            <div className="log-item-hcp">{item.hcp_name}</div>
            {item.topics && (
              <div className="log-item-topics">{item.topics}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default InteractionLog;
