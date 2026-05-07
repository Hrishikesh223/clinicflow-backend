const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// ✅ ENDPOINT 1 — /health
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    project: 'ClinicFlow AI',
    timestamp: new Date().toISOString()
  });
});

// ✅ ENDPOINT 2 — /doctors
app.get('/doctors', async (req, res) => {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('available', true);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ doctors: data });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ClinicFlow backend running on port ${PORT}`);
});