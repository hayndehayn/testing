import Link from 'next/link';
import styles from '../styles/Home.module.css';

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker}>Quiz Builder</p>
          <h1 className={styles.title}>Design quizzes that feel deliberate, not default.</h1>
          <p className={styles.subtitle}>
            Mix boolean, input, and multi-answer questions to shape a quiz that matches your product
            narrative.
          </p>
          <div className={styles.ctaGroup}>
            <Link className={styles.primaryButton} href="/create">
              Create a quiz
            </Link>
            <Link className={styles.secondaryButton} href="/quizzes">
              Browse quizzes
            </Link>
          </div>
        </div>
        <div className={styles.heroCard}>
          <div className={styles.cardHeader}>
            <span>Preview</span>
            <strong>Release Readiness</strong>
          </div>
          <ul className={styles.cardList}>
            <li>True/False: Release notes drafted</li>
            <li>Short answer: Code freeze date</li>
            <li>Checkbox: Systems to monitor</li>
          </ul>
          <div className={styles.cardFooter}>3 questions · 2 minutes</div>
        </div>
      </section>
      <section className={styles.grid}>
        <div className={styles.gridCard}>
          <h2>Flexible question types</h2>
          <p>Use boolean, input, and checkbox prompts to capture different knowledge checks.</p>
        </div>
        <div className={styles.gridCard}>
          <h2>Clear structure</h2>
          <p>Organize quizzes cleanly so teams can review content without solving it.</p>
        </div>
        <div className={styles.gridCard}>
          <h2>Fast iteration</h2>
          <p>Add, remove, and reorder questions without leaving the builder.</p>
        </div>
      </section>
    </main>
  );
}
