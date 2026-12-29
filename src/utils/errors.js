export const TOO_MANY_TEXT = "Too many tries. Wait a minute.";

// what the user reads when a form can't be sent
export function getErrorText({ response }) {
    if (!response) return "Can't connect. Check your internet.";
    if (response.status === 429) return TOO_MANY_TEXT;
    return response.data?.message || "Something went wrong. Try again.";
}
