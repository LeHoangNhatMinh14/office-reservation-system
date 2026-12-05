import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';

const ROOMS_URL = BASE_URL + '/rooms';

function getRooms(response) {
  if (response.status !== 200) {
    return null;
  }

  const body = response.json();
  if (!Array.isArray(body)) {
    return null;
  }

  return body;
}

function statusIs200(response) {
  return response.status === 200;
}

function bodyIsAList(response) {
  return getRooms(response) !== null;
}

function listHasAtLeastOneRoom(response) {
  const rooms = getRooms(response);
  if (rooms === null) {
    return false;
  }
  return rooms.length > 0;
}

function everyRoomHasField(response, fieldName, expectedType) {
  const rooms = getRooms(response);
  if (rooms === null) {
    return false;
  }

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    if (typeof room[fieldName] !== expectedType) {
      return false;
    }
  }

  return true;
}

function everyRoomHasNumberId(response) {
  return everyRoomHasField(response, 'id', 'number');
}

function everyRoomHasStringName(response) {
  return everyRoomHasField(response, 'name', 'string');
}

function everyRoomHasNumberCapacity(response) {
  return everyRoomHasField(response, 'capacity', 'number');
}

function everyRoomHasTablesList(response) {
  const rooms = getRooms(response);
  if (rooms === null) {
    return false;
  }

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    if (!Array.isArray(room.tables)) {
      return false;
    }
  }

  return true;
}


export function requestRooms(token) {
  const params = {
    headers: { Authorization: 'Bearer ' + token },
    tags: { name: 'rooms' },
  };

  const response = http.get(ROOMS_URL, params);

  check(response, {
    'status is 200': statusIs200,
    'body is a list': bodyIsAList,
    'list has at least one room': listHasAtLeastOneRoom,
    'every room has id (number)': everyRoomHasNumberId,
    'every room has name (string)': everyRoomHasStringName,
    'every room has capacity (number)': everyRoomHasNumberCapacity,
    'every room has tables (list)': everyRoomHasTablesList,
  });
}