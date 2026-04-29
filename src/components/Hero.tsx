import styles from "./Hero.module.css";
import heroBg from "../assets/hero-bg.svg";

type Props = {
  title?: string;
  subtitle?: string;
};

export default function Hero({ title = "~Wumi~", subtitle = "૧(●´৺`●)૭" }: Props) {
  return (
    <section
      className={styles.hero}
      style={{ ["--hero-bg" as string]: `url(${heroBg})` }}
      aria-label="站点头图"
    >
      <div>
        <h1 className={styles.title}>{title}</h1>
        <h2 className={styles.subtitle}>{subtitle}</h2>
      </div>
    </section>
  );
}
