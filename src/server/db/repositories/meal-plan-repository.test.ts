import { describe, expect, it } from "vitest";
import { createTestDb, TEST_USER_ID } from "../client";
import { createManualRecipe, saveRecipeToCollection } from "../../services/recipe-service";
import { saveTranslation } from "./recipe-repository";
import { listPlannableRecipes } from "./meal-plan-repository";

describe("ukemenyens titler (Story 6.37b)", () => {
  it("viser den norske tittelen når oversettelsen er slått på", () => {
    const db = createTestDb();
    const created = createManualRecipe(
      TEST_USER_ID,
      { title: "Pancakes", servings: 4, ingredients: ["3 dl milk"], steps: ["Fry."] },
      db,
    );
    if (!created.ok) throw new Error("feil");
    saveRecipeToCollection(TEST_USER_ID, created.value.id, db);
    const translation = {
      title: "Pannekaker",
      ingredients: ["3 dl melk"],
      steps: ["Stek."],
      sections: {},
    };
    saveTranslation(db, created.value.id, { ...translation, active: true }, "2026-01-01");
    expect(listPlannableRecipes(db, TEST_USER_ID)[0].title).toBe("Pannekaker");
    saveTranslation(db, created.value.id, { ...translation, active: false }, "2026-01-01");
    expect(listPlannableRecipes(db, TEST_USER_ID)[0].title).toBe("Pancakes");
  });
});
