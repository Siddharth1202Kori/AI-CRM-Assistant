import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateFormField, submitInteractionForm, resetForm } from '../features/crmSlice';
import { Search, Mic, Smile, Meh, Frown, Save, RotateCcw, Edit3 } from 'lucide-react';

const InteractionForm = () => {
  const dispatch = useDispatch();
  const form = useSelector((state) => state.crm.interactionForm);
  const saveStatus = useSelector((state) => state.crm.saveStatus);
  const isEditing = form.id != null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updateFormField({ field: name, value }));
  };

  const handleSave = () => {
    dispatch(submitInteractionForm(form));
  };

  const handleReset = () => {
    dispatch(resetForm());
  };

  return (
    <div className="card">
      <h2 className="card-title">
        {isEditing ? (
          <>
            <Edit3 size={20} color="var(--primary)" />
            Editing Interaction #{form.id}
          </>
        ) : (
          'Interaction Details'
        )}
      </h2>
      
      {isEditing && (
        <div className="edit-banner">
          You are editing an existing interaction. Changes will update the record in the database.
        </div>
      )}
      
      <div className="form-grid">
        <div className="form-group">
          <label>HCP Name</label>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              name="hcp_name" 
              placeholder="Search or select HCP..." 
              value={form.hcp_name}
              onChange={handleChange}
            />
            <Search size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div className="form-group">
          <label>HCP Specialty</label>
          <input 
            type="text" 
            name="hcp_specialty" 
            placeholder="e.g. Cardiologist" 
            value={form.hcp_specialty}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Interaction Type</label>
          <select name="interaction_type" value={form.interaction_type} onChange={handleChange}>
            <option value="Meeting">Meeting</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
          </select>
        </div>

        <div className="form-group">
          <label>Date</label>
          <input 
            type="date" 
            name="date" 
            value={form.date}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Time</label>
          <input 
            type="time" 
            name="time" 
            value={form.time}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>Attendees</label>
          <input 
            type="text" 
            name="attendees" 
            placeholder="Enter names or search..." 
            value={form.attendees}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>Topics Discussed</label>
          <div style={{ position: 'relative' }}>
            <textarea 
              name="topics" 
              placeholder="Enter key discussion points..." 
              value={form.topics}
              onChange={handleChange}
            />
            <Mic size={18} style={{ position: 'absolute', right: '12px', bottom: '12px', color: 'var(--text-muted)', cursor: 'pointer' }} />
          </div>
        </div>

        <div className="form-group full-width">
          <label>Materials Provided</label>
          <input 
            type="text" 
            name="materials_provided" 
            placeholder="Brochures, samples, or documents shared..." 
            value={form.materials_provided}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>Observed/Inferred HCP Sentiment</label>
          <div className="radio-group">
            <label className="radio-label">
              <input type="radio" name="sentiment" value="Positive" checked={form.sentiment === 'Positive'} onChange={handleChange} />
              <Smile size={18} color="#4ade80" /> Positive
            </label>
            <label className="radio-label">
              <input type="radio" name="sentiment" value="Neutral" checked={form.sentiment === 'Neutral'} onChange={handleChange} />
              <Meh size={18} color="#fbbf24" /> Neutral
            </label>
            <label className="radio-label">
              <input type="radio" name="sentiment" value="Negative" checked={form.sentiment === 'Negative'} onChange={handleChange} />
              <Frown size={18} color="#f87171" /> Negative
            </label>
          </div>
        </div>

        <div className="form-group full-width">
          <label>Outcomes</label>
          <textarea 
            name="outcomes" 
            placeholder="Key outcomes or agreements..." 
            value={form.outcomes}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>Follow-up Questions</label>
          <textarea 
            name="follow_up_questions" 
            placeholder="Specific questions asked by the HCP..." 
            value={form.follow_up_questions}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>Follow-up Actions (Tasks)</label>
          <textarea 
            name="follow_up_actions" 
            placeholder="Enter next steps or scheduled tasks..." 
            value={form.follow_up_actions}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width form-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleSave}
            disabled={!form.hcp_name || saveStatus === 'loading'}
          >
            <Save size={16} />
            {saveStatus === 'loading' ? 'Saving...' : isEditing ? 'Update Interaction' : 'Save Interaction'}
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            {isEditing ? 'Cancel Edit' : 'Reset'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InteractionForm;
