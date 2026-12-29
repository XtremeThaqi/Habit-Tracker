export const PASSWORD_HINT = "8 characters, a letter and a number";

// the rule for a new password. The server has the same one in PasswordRules.php
export function checkPassword({ password }) {
    const isGood = [...password].length >= 8 && /\p{L}/u.test(password) && /\p{N}/u.test(password);
    return isGood ? null : "Use at least 8 characters, with a letter and a number.";
}
