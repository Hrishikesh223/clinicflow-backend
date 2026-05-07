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
// ✅ ENDPOINT 3 — /book
app.post('/book', async (req, res) => {
  const { patient_name, patient_phone, doctor_name, appointment_time } = req.body;

  // Validate required fields
  if (!patient_name || !patient_phone || !doctor_name || !appointment_time) {
    return res.status(400).json({ 
      error: 'Missing required fields: patient_name, patient_phone, doctor_name, appointment_time' 
    });
  }

  // Find doctor
  const { data: doctor, error: doctorError } = await supabase
    .from('doctors')
    .select('*')
    .eq('name', doctor_name)
    .single();

  if (doctorError || !doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  // Save appointment
  const { data, error } = await supabase
    .from('appointments')
    .insert([{
      patient_name,
      patient_phone,
      doctor_name,
      doctor_id: doctor.id,
      appointment_time
    }])
    .select();

  if (error) return res.status(500).json({ error: error.message });

  res.json({ 
    success: true, 
    message: 'Appointment booked successfully',
    appointment: data[0]
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ClinicFlow backend running on port ${PORT}`);
});