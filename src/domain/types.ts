/** Mengde i en ingredienslinje. `max` finnes bare for områder («2–3»). */
export type Quantity = { min: number; max?: number };

/** Faste nøkler for enheter. Alle varianter normaliseres hit via `units.ts`. */
export type UnitKey =
  | "g"
  | "kg"
  | "ml"
  | "dl"
  | "l"
  | "ss"
  | "ts"
  | "krm"
  | "stk"
  | "fedd"
  | "pk"
  | "boks"
  | "neve"
  | "klype"
  | "kopp"
  | "pose"
  | "bunt"
  | "skive"
  | "glass"
  | "beger"
  | "tbsp"
  | "tsp"
  | "cup"
  | "oz"
  | "lb"
  | "pinch"
  | "can";

/** Resultatet av å tolke én ingredienslinje. `original` er alltid input, uendret. */
export type ParsedLine = {
  original: string;
  quantity: Quantity | null;
  unit: UnitKey | null;
  name: string;
  parseable: boolean;
};

/** En ingredienslinje etter skalering. `approximate` betyr at mengden er avrundet til «ca.». */
export type ScaledLine = ParsedLine & { approximate: boolean };

/**
 * En lagret ingredienslinje: tolkningen pluss plassering i oppskriften.
 * `original` er linjen slik brukeren skrev den (trimmet); skalerte verdier lagres aldri.
 */
export type RecipeLine = ParsedLine & {
  id: number;
  position: number;
  section: string | null;
  /** Satt for en linje som kommer fra et forslag brukeren har tatt i bruk (Story 5.11). */
  suggested?: boolean;
};

/** Et steg i fremgangsmåten. */
export type Step = {
  id: number;
  position: number;
  section: string | null;
  text: string;
  /** Satt for et steg som kommer fra et forslag brukeren har tatt i bruk (Story 5.11). */
  suggested?: boolean;
  /** Forslag som er flettet inn i stegteksten, før og etter den lagrede teksten (Story 5.12). */
  addedBefore?: string[];
  addedAfter?: string[];
};

/**
 * En lagret oppskrift. Tidspunkt er ISO 8601-tekst i UTC.
 * `savedAt === null` betyr at oppskriften ikke er i samlingen ennå.
 */
export type Recipe = {
  id: number;
  title: string;
  sourceUrl: string | null;
  sourceName: string | null;
  originalServings: number | null;
  selectedServings: number | null;
  savedAt: string | null;
  /** Mappen oppskriften ligger i (bare lagrede oppskrifter kan ligge i en mappe), ellers `null`. */
  folderId: number | null;
  /** Favoritt (Story 3.4). Bare oppskrifter i samlingen kan være favoritt. */
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  ingredients: RecipeLine[];
  steps: Step[];
  /** Hvor lang tid oppskriften tar, i minutter (Story 6.2); `null` eller utelatt = ikke oppgitt. */
  totalMinutes?: number | null;
  /** Utbytte i tekst, for eksempel «ca. 12 boller» (Story 6.33b); `null` eller utelatt = ikke oppgitt. */
  yieldNote?: string | null;
  /** Eget bilde av retten (Story 7.5), vist fra `/bilde/<id>`; `null` eller utelatt = ikke noe bilde. */
  photoId?: string | null;
  /** Egne notater (Story 6.3); `null` eller utelatt = ingen. */
  notes?: string | null;
  /** Hvem oppskriften passer til etter brukerens egen vurdering; `null` eller utelatt = ikke oppgitt. */
  fitsFor?: string | null;
  /** Merkelapper (Story 6.7), i den rekkefølgen de ble lagt til. */
  labels?: readonly string[];
  /** Egen vurdering, 1–5 stjerner (Story 6.8); `null` eller utelatt = ikke vurdert. */
  rating?: number | null;
  /** Sist laget, ISO-tid (Story 6.3); `null` eller utelatt = aldri. */
  lastCookedAt?: string | null;
  /** Antall ganger laget (Story 6.3). */
  cookedCount?: number;
  /** Forslag brukeren har tatt i bruk (Story 4.2), eldste først. Endrer aldri ingredienser eller steg. */
  suggestions: AppliedSuggestion[];
  /** Norsk oversettelse (Story 6.36b); `null` eller utelatt = ingen. Endrer aldri originalen. */
  translation?: RecipeTranslation | null;
};

/**
 * En lagret norsk oversettelse av en oppskrift (Story 6.36b). `ingredients` og `steps` har samme
 * rekkefølge og antall som originalen (sortert på posisjon, så id). `sections` gir oversatte
 * delnavn per originalnavn. `active` sier om den norske versjonen vises.
 */
export type RecipeTranslation = {
  title: string;
  ingredients: string[];
  steps: string[];
  sections: Record<string, string>;
  active: boolean;
};

/**
 * En oppskrift slik den vises som kort i samlingen. `savedAt` er alltid satt. `folderName` er
 * navnet på mappen oppskriften ligger i, ellers `null`.
 */
export type RecipeSummary = Pick<
  Recipe,
  "id" | "title" | "sourceUrl" | "sourceName" | "isFavorite" | "totalMinutes" | "photoId"
> & {
  savedAt: string;
  folderName: string | null;
  /** Merkelapper (Story 6.7). */
  labels?: readonly string[];
  /** Egen vurdering, 1–5 stjerner (Story 6.8); `null` eller utelatt = ikke vurdert. */
  rating?: number | null;
  /** Sist laget, ISO-tid (Story 6.3), og antall ganger laget; til sortering (Story 6.9). */
  lastCookedAt?: string | null;
  cookedCount?: number;
};

/** En mappe for oppskrifter (Story 3.3). `name` er navnet slik brukeren skrev det. */
export type Folder = { id: number; name: string };

/** En mappe med antall oppskrifter i den. */
export type FolderSummary = Folder & { recipeCount: number };

/** Hvilken del av oppskriften et forslag gjelder: ingrediensene, stegene eller hele retten. */
export type SuggestionTarget = "ingredients" | "steps" | "recipe";

/** Ett forslag til å gjøre retten bedre (Story 4.1), med begrunnelse. Lagres ikke ennå. */
export type Suggestion = {
  text: string;
  reason: string;
  appliesTo: SuggestionTarget;
};

/** Et forslag brukeren har tatt i bruk og som er lagret med oppskriften (Story 4.2). */
export type AppliedSuggestion = Suggestion & { id: number };

/**
 * Forslag for en oppskrift. `isExample` er sant når de er eksempelforslag (demomodus). `busy` er
 * sant når språkmodellen var opptatt (for mange kall) og de enkle forslagene ble brukt i stedet
 * (Story 6.25b).
 */
export type SuggestionSet = {
  suggestions: Suggestion[];
  isExample: boolean;
  busy?: boolean;
};
