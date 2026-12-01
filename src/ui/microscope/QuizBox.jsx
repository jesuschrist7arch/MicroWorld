import { useStore } from '../../state/store.js'
import { ORGANISMS } from '../../data/organisms.js'
import { click } from '../../audio/sound.js'

// The quiz question, answers and reveal, shown in the microscope's control panel.
export default function QuizBox() {
  const quiz = useStore((s) => s.quiz)
  const answerQuiz = useStore((s) => s.answerQuiz)
  const next = useStore((s) => s.nextQuizQuestion)
  const startQuiz = useStore((s) => s.startQuiz)
  const goBack = useStore((s) => s.goBack)
  const best = useStore((s) => s.progress.quizBest ?? 0)
  const q = quiz.questions[quiz.index]
  const score = quiz.answers.filter(Boolean).length

  if (quiz.done) {
    return (
      <section className="quiz quiz-done" aria-live="polite">
        <p className="eyebrow">Identification quiz</p>
        <h2>
          {score} / {quiz.questions.length}
        </h2>
        <p>{score === quiz.questions.length ? 'Perfect. You could work in a microbiology lab.' : score >= 4 ? 'Well done: a sharp eye.' : 'Keep practising: try the slides at the microscope station.'}</p>
        <p className="group-note">Best score: {Math.max(best, score)}</p>
        <div className="profile-actions">
          <button type="button" className="button button-small" onClick={startQuiz}>
            Try again
          </button>
          <button type="button" className="button button-small button-ghost" onClick={goBack}>
            Back to lab
          </button>
        </div>
      </section>
    )
  }

  const answered = quiz.revealed
  const right = answered && quiz.answers.at(-1)

  return (
    <section className="quiz" aria-live="polite">
      <div className="quiz-head">
        <p className="eyebrow">
          Question {quiz.index + 1} of {quiz.questions.length}
        </p>
        <p className="quiz-score">Score {score}</p>
      </div>
      <h2 className="quiz-prompt">{q.prompt}</h2>
      {!answered && q.kind === 'identify' && <p className="group-note">The slide is focused for you. You can still change lens, light and focus.</p>}
      <div className="quiz-options">
        {q.options.map((text, i) => (
          <button
            key={text}
            type="button"
            className="quiz-option"
            disabled={answered}
            data-state={answered ? (i === q.correct ? 'correct' : quiz.chosen === i ? 'wrong' : '') : ''}
            onClick={() => {
              click()
              useStore.setState({ quiz: { ...useStore.getState().quiz, chosen: i } })
              answerQuiz(i)
            }}
          >
            {text}
          </button>
        ))}
      </div>
      {answered && (
        <div className="quiz-reveal" data-right={right}>
          <p className="quiz-verdict">{right ? 'Correct!' : `Not quite: it's ${q.organismId ? ORGANISMS[q.organismId].scientificName : 'option 1'}.`}</p>
          <p>{q.explanation}</p>
          <button type="button" className="button button-small" onClick={next}>
            {quiz.index + 1 >= quiz.questions.length ? 'See score' : 'Next question'}
          </button>
        </div>
      )}
    </section>
  )
}
