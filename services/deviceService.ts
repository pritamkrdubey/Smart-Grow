
import { DeviceState } from '../types';

// This service mimics the communication between the Frontend and the IoT Backend/Hardware
// In a real app, this would use fetch() or axios to hit your API endpoints (e.g., POST /api/devices/control)

export const sendDeviceCommand = async (device: DeviceState, action: string, value?: any): Promise<{ success: boolean; message: string }> => {
  return new Promise((resolve) => {
    // 1. Log what is happening "under the hood"
    console.log(`[IoT Protocol] 📡 Sending command to Device ID: ${device.id} (${device.name})`);
    console.log(`[IoT Protocol] 📦 Payload: { "action": "${action}", "value": ${value}, "timestamp": "${new Date().toISOString()}" }`);
    
    // 2. Simulate Network Latency (communication with ESP32/Cloud)
    setTimeout(() => {
      // 3. Simulate a successful response from the hardware
      let message = '';
      if (action === 'TOGGLE') {
        message = `${device.name} turned ${value ? 'ON' : 'OFF'}`;
      } else if (action === 'SET_VALUE') {
        message = `${device.name} set to ${value}${device.unit || ''}`;
      } else if (action === 'SET_MODE') {
        message = `${device.name} switched to ${value.toUpperCase()} mode`;
      }

      console.log(`[IoT Protocol] ✅ Hardware Acknowledged: ${message}`);
      resolve({ success: true, message });
    }, 600); // 600ms simulated delay
  });
};
