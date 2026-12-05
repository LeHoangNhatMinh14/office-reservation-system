function requireEnv(name) {
    const value = __ENV[name];
    if (!value) {
        throw new Error('Missing setting ' + name + '. Add it to the .env file in k6-tests.');
    }
    return value;
}

export const BASE_URL = requireEnv('BASE_URL');
export const LOGIN_EMAIL = requireEnv('LOGIN_EMAIL');
export const LOGIN_PASSWORD = requireEnv('LOGIN_PASSWORD');