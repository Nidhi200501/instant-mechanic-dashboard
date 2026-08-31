import { Router } from 'express';
import { toggleLiveSimulation, getSimulationStatus } from '../services/simulator.service';

const router = Router();

// GET /api/simulator/status
router.get('/status', (req, res) => {
  res.json({
    success: true,
    isRunning: getSimulationStatus()
  });
});

// POST /api/simulator/toggle
router.post('/toggle', (req, res) => {
  const isRunning = toggleLiveSimulation();
  res.json({
    success: true,
    message: isRunning ? 'Live simulator started' : 'Live simulator stopped',
    isRunning
  });
});

export default router;
