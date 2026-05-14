import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { requestJson } from '../services/api';
import styles from '../styles/QuizForm.module.css';

type QuestionType = 'BOOLEAN' | 'INPUT' | 'CHECKBOX';

type CheckboxOptionDraft = {
  id: string;
  text: string;
  isCorrect: boolean;
};

type QuestionDraft = {
  id: string;
  type: QuestionType;
  prompt: string;
  booleanAnswer: boolean | null;
  inputAnswer: string;
  options: CheckboxOptionDraft[];
};

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return Math.random().toString(36).slice(2);
};

const createOption = (): CheckboxOptionDraft => ({
  id: createId(),
  text: '',
  isCorrect: false,
});

const createQuestion = (type: QuestionType = 'BOOLEAN'): QuestionDraft => ({
  id: createId(),
  type,
  prompt: '',
  booleanAnswer: type === 'BOOLEAN' ? true : null,
  inputAnswer: '',
  options: type === 'CHECKBOX' ? [createOption(), createOption()] : [],
});

export default function CreateQuizPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionDraft[]>([createQuestion()]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateQuestion = (id: string, updates: Partial<QuestionDraft>) => {
    setQuestions((prev) =>
      prev.map((question) => (question.id === id ? { ...question, ...updates } : question)),
    );
  };

  const updateOption = (
    questionId: string,
    optionId: string,
    updates: Partial<CheckboxOptionDraft>,
  ) => {
    setQuestions((prev) =>
      prev.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        return {
          ...question,
          options: question.options.map((option) =>
            option.id === optionId ? { ...option, ...updates } : option,
          ),
        };
      }),
    );
  };

  const handleTypeChange = (id: string, type: QuestionType) => {
    setQuestions((prev) =>
      prev.map((question) => {
        if (question.id !== id) {
          return question;
        }

        if (type === 'CHECKBOX') {
          return {
            ...question,
            type,
            booleanAnswer: null,
            inputAnswer: '',
            options:
              question.options.length > 0 ? question.options : [createOption(), createOption()],
          };
        }

        if (type === 'BOOLEAN') {
          return {
            ...question,
            type,
            booleanAnswer: question.booleanAnswer ?? true,
            inputAnswer: '',
            options: [],
          };
        }

        return {
          ...question,
          type,
          booleanAnswer: null,
          inputAnswer: question.inputAnswer ?? '',
          options: [],
        };
      }),
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createQuestion()]);
  };

  const removeQuestion = (id: string) => {
    setQuestions((prev) =>
      prev.length > 1 ? prev.filter((question) => question.id !== id) : prev,
    );
  };

  const addOption = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? { ...question, options: [...question.options, createOption()] }
          : question,
      ),
    );
  };

  const removeOption = (questionId: string, optionId: string) => {
    setQuestions((prev) =>
      prev.map((question) => {
        if (question.id !== questionId || question.options.length <= 2) {
          return question;
        }

        return {
          ...question,
          options: question.options.filter((option) => option.id !== optionId),
        };
      }),
    );
  };

  const validateForm = () => {
    if (!title.trim()) {
      return 'Quiz title is required.';
    }

    for (let index = 0; index < questions.length; index += 1) {
      const question = questions[index];

      if (!question.prompt.trim()) {
        return `Question ${index + 1} needs a prompt.`;
      }

      if (question.type === 'INPUT' && !question.inputAnswer.trim()) {
        return `Question ${index + 1} needs a short answer.`;
      }

      if (question.type === 'CHECKBOX') {
        const validOptions = question.options.filter((option) => option.text.trim().length > 0);
        const hasCorrect = validOptions.some((option) => option.isCorrect);

        if (validOptions.length < 2) {
          return `Question ${index + 1} needs at least two options.`;
        }

        if (!hasCorrect) {
          return `Question ${index + 1} needs at least one correct option.`;
        }
      }
    }

    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      title: title.trim(),
      questions: questions.map((question) => {
        if (question.type === 'BOOLEAN') {
          return {
            type: question.type,
            prompt: question.prompt.trim(),
            booleanAnswer: question.booleanAnswer ?? true,
          };
        }

        if (question.type === 'INPUT') {
          return {
            type: question.type,
            prompt: question.prompt.trim(),
            inputAnswer: question.inputAnswer.trim(),
          };
        }

        return {
          type: question.type,
          prompt: question.prompt.trim(),
          options: question.options
            .filter((option) => option.text.trim().length > 0)
            .map((option) => ({
              text: option.text.trim(),
              isCorrect: option.isCorrect,
            })),
        };
      }),
    };

    setIsSubmitting(true);

    try {
      const created = await requestJson<{ id: number }>('/quizzes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      router.push(`/quizzes/${created.id}`);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Failed to create quiz.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Create a quiz</p>
          <h1 className={styles.title}>Shape the knowledge check.</h1>
          <p className={styles.subhead}>
            Mix question types and define correct answers so the structure is ready to review.
          </p>
        </div>
        <Link className={styles.link} href="/quizzes">
          Back to quizzes
        </Link>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Quiz details</h2>
          <label className={styles.field}>
            <span>Title</span>
            <input
              className={styles.input}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Launch readiness"
            />
          </label>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Questions</h2>
            <button type="button" className={styles.ghostButton} onClick={addQuestion}>
              Add question
            </button>
          </div>

          <div className={styles.questionList}>
            {questions.map((question, index) => (
              <article key={question.id} className={styles.questionCard}>
                <div className={styles.questionHeader}>
                  <span className={styles.questionLabel}>Question {index + 1}</span>
                  <button
                    type="button"
                    className={styles.dangerButton}
                    onClick={() => removeQuestion(question.id)}
                    disabled={questions.length <= 1}
                  >
                    Remove
                  </button>
                </div>

                <label className={styles.field}>
                  <span>Prompt</span>
                  <input
                    className={styles.input}
                    value={question.prompt}
                    onChange={(event) =>
                      updateQuestion(question.id, { prompt: event.target.value })
                    }
                    placeholder="What must be true before launch?"
                  />
                </label>

                <div className={styles.row}>
                  <label className={styles.field}>
                    <span>Type</span>
                    <select
                      className={styles.select}
                      value={question.type}
                      onChange={(event) =>
                        handleTypeChange(question.id, event.target.value as QuestionType)
                      }
                    >
                      <option value="BOOLEAN">Boolean</option>
                      <option value="INPUT">Input</option>
                      <option value="CHECKBOX">Checkbox</option>
                    </select>
                  </label>

                  {question.type === 'BOOLEAN' && (
                    <div className={styles.field}>
                      <span>Correct answer</span>
                      <div className={styles.inlineGroup}>
                        <label className={styles.radio}>
                          <input
                            type="radio"
                            name={`boolean-${question.id}`}
                            checked={question.booleanAnswer === true}
                            onChange={() => updateQuestion(question.id, { booleanAnswer: true })}
                          />
                          True
                        </label>
                        <label className={styles.radio}>
                          <input
                            type="radio"
                            name={`boolean-${question.id}`}
                            checked={question.booleanAnswer === false}
                            onChange={() => updateQuestion(question.id, { booleanAnswer: false })}
                          />
                          False
                        </label>
                      </div>
                    </div>
                  )}

                  {question.type === 'INPUT' && (
                    <label className={styles.field}>
                      <span>Short answer</span>
                      <input
                        className={styles.input}
                        value={question.inputAnswer}
                        onChange={(event) =>
                          updateQuestion(question.id, { inputAnswer: event.target.value })
                        }
                        placeholder="Answer key"
                      />
                    </label>
                  )}
                </div>

                {question.type === 'CHECKBOX' && (
                  <div className={styles.options}>
                    <div className={styles.optionsHeader}>
                      <span>Options</span>
                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={() => addOption(question.id)}
                      >
                        Add option
                      </button>
                    </div>
                    {question.options.map((option) => (
                      <div key={option.id} className={styles.optionRow}>
                        <label className={styles.optionToggle}>
                          <input
                            type="checkbox"
                            checked={option.isCorrect}
                            onChange={(event) =>
                              updateOption(question.id, option.id, {
                                isCorrect: event.target.checked,
                              })
                            }
                          />
                          Correct
                        </label>
                        <input
                          className={styles.optionInput}
                          value={option.text}
                          onChange={(event) =>
                            updateOption(question.id, option.id, { text: event.target.value })
                          }
                          placeholder="Option text"
                        />
                        <button
                          type="button"
                          className={styles.dangerButton}
                          disabled={question.options.length <= 2}
                          onClick={() => removeOption(question.id, option.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.actions}>
          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create quiz'}
          </button>
        </div>
      </form>
    </main>
  );
}
