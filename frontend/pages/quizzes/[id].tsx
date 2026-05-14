import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { requestJson } from '../../services/api';
import styles from '../../styles/QuizDetail.module.css';

type QuizQuestion = {
  id: number;
  type: 'BOOLEAN' | 'INPUT' | 'CHECKBOX';
  prompt: string;
  booleanAnswer: boolean | null;
  inputAnswer: string | null;
  options: { id: number; text: string; isCorrect: boolean }[];
};

type QuizDetail = {
  id: number;
  title: string;
  questions: QuizQuestion[];
};

export default function QuizDetailPage() {
  const router = useRouter();
  const quizId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!quizId) {
      return;
    }

    const load = async () => {
      try {
        const data = await requestJson<QuizDetail>(`/quizzes/${quizId}`);
        setQuiz(data);
        setStatus('ready');
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : 'Failed to load quiz.';
        setError(message);
        setStatus('error');
      }
    };

    load();
  }, [quizId]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Quiz detail</p>
          <h1 className={styles.title}>{quiz?.title ?? 'Loading quiz...'}</h1>
          <p className={styles.subhead}>Read-only view of every question and answer.</p>
        </div>
        <Link className={styles.link} href="/quizzes">
          Back to quizzes
        </Link>
      </header>

      {status === 'error' && error && <div className={styles.error}>{error}</div>}

      {status === 'ready' && quiz && (
        <section className={styles.questionList}>
          {quiz.questions.map((question, index) => (
            <article key={question.id} className={styles.questionCard}>
              <div className={styles.questionHeader}>
                <span className={styles.questionIndex}>Question {index + 1}</span>
                <span className={styles.questionType}>{question.type}</span>
              </div>
              <h2 className={styles.questionPrompt}>{question.prompt}</h2>

              {question.type === 'BOOLEAN' && (
                <div className={styles.answer}>
                  Answer: {question.booleanAnswer === true ? 'True' : 'False'}
                </div>
              )}

              {question.type === 'INPUT' && (
                <div className={styles.answer}>Answer: {question.inputAnswer ?? 'Not set'}</div>
              )}

              {question.type === 'CHECKBOX' && (
                <ul className={styles.optionList}>
                  {question.options.map((option) => (
                    <li
                      key={option.id}
                      className={option.isCorrect ? styles.optionCorrect : styles.optionItem}
                    >
                      {option.text}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
