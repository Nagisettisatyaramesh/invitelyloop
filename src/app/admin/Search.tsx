import styles from "@/app/app.module.css";

// A plain GET form, so a search is a link that can be reloaded or shared between admins.
export function Search({ q, placeholder }: { q: string; placeholder: string }) {
  return (
    <form className={styles.search} role="search">
      <input type="search" name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} />
      <button type="submit" className={styles.button}>Search</button>
    </form>
  );
}
