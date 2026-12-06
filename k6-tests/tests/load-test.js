import { sleep } from 'k6';
import { loginAndGetToken } from '../setup/loginAndGetToken.js';
import { requestRooms } from '../setup/requestRooms.js';

const VUS = Number(__ENV.VUS || 5);
export const options = {
  stages: [
    { duration: '10s', target: VUS },
    { duration: '30s', target: VUS  },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    'http_req_failed{name:rooms}': ['rate==0'],
    'http_req_duration{name:rooms}': ['max>=0'], // never fails, just makes the number show up
  },
};

export function setup() {
  return { token: loginAndGetToken() };
}

export default function (data) {
  requestRooms(data.token);
  sleep(0.5);
}