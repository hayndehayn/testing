import Link from 'next/link';
import { useEffect, useState } from 'react';
import { requestJson } from '../../services/api';
import styles from '../../styles/QuizList.module.css';

type QuizListItem = {
  id: number;
  title: string;
  questionCount: number;
};

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await requestJson<QuizListItem[]>('/quizzes');
        setQuizzes(data);
        setStatus('ready');
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : 'Failed to load quizzes.';
        setError(message);
        setStatus('error');
      }
    };

    load();
  }, []);

  const handleDelete = async (event: React.MouseEvent<HTMLButtonElement>, id: number) => {
    event.preventDefault();
    event.stopPropagation();
    setDeletingId(id);

    try {
      await requestJson(`/quizzes/${id}`, { method: 'DELETE' });
      setQuizzes((prev) => prev.filter((quiz) => quiz.id !== id));
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : 'Failed to delete quiz.';
      setError(message);
      setStatus('error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>All quizzes</p>
          <h1 className={styles.title}>Your quiz library</h1>
          <p className={styles.subhead}>Scan every quiz and jump into details.</p>
        </div>
        <Link className={styles.primaryButton} href="/create">
          Create quiz
        </Link>
      </header>

      {status === 'error' && error && <div className={styles.error}>{error}</div>}

      {status === 'ready' && quizzes.length === 0 && (
        <div className={styles.empty}>
          <h2>No quizzes yet</h2>
          <p>Build your first quiz to see it listed here.</p>
        </div>
      )}

      {quizzes.length > 0 && (
        <section className={styles.list}>
          {quizzes.map((quiz) => (
            <div key={quiz.id} className={styles.card}>
              <Link className={styles.cardLink} href={`/quizzes/${quiz.id}`}>
                <div className={styles.cardHeader}>
                  <h2>{quiz.title}</h2>
                  <span>{quiz.questionCount} questions</span>
                </div>
              </Link>
              <div className={styles.cardFooter}>
                <button
                  className={styles.deleteButton}
                  onClick={(event) => handleDelete(event, quiz.id)}
                  disabled={deletingId === quiz.id}
                >
                  {deletingId === quiz.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
