import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';
import { loginAndGetToken } from './loginAndGetToken.js';

const ROOMS_TO_CREATE = Number(__ENV.ROOMS_TO_CREATE || 49);
const TABLES_PER_ROOM = 4;

export const options = {
    vus: 1,
    iterations: ROOMS_TO_CREATE,
};

export function setup() {
    return { token: loginAndGetToken() };
}

function buildRoomBody(roomNumber) {
    const tables = [];

    for (let i = 0; i < TABLES_PER_ROOM; i++) {
        tables.push({
            tableType: 'SMALL_TABLE',
            horizontalPosition: i,
            verticalPosition: 0,
        });
    }

    return {
        name: 'Seed Room ' + roomNumber,
        height: 10,
        width: 10,
        tables: tables,
    };
}

function roomWasCreated(response) {
    return response.status === 201;
}

export default function (data) {
    const roomNumber = __ITER + 1;

    const params = {
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + data.token,
        },
        tags: { name: 'seed-room' },
    };

    const body = JSON.stringify(buildRoomBody(roomNumber));
    const response = http.post(BASE_URL + '/rooms', body, params);

    check(response, { 'room created (201)': roomWasCreated });
}