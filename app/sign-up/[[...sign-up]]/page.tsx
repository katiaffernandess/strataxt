import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D1F0D] to-[#1A3A1A] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">Strat Tax</h1>
          <p className="text-green-300 text-sm mt-1">CNIS Analyzer — Inteligência Tributária</p>
        </div>
        <SignUp appearance={{ variables: { colorPrimary: '#27A242' } }} />
      </div>
    </div>
  )
}
