import Link from "next/link";
import { logOutAccount } from "@/app/account-actions";
import { accountMessages as m } from "@/lib/messages";
import { currentUser } from "@/server/session";
import ClearOfflineListOnLogout from "./ClearOfflineListOnLogout";
import styles from "./AccountLink.module.css";

/**
 * «Logg inn» eller «Logg ut» i toppmenyen (Story 5.13). Leser cookien, så den står i en egen
 * Suspense-grense i layouten.
 */
export default async function AccountLink() {
  const user = await currentUser();
  if (user === null) {
    return (
      <>
        <Link href="/logg-inn" className={styles.link}>
          {m.login}
        </Link>
        <ClearOfflineListOnLogout />
      </>
    );
  }
  // En rund forbokstav i stedet for hele e-posten (Story 7.7), så menyen får plass. E-posten står
  // i tittelen (vises når man holder over) og leses opp av skjermlesere.
  const initial = user.email.trim().charAt(0).toLocaleUpperCase("nb-NO") || "?";
  return (
    <form action={logOutAccount} className={styles.form}>
      <span className={styles.avatar} title={m.signedInAs(user.email)}>
        <span aria-hidden="true">{initial}</span>
        <span className="visually-hidden">{m.signedInAs(user.email)}</span>
      </span>
      <button type="submit" className={styles.link}>
        {m.logout}
      </button>
    </form>
  );
}
