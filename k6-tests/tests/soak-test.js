import { sleep } from 'k6';
import { loginAndGetToken, requestRooms } from '../setup';

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '30s', target: 10 },
    { duration: '30s', target: 20 },
    { duration: '30s', target: 40 },
    { duration: '30s', target: 80 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    'http_req_failed{name:rooms}': ['rate>=0'],
    'http_req_duration{name:rooms}': ['max>=0'],
  },
};

export function setup() {
  return { token: loginAndGetToken() };
}

export default function (data) {
  requestRooms(data.token);
  sleep(0.5);
}