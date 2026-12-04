import { check } from 'k6';

export function loginAndGetToken() {
  const loginBody = JSON.stringify({
    email: LOGIN_EMAIL,
    password: LOGIN_PASSWORD,
  })  

 const loginParams = {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'login' },
  };

  const loginResponse = http.post(LOGIN_URL, loginBody, loginParams);

  if (loginResponse.status !== 201) {
    throw new Error('Login failed with status ' + loginResponse.status);
  }

  const token = loginResponse.body.trim();
  if (!token) {
    throw new Error('Login response had no token. Body was: ' + loginResponse.body);
  }

  return token;
}