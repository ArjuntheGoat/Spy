export function normalizeGuess(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function isSpyGuessCorrect(guess: string, secret: string): boolean {
  return normalizeGuess(guess) === normalizeGuess(secret);
}
