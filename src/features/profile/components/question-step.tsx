type QuestionStepProps = {
  currentStep: number;
  totalSteps: number;
  question: string;
  hint?: string;
  options?: Array<{
    label: string;
    value: string;
  }>;
  selectedValue?: string;
  onSelect?: (value: string) => void;
};

const defaultOptions = [
  { label: "黄浦区", value: "Huangpu" },
  { label: "徐汇区", value: "Xuhui" },
  { label: "静安区", value: "Jing'an" },
  { label: "浦东新区", value: "Pudong" }
];

export function QuestionStep({
  currentStep,
  totalSteps,
  question,
  hint,
  options = defaultOptions,
  selectedValue,
  onSelect
}: QuestionStepProps) {
  return (
    <section className="space-y-5 rounded-[1.75rem] border border-black/10 bg-white p-6">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-blush px-3 py-1 font-body text-xs font-semibold uppercase tracking-[0.25em] text-ember">
          Step {currentStep} / {totalSteps}
        </span>
        <span className="font-body text-sm text-black/45">{Math.round((currentStep / totalSteps) * 100)}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#f3e7de]">
        <div
          aria-hidden="true"
          className="h-full rounded-full bg-[linear-gradient(90deg,#b96a4a_0%,#29453d_100%)] transition-all duration-300"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
      <div className="space-y-2">
        <h2 className="font-display text-3xl text-ink">{question}</h2>
        {hint ? <p className="font-body text-sm leading-6 text-black/60">{hint}</p> : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <button
              key={option.value}
              aria-pressed={isSelected}
              className={`rounded-full border px-4 py-3 text-left font-body text-sm transition ${
                isSelected
                  ? "border-ember bg-[#fff2eb] text-ember"
                  : "border-black/10 text-black/70 hover:border-ember hover:text-ember"
              }`}
              type="button"
              onClick={() => onSelect?.(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
