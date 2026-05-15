'use client'

const STEPS = [
  'Lendo PDF',
  'Enviando para análise com IA',
  'Extraindo vínculos e remunerações',
  'Calculando INSS por competência',
  'Validando teto previdenciário',
  'Gerando laudo de auditoria',
]

interface Props {
  currentStep: number
  fileName?: string
}

export default function ProcessingView({ currentStep, fileName }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 border-4 border-slate-100 border-t-brand-DEFAULT rounded-full animate-spin mb-4" />
          <h2 className="text-lg font-semibold text-slate-800">Analisando CNIS</h2>
          {fileName && (
            <p className="text-xs text-slate-400 mt-1 font-mono truncate max-w-xs">{fileName}</p>
          )}
        </div>

        <div className="space-y-3">
          {STEPS.map((step, i) => (
            <div key={step} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs transition-all
                ${i < currentStep ? 'bg-brand-DEFAULT text-white'
                  : i === currentStep ? 'border-2 border-brand-DEFAULT'
                  : 'border-2 border-slate-200'}`}>
                {i < currentStep ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : i === currentStep ? (
                  <div className="w-2 h-2 rounded-full bg-brand-DEFAULT animate-pulse" />
                ) : null}
              </div>
              <span className={`text-sm transition-colors
                ${i < currentStep ? 'text-slate-500 line-through'
                  : i === currentStep ? 'text-slate-800 font-medium'
                  : 'text-slate-400'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-slate-50 rounded-lg px-3 py-2">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progresso</span>
            <span>{Math.round((currentStep / STEPS.length) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5">
            <div
              className="bg-brand-DEFAULT h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
