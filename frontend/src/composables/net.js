// Dessine un filet de but. "push" (0 à 1) l'enfonce autour du point d'impact.
export function netPath({ width, height, step, impact, push = 0 }) {
  const bend = (x, y) => {
    const dx = x - impact.x
    const dy = y - impact.y
    const force = push * Math.exp(-(dx * dx + dy * dy) / 9000)
    return `${(x + dx * force).toFixed(1)} ${(y + dy * force).toFixed(1)}`
  }
  let d = ''
  for (let x = 0; x <= width; x += step) for (let y = 0; y <= height; y += 10) d += (y ? 'L' : 'M') + bend(x, y)
  for (let y = 5; y <= height; y += step) for (let x = 0; x <= width; x += 10) d += (x ? 'L' : 'M') + bend(x, y)
  return d
}
