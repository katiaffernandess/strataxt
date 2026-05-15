import type { CnisData } from '@/types/cnis'

export default function IdentificacaoTab({ cnis }: { cnis: CnisData }) {
  const { titular, beneficios } = cnis
  const fields = [
    { label: 'Nome', value: titular.nome },
    { label: 'CPF', value: titular.cpf },
    { label: 'NIT/PIS', value: titular.nit },
    { label: 'Data de nascimento', value: titular.dataNascimento },
    { label: 'Nome da mãe', value: titular.nomeMae },
  ]

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Dados do titular</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map(f => (
            <div key={f.label} className="bg-slate-50 rounded-lg px-4 py-3">
              <div className="text-xs text-slate-400 uppercase tracking-wide">{f.label}</div>
              <div className="text-sm font-medium text-slate-800 mt-0.5">{f.value || '—'}</div>
            </div>
          ))}
        </div>
      </div>

      {beneficios.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Benefícios registrados</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  {['NB', 'Espécie', 'Início', 'Fim', 'Situação'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-slate-500 font-semibold uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {beneficios.map((b, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono">{b.nb}</td>
                    <td className="py-2 px-3">{b.especie}</td>
                    <td className="py-2 px-3">{b.dataInicio}</td>
                    <td className="py-2 px-3">{b.dataFim || 'Em vigor'}</td>
                    <td className="py-2 px-3">
                      <span className={`badge-${b.situacao?.toLowerCase().includes('ativo') ? 'normal' : 'concurrent'}`}>
                        {b.situacao}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
