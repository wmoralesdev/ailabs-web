/**
 * Spanish copy for `/wrapped`. Once the look is settled this moves to
 * `src/content` with its English pair and the decks.
 */
export const wrappedCopy = {
  title: "Tu 2026 en Ai Labs",
  frame: "Tu 2026 en Ai Labs, en historias",
  story: (n: number, total: number) => `Historia ${n} de ${total}`,
  prev: "Historia anterior",
  next: "Historia siguiente",
  pause: "Pausar",
  play: "Seguir",
  share: "Compartir esta historia",
  copied: "Enlace copiado",
  cover: {
    eyebrow: "Comunidad Ai Labs · 2026",
    headline: (name: string) => `${name}, tu 2026 ya terminó de entrenar`,
    lead: (events: string, people: string) =>
      `${events} eventos y ${people} personas en las mismas salas. Veamos qué aprendió.`,
  },
  people: {
    eyebrow: "Gente en la misma sala",
    line: "personas coincidieron con vos",
    rooms: "Donde más gente nueva conociste",
    met: (n: string) => `${n} nuevas`,
  },
  month: {
    eyebrow: "Tu mes más intenso",
    headline: (month: string) => `${month} fue tu mes`,
    line: (n: number, month: string, typical: number) =>
      typical > 0
        ? `${n} eventos en ${month}, contra ${typical} en un mes normal.`
        : `${n} eventos en ${month}, cuando la mitad de tu año no tuvo ninguno.`,
    chart: "Tus eventos por mes",
    bar: (month: string, mine: number, all: number) =>
      `${month}: ${mine} de ${all}`,
  },
  streak: {
    eyebrow: "Tu mejor racha",
    unit: (weeks: number) => (weeks === 1 ? "semana" : "semanas seguidas"),
    line: (span: string, weekday: string | null) =>
      weekday
        ? `Del ${span} no faltaste ningún ${weekday}.`
        : `Del ${span}, una semana tras otra.`,
  },
} as const
