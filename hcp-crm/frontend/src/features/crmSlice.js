import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = 'http://localhost:8000';

// ─── Async Thunks ────────────────────────────────────────────────────────────

export const submitChatInteraction = createAsyncThunk(
  'crm/submitChatInteraction',
  async (message) => {
    const response = await axios.post(`${API}/api/chat`, { message });
    return response.data;
  }
);

export const submitInteractionForm = createAsyncThunk(
  'crm/submitInteractionForm',
  async (formData) => {
    const response = await axios.post(`${API}/api/interactions`, formData);
    return response.data;
  }
);

export const fetchInteractions = createAsyncThunk(
  'crm/fetchInteractions',
  async () => {
    const response = await axios.get(`${API}/api/interactions`);
    return response.data;
  }
);

export const fetchInteractionById = createAsyncThunk(
  'crm/fetchInteractionById',
  async (id) => {
    const response = await axios.get(`${API}/api/interactions/${id}`);
    return response.data;
  }
);

// ─── Initial State ───────────────────────────────────────────────────────────

const emptyForm = {
  id: null,
  hcp_name: '',
  hcp_specialty: '',
  interaction_type: 'Meeting',
  date: '',
  time: '',
  attendees: '',
  topics: '',
  materials_provided: '',
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_questions: '',
  follow_up_actions: '',
};

const initialState = {
  interactionForm: { ...emptyForm },
  interactions: [],           // list of past interactions
  chatStatus: 'idle',         // 'idle' | 'loading' | 'succeeded' | 'failed'
  chatError: null,
  saveStatus: 'idle',
  saveError: null,
  listStatus: 'idle',
  toolCalls: [],              // tool calls from the last chat response
  toast: null,                // { type: 'success'|'error', message: string }
};

// ─── Slice ───────────────────────────────────────────────────────────────────

export const crmSlice = createSlice({
  name: 'crm',
  initialState,
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state.interactionForm[field] = value;
    },
    resetForm: (state) => {
      state.interactionForm = { ...emptyForm };
      state.saveStatus = 'idle';
    },
    loadInteractionIntoForm: (state, action) => {
      const d = action.payload;
      state.interactionForm = {
        id: d.id || null,
        hcp_name: d.hcp_name || '',
        hcp_specialty: d.hcp_specialty || '',
        interaction_type: d.type || d.interaction_type || 'Meeting',
        date: d.date || '',
        time: d.time || '',
        attendees: d.attendees || '',
        topics: d.topics || '',
        materials_provided: d.materials_provided || '',
        sentiment: d.sentiment || 'Neutral',
        outcomes: d.outcomes || '',
        follow_up_questions: d.follow_up_questions || '',
        follow_up_actions: d.follow_up_actions || '',
      };
    },
    clearToast: (state) => {
      state.toast = null;
    },
    populateFormFromChat: (state, action) => {
      const data = action.payload;
      if (data.hcp_name) state.interactionForm.hcp_name = data.hcp_name;
      if (data.hcp_specialty) state.interactionForm.hcp_specialty = data.hcp_specialty;
      if (data.interaction_type) state.interactionForm.interaction_type = data.interaction_type;
      if (data.date && data.date !== 'today') state.interactionForm.date = data.date;
      if (data.time) state.interactionForm.time = data.time;
      if (data.topics) state.interactionForm.topics = data.topics;
      if (data.sentiment) state.interactionForm.sentiment = data.sentiment;
      if (data.outcomes) state.interactionForm.outcomes = data.outcomes;
      if (data.attendees) state.interactionForm.attendees = data.attendees;
      if (data.materials_provided) state.interactionForm.materials_provided = data.materials_provided;
      if (data.follow_up_questions) state.interactionForm.follow_up_questions = data.follow_up_questions;
      if (data.follow_up_actions) state.interactionForm.follow_up_actions = data.follow_up_actions;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Chat ──
      .addCase(submitChatInteraction.pending, (state) => {
        state.chatStatus = 'loading';
      })
      .addCase(submitChatInteraction.fulfilled, (state, action) => {
        state.chatStatus = 'succeeded';
        const { data, tool_calls } = action.payload;
        
        // Store tool calls for visibility
        if (tool_calls) state.toolCalls = tool_calls;
        
        // Auto-populate form from agent-extracted data
        if (data) {
          if (data.hcp_name) state.interactionForm.hcp_name = data.hcp_name;
          if (data.hcp_specialty) state.interactionForm.hcp_specialty = data.hcp_specialty;
          if (data.interaction_type) state.interactionForm.interaction_type = data.interaction_type;
          if (data.date && data.date !== 'today') state.interactionForm.date = data.date;
          if (data.time) state.interactionForm.time = data.time;
          if (data.topics) state.interactionForm.topics = data.topics;
          if (data.sentiment) state.interactionForm.sentiment = data.sentiment;
          if (data.outcomes) state.interactionForm.outcomes = data.outcomes;
          if (data.attendees) state.interactionForm.attendees = data.attendees;
          if (data.materials_provided) state.interactionForm.materials_provided = data.materials_provided;
          if (data.follow_up_questions) state.interactionForm.follow_up_questions = data.follow_up_questions;
          if (data.follow_up_actions) state.interactionForm.follow_up_actions = data.follow_up_actions;
        }
      })
      .addCase(submitChatInteraction.rejected, (state, action) => {
        state.chatStatus = 'failed';
        state.chatError = action.error.message;
      })
      
      // ── Save Interaction ──
      .addCase(submitInteractionForm.pending, (state) => {
        state.saveStatus = 'loading';
      })
      .addCase(submitInteractionForm.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        const wasEdit = state.interactionForm.id != null;
        state.interactionForm = { ...emptyForm };
        state.toast = { 
          type: 'success', 
          message: wasEdit 
            ? `Interaction #${action.payload.interaction_id} updated successfully!` 
            : `Interaction #${action.payload.interaction_id} saved successfully!` 
        };
      })
      .addCase(submitInteractionForm.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.error.message;
        state.toast = { type: 'error', message: `Save failed: ${action.error.message}` };
      })
      
      // ── Fetch Interaction List ──
      .addCase(fetchInteractions.pending, (state) => {
        state.listStatus = 'loading';
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.interactions = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state) => {
        state.listStatus = 'failed';
      })
      
      // ── Fetch Single Interaction (for editing) ──
      .addCase(fetchInteractionById.fulfilled, (state, action) => {
        const d = action.payload;
        state.interactionForm = {
          id: d.id,
          hcp_name: d.hcp_name || '',
          hcp_specialty: d.hcp_specialty || '',
          interaction_type: d.interaction_type || 'Meeting',
          date: d.date || '',
          time: d.time || '',
          attendees: d.attendees || '',
          topics: d.topics || '',
          materials_provided: d.materials_provided || '',
          sentiment: d.sentiment || 'Neutral',
          outcomes: d.outcomes || '',
          follow_up_questions: d.follow_up_questions || '',
          follow_up_actions: d.follow_up_actions || '',
        };
        state.toast = { type: 'success', message: `Loaded interaction #${d.id} for editing` };
      });
  },
});

export const { updateFormField, resetForm, loadInteractionIntoForm, clearToast, populateFormFromChat } = crmSlice.actions;

export default crmSlice.reducer;
