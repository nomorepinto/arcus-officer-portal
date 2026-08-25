function parseLocalDate(date: string) {
  return new Date(`${date}T00:00:00`)
}

export function getDayName(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
  }).format(parseLocalDate(date))
}

export function formatDisplayDate(date: string) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parseLocalDate(date))

  return `${getDayName(date)} - ${formattedDate}`
}
