const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// Store notifications in memory
let notifications = [];
let divergences = [];

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Webhook endpoint for harmonic patterns
app.post('/webhook/harmonic', (req, res) => {
  const notification = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    timeframe: req.body.timeframe || 'N/A',
    asset: req.body.asset || 'N/A',
    pattern: req.body.pattern || 'N/A',
    price: req.body.price || 'N/A',
    direction: req.body.direction || 'N/A',
    status: req.body.status || 'N/A'
  };

  notifications.unshift(notification);
  
  // Keep only last 100 notifications
  if (notifications.length > 100) {
    notifications = notifications.slice(0, 100);
  }

  console.log('Received harmonic:', notification);
  res.json({ success: true, message: 'Notification received' });
});

// Webhook endpoint for divergences
app.post('/webhook/divergence', (req, res) => {
  const divergence = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    timeframe: req.body.timeframe || 'N/A',
    asset: req.body.asset || 'N/A',
    divergence: req.body.divergence || 'N/A'
  };

  divergences.unshift(divergence);
  
  // Keep only last 100 divergences
  if (divergences.length > 100) {
    divergences = divergences.slice(0, 100);
  }

  console.log('Received divergence:', divergence);
  res.json({ success: true, message: 'Divergence received' });
});

// API endpoints to get data
app.get('/api/notifications', (req, res) => {
  res.json(notifications);
});

app.get('/api/divergences', (req, res) => {
  res.json(divergences);
});

// Clear endpoints
app.post('/api/clear-notifications', (req, res) => {
  notifications = [];
  res.json({ success: true });
});

app.post('/api/clear-divergences', (req, res) => {
  divergences = [];
  res.json({ success: true });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    notificationCount: notifications.length,
    divergenceCount: divergences.length 
  });
});

const PORT = process.env.PORT || 3456;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Harmonic Pattern Tracker running on port ${PORT}`);
  console.log(`Access at: http://YOUR_VPS_IP:${PORT}`);
  console.log(`Webhook URLs:`);
  console.log(`  Harmonics: http://YOUR_VPS_IP:${PORT}/webhook/harmonic`);
  console.log(`  Divergences: http://YOUR_VPS_IP:${PORT}/webhook/divergence`);
});
