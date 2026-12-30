/**
 * Постоянные настройки закрытой публикации. Соль не секретна, но если ее сменить,
 * всем придется ввести пароль заново.
 */
export const SALT = '9d9eeedaa1d80fb9d6c067325be6a3fe';
export const ROUNDS = 600000;
export const MIN_PASSWORD = 16;
