const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// In-memory database
let complaints = [];

// Mock AI Classification Logic
const classifyIssue = (description) => {
  const text = description.toLowerCase();
  if (text.includes('garbage') || text.includes('trash') || text.includes('waste')) {
    return { type: 'garbage', department: 'Municipal Corporation' };
  }
  if (text.includes('pothole') || text.includes('road') || text.includes('crack')) {
    return { type: 'pothole', department: 'Public Works Dept (PWD)' };
  }
  if (text.includes('water') || text.includes('leak') || text.includes('pipe')) {
    return { type: 'water_leak', department: 'Water Department' };
  }
  return { type: 'general', department: 'General Administration' };
};

// POST /api/complaints - Submit a new complaint
app.post('/api/complaints', upload.single('image'), (req, res) => {
  const { description, latitude, longitude } = req.body;
  
  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }

  const classification = classifyIssue(description);
  const complaintId = `CL-${Date.now()}`;

  const newComplaint = {
    id: complaintId,
    description,
    image_url: req.file ? `/uploads/${req.file.filename}` : null,
    latitude: latitude || null,
    longitude: longitude || null,
    type: classification.type,
    department: classification.department,
    status: 'submitted',
    created_at: new Date().toISOString(),
  };

  complaints.push(newComplaint);

  res.status(201).json(newComplaint);
});

// GET /api/complaints/:id - Track a complaint
app.get('/api/complaints/:id', (req, res) => {
  const complaint = complaints.find(c => c.id === req.params.id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  res.json(complaint);
});

// PATCH /api/complaints/:id - Update status (Admin mock)
app.patch('/api/complaints/:id', (req, res) => {
  const { status } = req.body;
  const complaint = complaints.find(c => c.id === req.params.id);
  
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const validStatuses = ['submitted', 'in_progress', 'resolved', 'closed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  complaint.status = status;
  res.json({ message: 'Status updated', complaint });
});

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
