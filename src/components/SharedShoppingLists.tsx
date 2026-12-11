import Link from "next/link";
import { shoppingMessages as m } from "@/lib/messages";
import type { SharedListsOwner } from "@/server/services/shopping-list-service";
import styles from "./SavedLists.module.css";

type Props = {
  owners: readonly SharedListsOwner[];
  /** Listen som er åpnet nå: eier, og lagret liste eller `null` for uka. */
  current?: { ownerId: number; listId: number | null } | null;
};

/**
 * «Delt med deg» på Handleliste (Story 7.14): for hver som deler samlingen sin med brukeren,
 * en lenke til handlelisten for uka og til hver lagret liste. Vises ikke uten delinger.
 */
export default function SharedShoppingLists({ owners, current = null }: Props) {
  if (owners.length === 0) return null;
  return (
    <section aria-labelledby="shared-lists" className={styles.root}>
      <h2 id="shared-lists">{m.sharedHeading}</h2>
      <p className={styles.empty}>{m.sharedHint}</p>
      {owners.map((owner) => (
        <div key={owner.ownerId}>
          <h3 className={styles.owner}>{m.sharedOwner(owner.email)}</h3>
          <ul role="list" className={styles.list}>
            <li className={styles.item}>
              <Link
                href={`/handleliste?eier=${owner.ownerId}`}
                className={styles.open}
                aria-label={m.sharedOpenWeek(owner.email)}
                aria-current={
                  current?.ownerId === owner.ownerId && current.listId === null ? "page" : undefined
                }
              >
                <span className={styles.name}>{m.sharedWeek}</span>
              </Link>
            </li>
            {owner.lists.map((list) => (
              <li key={list.id} className={styles.item}>
                <Link
                  href={`/handleliste?eier=${owner.ownerId}&liste=${list.id}`}
                  className={styles.open}
                  aria-label={m.sharedOpenList(list.name, owner.email)}
                  aria-current={
                    current?.ownerId === owner.ownerId && current.listId === list.id
                      ? "page"
                      : undefined
                  }
                >
                  <span className={styles.name}>{list.name}</span>
                  <span className={styles.meta}>{m.savedRecipes(list.recipes)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
