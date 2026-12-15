// 🏆 Retos del taller. Se guardan en localStorage (clave "taller-logros").
export const ACHIEVEMENTS = [
  { id: "clavo", title: "Primer clavo", desc: "Clava una pieza con el martillo." },
  { id: "bisagra", title: "Bisagra", desc: "Une dos piezas con un tornillo usando el taladro." },
  { id: "mecanico", title: "Mecánico", desc: "Atornilla una rueda a otra pieza." },
  { id: "carpintero", title: "Carpintero", desc: "Haz 5 cortes con la sierra." },
  { id: "pintor", title: "Brocha gorda", desc: "Pinta 6 piezas distintas." },
  { id: "iman", title: "Atracción fatal", desc: "Junta 8 piezas de metal en el imán a la vez." },
  { id: "torre", title: "Maestro de obra", desc: "Apila piezas hasta 1.2 m sin clavarlas a la pared." },
  { id: "demoledor", title: "Demoledor", desc: "Retira 10 piezas con la barreta." },
] as const;

export type AchievementId = (typeof ACHIEVEMENTS)[number]["id"];

export const STORAGE_KEY = "taller-logros";
