import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Button } from './Button';
import { createInitialAdmin, hasAdminAccount, login, registerAccount, type Role, type Session } from '../lib/schoolDb';

interface AuthScreenProps {
  onLogin: (session: Session) => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('aluno');
  const [loginRole, setLoginRole] = useState<Role>('aluno');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isInitialSetup] = useState(() => !hasAdminAccount());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsSubmitting(true);
    try {
      if (isInitialSetup) {
        if (password !== passwordConfirmation) {
          setError('As senhas não conferem.');
          return;
        }
        const result = await createInitialAdmin({ name, email, password });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        onLogin(result.session);
        return;
      }
      if (isLogin) {
        const result = await login(email, password, loginRole);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        onLogin(result.session);
        return;
      }
      if (password !== passwordConfirmation) {
        setError('As senhas não conferem.');
        return;
      }
      const result = await registerAccount({ name, email, password, role });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if ('pending' in result) {
        setIsLogin(true);
        setLoginRole(role);
        setPassword('');
        setPasswordConfirmation('');
        setInfo(role === 'professor'
          ? 'Cadastro recebido. A coordenação precisa ativar a conta e vinculá-la ao cadastro do professor antes do primeiro acesso.'
          : 'Cadastro recebido. A coordenação precisa ativar a conta antes do primeiro acesso.');
        return;
      }
      onLogin(result.session);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Não foi possível concluir a autenticação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-[#0047AB] to-secondary flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
        <div className="bg-white dark:bg-card rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-secondary p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-xl mx-auto mb-4 flex items-center justify-center" aria-hidden="true">
              <span className="text-primary font-bold text-3xl">P</span>
            </div>
            <h1 className="text-white font-bold text-2xl mb-1">Preserva IFPE</h1>
            <p className="text-white/90 text-sm">Acesso por perfil: aluno, responsável, professor ou administração</p>
          </div>

          <div className="p-8">
            {isInitialSetup ? (
              <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">Crie a primeira conta de administração para configurar o acesso à escola.</div>
            ) : (
              <div className="flex mb-6 bg-muted rounded-lg p-1" role="tablist" aria-label="Tipo de acesso">
                <button type="button" onClick={() => { setIsLogin(true); setError(''); setInfo(''); }} className={`flex-1 py-2 rounded-md font-medium ${isLogin ? 'bg-white dark:bg-card text-primary shadow-sm' : 'text-muted-foreground'}`}>Entrar</button>
                <button type="button" onClick={() => { setIsLogin(false); setError(''); setInfo(''); }} className={`flex-1 py-2 rounded-md font-medium ${!isLogin ? 'bg-white dark:bg-card text-primary shadow-sm' : 'text-muted-foreground'}`}>Cadastrar</button>
              </div>
            )}

            {!isInitialSetup && isLogin && (
              <div className="mb-5">
                <p className="mb-2 text-sm font-medium">Acessar como</p>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Perfil de acesso">
                  {([
                    ['aluno', 'Aluno'],
                    ['pais', 'Responsável'],
                    ['professor', 'Professor'],
                    ['admin', 'Administração'],
                  ] as const).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={loginRole === value} onClick={() => setLoginRole(value)} className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${loginRole === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:bg-muted'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              {info && <p role="status" className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">{info}</p>}

              {(!isLogin || isInitialSetup) && (
                <>
                  <label className="block text-sm font-medium">Nome completo
                    <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-input-background px-4 py-2.5" />
                  </label>
                  {!isInitialSetup && <label className="block text-sm font-medium">Perfil
                    <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="mt-1.5 w-full rounded-lg border border-input bg-input-background px-4 py-2.5">
                      <option value="aluno">Aluno</option>
                      <option value="pais">Responsável</option>
                      <option value="professor">Professor</option>
                    </select>
                  </label>}
                </>
              )}

              <label className="block text-sm font-medium">E-mail
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@ifpe.edu.br" className="w-full rounded-lg border border-input bg-input-background py-2.5 pl-10 pr-4" />
                </div>
              </label>

              <label className="block text-sm font-medium">Senha
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input required type={showPassword ? 'text' : 'password'} autoComplete={isLogin && !isInitialSetup ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-input bg-input-background py-2.5 pl-10 pr-12" />
                  <button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </label>

              {(!isLogin || isInitialSetup) && (
                <>
                  <label className="block text-sm font-medium">Confirme a senha
                    <input required type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-input-background px-4 py-2.5" />
                  </label>
                  <p className="text-xs text-muted-foreground">Use ao menos 12 caracteres e combine 3 tipos: maiúsculas, minúsculas, números e símbolos.</p>
                </>
              )}

              {isLogin && !isInitialSetup && (
                <div className="text-right">
                  <button type="button" className="text-sm font-medium text-primary" onClick={() => setInfo('Solicite à coordenação a redefinição da senha. Neste ambiente não há envio de e-mail.')}>Esqueci minha senha</button>
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
                {isSubmitting ? 'Aguarde...' : isInitialSetup ? 'Configurar administrador' : isLogin ? 'Entrar' : 'Criar conta'}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </form>

            {!isInitialSetup && !isLogin && <p className="mt-5 text-xs text-muted-foreground">O primeiro acesso depende da ativação da conta pela coordenação. Para professores, a coordenação também precisa vincular o cadastro às turmas.</p>}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-white/85">Protótipo local: autenticação e dados ficam neste navegador. Não use informações reais.</p>
        <p className="mt-6 text-center text-xs text-white/80">IFPE Campus Jaboatão dos Guararapes</p>
      </motion.div>
    </div>
  );
}
