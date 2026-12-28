// 10000 is "10,000"
export function withComma(number) {
    return String(number).replace(/\B(?=(\d{3})+$)/g, ",");
}

// only the digits of what the user types
export function getDigits(text) {
    return text.replace(/\D/g, "");
}
