import LeaderboardTable from "../components/LeaderboardTable";
import QuizTimer from "../components/QuizTimer";

function QuizPage({
  room,
  question,
  questionIndex,
  totalQuestions,
  timeLeft,
  selectedAnswer,
  summary,
  onAnswer
}) {
  const isSummaryVisible = Boolean(summary);

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur md:p-8">
          <div className="mb-8 flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-brand">Live Quiz</p>
              <h1 className="text-2xl font-bold text-white">{room.name}</h1>
            </div>
            <div className="rounded-2xl bg-slate-800/70 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Progress</p>
              <p className="text-lg font-bold text-white">
                {questionIndex + 1}/{totalQuestions}
              </p>
            </div>
          </div>

          {question ? (
            <div className="space-y-8">
              <QuizTimer timeLeft={timeLeft} totalTime={20} />

              <div className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-400">
                  Question {questionIndex + 1}
                </p>
                <h2 className="text-3xl font-black leading-tight text-white">
                  {question.prompt}
                </h2>
              </div>

              <div className="grid gap-4">
                {question.options.map((option) => {
                  const isCorrect = summary?.correctAnswer === option.id;
                  const isSelected = selectedAnswer === option.id;

                  let buttonClass =
                    "border-white/10 bg-slate-950/50 text-slate-100 hover:border-brand/60 hover:bg-slate-900";

                  if (isSummaryVisible && isCorrect) {
                    buttonClass = "border-emerald-400/40 bg-emerald-400/15 text-emerald-100";
                  } else if (isSummaryVisible && isSelected && !isCorrect) {
                    buttonClass = "border-rose-400/40 bg-rose-400/15 text-rose-100";
                  } else if (isSelected) {
                    buttonClass = "border-brand/40 bg-brand/10 text-brand";
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isSummaryVisible || Boolean(selectedAnswer)}
                      onClick={() => onAnswer(option.id)}
                      className={`rounded-2xl border p-5 text-left text-base font-medium transition ${buttonClass}`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5 text-sm leading-6 text-slate-300">
                {isSummaryVisible ? (
                  <div>
                    <p className="font-semibold text-white">Round summary</p>
                    <p className="mt-2">
                      Correct answer:{" "}
                      <span className="font-bold text-emerald-300">
                        {summary.correctAnswerLabel}
                      </span>
                    </p>
                  </div>
                ) : selectedAnswer ? (
                  "Answer locked in. Waiting for the rest of the players or the timer to finish."
                ) : (
                  "Choose your answer before the timer reaches zero. Faster correct answers earn more points."
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-6 text-slate-300">
              Waiting for the next question...
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur">
          <h2 className="text-2xl font-bold text-white">Room Leaderboard</h2>
          <p className="mt-2 text-sm text-slate-400">
            Scores update after every submitted answer and summary round.
          </p>
          <div className="mt-6">
            <LeaderboardTable items={summary?.leaderboard || room.leaderboard} compact />
          </div>
        </section>
      </div>
    </main>
  );
}

export default QuizPage;
