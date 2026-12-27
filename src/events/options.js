// The menus of the personal dates: what can be chosen, and where each piece comes from.
// `from`: a holiday that lends the piece. Without it, the piece is in scenes.js or pieces.js.
export const OPTIONS = {
  scene: [
    { id: "cumple", label: "Cumpleaños" },
    { id: "bebe", label: "Baby shower" },
    { id: "jardin", label: "Jardín de noche" },
    { id: "playa", label: "Playa El Tunco" },
    { id: "oficina", label: "Oficina" },
    { id: "pizarra", label: "Pizarra" },
    { id: "discoteca", label: "Discoteca" },
    { id: "bar", label: "Bar" },
    { id: "patio", label: "Patio de la casa" },
    { id: "parque", label: "Parque romántico", from: "san-valentin" },
    { id: "feria", label: "Feria", from: "fiestas-agostinas" },
  ],
  ball: [
    { id: "globos", label: "Globos" },
    { id: "disco", label: "Bola disco", from: "ano-nuevo" },
    { id: "corazon", label: "Corazón", from: "san-valentin" },
    { id: "movil", label: "Móvil de bebé" },
    { id: "ramo", label: "Ramo de flores", from: "dia-de-la-madre" },
    { id: "birrete", label: "Birrete" },
    { id: "pinata", label: "Piñata" },
    { id: "trofeo", label: "Trofeo", from: "dia-del-padre" },
    { id: "rueda", label: "Rueda de feria", from: "fiestas-agostinas" },
    { id: "farol", label: "Farol", from: "independencia" },
  ],
  confetti: [
    { id: "papelitos", label: "Papelitos" },
    { id: "globitos", label: "Globitos" },
    { id: "corazones", label: "Corazones", from: "san-valentin" },
    { id: "flores", label: "Flores", from: "dia-de-la-madre" },
    { id: "estrellas", label: "Estrellas" },
    { id: "bebe", label: "Cosas de bebé" },
    { id: "notas", label: "Notas de música" },
    { id: "antojitos", label: "Limón y chile" },
  ],
  gift: [
    { id: "pastel", label: "Pastel" },
    { id: "champana", label: "Champaña", from: "ano-nuevo" },
    { id: "chocolates", label: "Chocolates", from: "san-valentin" },
    { id: "biberon", label: "Biberón" },
    { id: "coco", label: "Coco helado" },
    { id: "maletin", label: "Maletín" },
    { id: "diploma", label: "Diploma" },
    { id: "coctel", label: "Cóctel" },
    { id: "cerveza", label: "Cerveza" },
    { id: "hielera", label: "Hielera" },
    { id: "pinata", label: "Piñata", from: "fiestas-agostinas" },
    { id: "licuadora", label: "Licuadora", from: "dia-de-la-madre" },
  ],
};

/** Each type of date fills in the rest. `yearly`: it usually comes back. `music`: the section of songs.txt that it plays. */
export const TYPES = [
  { id: "cumple", label: "Cumpleaños", emoji: "🎂", yearly: true, example: "el cumpleaños de Ana", cheer: ["¡Feliz", "cumpleaños!"], scene: "cumple", ball: "globos", confetti: "papelitos", gift: "pastel" },
  { id: "bebe", label: "Baby shower", emoji: "🍼", example: "el baby shower de Sofi", cheer: ["¡Llegó el", "baby shower!"], scene: "bebe", ball: "movil", confetti: "bebe", gift: "biberon" },
  { id: "boda", label: "Boda o aniversario", emoji: "💍", example: "nuestro aniversario", cheer: ["¡Que viva", "el amor!"], scene: "jardin", ball: "corazon", confetti: "flores", gift: "champana", music: "san-valentin" },
  { id: "graduacion", label: "Graduación", emoji: "🎓", example: "la graduación de Luis", cheer: ["¡Se logró,", "felicidades!"], scene: "pizarra", ball: "birrete", confetti: "estrellas", gift: "diploma" },
  { id: "viaje", label: "Viaje o playa", emoji: "🏖️", example: "el viaje a la playa", cheer: ["¡Nos vamos", "de viaje!"], scene: "playa", ball: "disco", confetti: "flores", gift: "coco" },
  { id: "trabajo", label: "Evento de trabajo", emoji: "💼", example: "la fiesta de la oficina", cheer: ["¡Llegó", "el gran día!"], scene: "oficina", ball: "disco", confetti: "papelitos", gift: "maletin" },
  { id: "baile", label: "Salir a bailar", emoji: "💃", example: "la salida del sábado", cheer: ["¡Hoy", "se baila!"], scene: "discoteca", ball: "disco", confetti: "notas", gift: "coctel", music: "fiestas-agostinas" },
  { id: "tragos", label: "Salir a tomar", emoji: "🍻", example: "la salida con los amigos", cheer: ["¡Salud,", "ya es hoy!"], scene: "bar", ball: "disco", confetti: "antojitos", gift: "cerveza", music: "fiestas-agostinas" },
  { id: "asado", label: "Carne asada", emoji: "🍖", example: "la carne asada", cheer: ["¡Ya está", "la carne!"], scene: "patio", ball: "pinata", confetti: "antojitos", gift: "hielera", music: "fiestas-agostinas" },
  { id: "casa", label: "Fiesta en casa", emoji: "🏠", example: "la fiesta en la casa", cheer: ["¡Hoy es", "la fiesta!"], scene: "patio", ball: "pinata", confetti: "papelitos", gift: "hielera", music: "fiestas-agostinas" },
  { id: "otro", label: "Otra fecha", emoji: "⭐", example: "el gran día", cheer: ["¡Por fin", "llegó el día!"], scene: "feria", ball: "farol", confetti: "estrellas", gift: "pinata" },
];

/** The icon in public/assets/icons that shows a hanging object. */
export const iconOf = (ball) => {
  const { id, from } = OPTIONS.ball.find((option) => option.id === ball) ?? OPTIONS.ball[0];
  return from ?? id;
};
