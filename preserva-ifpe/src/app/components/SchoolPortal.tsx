import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Sun,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { Badge } from './Badge';
import { MaterialsScreen } from './MaterialsScreen';
import { CamerasScreen } from './CamerasScreen';
import { RoomMapScreen } from './RoomMapScreen';
import { InspectionScreen } from './InspectionScreen';
import { LoanFlowScreen } from './LoanFlowScreen';
import { LoanApprovalScreen } from './LoanApprovalScreen';
import { DonorsScreen } from './DonorsScreen';
import { SchoolMaterialsScreen } from './SchoolMaterialsScreen';
import { DonationRegisterScreen } from './DonationRegisterScreen';
import { DonationsReportScreen } from './DonationsReportScreen';
import type { Session } from '../lib/schoolDb';
import {
  className,
  deleteAbsence,
  deleteClass,
  deleteGrade,
  deleteGuardian,
  deleteMessage,
  deleteOwnGuardianMessage,
  deleteNotice,
  deleteStudent,
  deleteSubject,
  deleteTask,
  deleteTeacher,
  deleteUser,
  getDb,
  guardianName,
  setSession,
  sendGuardianMessage,
  studentName,
  subjectName,
  teacherName,
  upsertAbsence,
  upsertClass,
  upsertGrade,
  upsertGuardian,
  upsertMessage,
  upsertNotice,
  upsertStudent,
  upsertSubject,
  upsertTask,
  upsertTeacher,
  upsertUser,
  updateOwnProfile,
  teacherClassIds,
  visibleStudentIds,
} from '../lib/schoolDb';

type View =
  | 'inicio'
  | 'notas'
  | 'faltas'
  | 'tarefas'
  | 'avisos'
  | 'perfil'
  | 'filhos'
  | 'mensagens'
  | 'turmas-professor'
  | 'materiais'
  | 'cameras'
  | 'mapa'
  | 'fiscalizacao'
  | 'aprovacao-emprestimos'
  | 'emprestimos'
  | 'doadores'
  | 'estoque'
  | 'registrar-doacao'
  | 'relatorio-doacoes'
  | 'alunos'
  | 'responsaveis'
  | 'turmas'
  | 'professores'
  | 'disciplinas'
  | 'usuarios';

const menus: Record<Session['role'], { id: View; label: string }[]> = {
  aluno: [
    { id: 'inicio', label: 'Início' },
    { id: 'materiais', label: 'Meus materiais' },
    { id: 'notas', label: 'Notas' },
    { id: 'faltas', label: 'Faltas' },
    { id: 'tarefas', label: 'Tarefas' },
    { id: 'avisos', label: 'Avisos' },
    { id: 'perfil', label: 'Perfil' },
  ],
  pais: [
    { id: 'inicio', label: 'Início' },
    { id: 'perfil', label: 'Meu perfil' },
    { id: 'filhos', label: 'Filhos vinculados' },
    { id: 'materiais', label: 'Materiais dos filhos' },
    { id: 'notas', label: 'Notas' },
    { id: 'faltas', label: 'Faltas' },
    { id: 'avisos', label: 'Avisos' },
    { id: 'mensagens', label: 'Mensagens da escola' },
  ],
  professor: [
    { id: 'inicio', label: 'Início' },
    { id: 'turmas-professor', label: 'Minhas turmas' },
    { id: 'notas', label: 'Notas' },
    { id: 'faltas', label: 'Faltas' },
    { id: 'tarefas', label: 'Tarefas' },
    { id: 'avisos', label: 'Avisos' },
    { id: 'perfil', label: 'Meu perfil' },
  ],
  admin: [
    { id: 'inicio', label: 'Painel' },
    { id: 'alunos', label: 'Alunos' },
    { id: 'responsaveis', label: 'Responsáveis' },
    { id: 'turmas', label: 'Turmas' },
    { id: 'professores', label: 'Professores' },
    { id: 'disciplinas', label: 'Disciplinas' },
    { id: 'avisos', label: 'Avisos' },
    { id: 'usuarios', label: 'Usuários' },
    { id: 'notas', label: 'Notas' },
    { id: 'faltas', label: 'Faltas' },
    { id: 'tarefas', label: 'Tarefas' },
    { id: 'mensagens', label: 'Mensagens' },
    { id: 'materiais', label: 'Materiais' },
    { id: 'cameras', label: 'Câmeras' },
    { id: 'mapa', label: 'Mapa de salas' },
    { id: 'fiscalizacao', label: 'Fiscalização' },
    { id: 'aprovacao-emprestimos', label: 'Aprovação de empréstimos' },
    { id: 'emprestimos', label: 'Empréstimos' },
    { id: 'doadores', label: 'Doadores' },
    { id: 'estoque', label: 'Estoque de materiais' },
    { id: 'registrar-doacao', label: 'Registrar doação' },
    { id: 'relatorio-doacoes', label: 'Relatório de doações' },
  ],
};

function Field({ label, children }: { label: string; children: import('react').ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

const control = 'w-full rounded-lg border border-input bg-input-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring';

export function SchoolPortal({ session, onLogout, onSessionUpdate }: { session: Session; onLogout: () => void; onSessionUpdate: (session: Session) => void }) {
  const [view, setView] = useState<View>('inicio');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [query, setQuery] = useState('');
  const [childId, setChildId] = useState('');

  const db = useMemo(() => getDb(), [tick]);
  const allowed = new Set(menus[session.role].map((item) => item.id));
  const mine = visibleStudentIds(session);
  const reload = () => setTick((n) => n + 1);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!allowed.has(view)) setView('inicio');
    setQuery('');
    setBanner(null);
  }, [view, session.role]);

  useEffect(() => {
    if (!childId && mine[0]) setChildId(mine[0]);
  }, [mine, childId]);

  const flash = (type: 'ok' | 'err', text: string) => setBanner({ type, text });
  const go = (next: View) => {
    if (!allowed.has(next)) {
      flash('err', 'Você não tem acesso a esta área.');
      setView('inicio');
      return;
    }
    setView(next);
    setMenuOpen(false);
  };

  const students = db.students.filter((s) => mine.includes(s.id));
  const selectedChild = students.find((s) => s.id === childId) || students[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 hover:bg-muted md:hidden" aria-label="Abrir menu" onClick={() => setMenuOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">P</div>
            <div>
              <p className="text-base font-bold leading-none text-primary">Preserva IFPE</p>
              <p className="text-xs text-muted-foreground">Campus Jaboatão · {session.role === 'aluno' ? 'Aluno' : session.role === 'pais' ? 'Responsável' : session.role === 'professor' ? 'Professor' : 'Administração'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg p-2 hover:bg-muted" aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'} onClick={() => { setDark(!dark); document.documentElement.classList.toggle('dark'); }}>
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{session.name}</p>
              <p className="text-xs text-muted-foreground">{session.email}</p>
            </div>
            <Button variant="ghost" aria-label="Sair" onClick={() => { setSession(null); onLogout(); }}>
              <LogOut className="h-4 w-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-border bg-card p-4 md:block">
          <nav aria-label="Menu principal" className="space-y-1">
            {menus[session.role].map((item) => (
              <button key={item.id} onClick={() => go(item.id)} aria-current={view === item.id ? 'page' : undefined} className={`flex w-full items-center rounded-lg px-4 py-3 text-left font-medium ${view === item.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button className="absolute inset-0 bg-black/50" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
            <div className="absolute bottom-0 left-0 top-0 w-72 overflow-y-auto bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <strong>Menu</strong>
                <button aria-label="Fechar" onClick={() => setMenuOpen(false)} className="rounded-lg p-2 hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <nav aria-label="Menu principal" className="space-y-1">
                {menus[session.role].map((item) => (
                  <button key={item.id} onClick={() => go(item.id)} className={`flex w-full rounded-lg px-4 py-3 text-left font-medium ${view === item.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>{item.label}</button>
                ))}
              </nav>
            </div>
          </div>
        )}

        <main id="conteudo" className="min-w-0 flex-1 px-4 py-6 pb-24">
          {banner && (
            <div role="status" className={`mb-4 rounded-lg border px-4 py-3 text-sm ${banner.type === 'ok' ? 'border-green-300 bg-green-50 text-green-800' : 'border-red-300 bg-red-50 text-red-800'}`}>
              {banner.text}
            </div>
          )}
          {loading ? (
            <Card><p>Carregando dados...</p></Card>
          ) : (
            <>
              {view === 'inicio' && <HomeView session={session} students={students} db={db} onOpen={go} />}
              {view === 'perfil' && (session.role === 'aluno' || session.role === 'pais' || session.role === 'professor') && <ProfileView session={session} db={db} onSessionUpdate={onSessionUpdate} flash={flash} />}
              {view === 'turmas-professor' && session.role === 'professor' && <TeacherClassesView session={session} db={db} />}
              {view === 'filhos' && <ChildrenView students={students} selected={selectedChild?.id || ''} onSelect={setChildId} />}
              {session.role === 'pais' && (view === 'notas' || view === 'faltas') && (
                <ChildPicker students={students} selected={selectedChild?.id || ''} onSelect={setChildId} />
              )}
              {view === 'notas' && <GradesView session={session} db={db} studentIds={session.role === 'pais' ? [selectedChild?.id || ''] : mine} canEdit={session.role === 'admin' || session.role === 'professor'} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'faltas' && <AbsencesView session={session} db={db} studentIds={session.role === 'pais' ? [selectedChild?.id || ''] : mine} canEdit={session.role === 'admin' || session.role === 'professor'} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'tarefas' && <TasksView session={session} db={db} canEdit={session.role === 'admin' || session.role === 'professor'} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'avisos' && <NoticesView session={session} db={db} canEdit={session.role === 'admin'} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'mensagens' && <MessagesView session={session} db={db} canEdit={session.role === 'admin'} canSend={session.role === 'pais'} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'alunos' && <StudentsAdmin db={db} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'responsaveis' && <GuardiansAdmin db={db} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'turmas' && <ClassesAdmin db={db} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'professores' && <TeachersAdmin db={db} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'disciplinas' && <SubjectsAdmin db={db} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'usuarios' && <UsersAdmin db={db} session={session} query={query} setQuery={setQuery} reload={reload} flash={flash} />}
              {view === 'materiais' && <MaterialsScreen session={session} />}
              {view === 'cameras' && <CamerasScreen />}
              {view === 'mapa' && <RoomMapScreen />}
              {view === 'fiscalizacao' && <InspectionScreen inspectorName={session.name} onNavigateToMaterials={() => go('estoque')} />}
              {view === 'aprovacao-emprestimos' && <LoanApprovalScreen />}
              {view === 'emprestimos' && <LoanFlowScreen />}
              {view === 'doadores' && <DonorsScreen />}
              {view === 'estoque' && <SchoolMaterialsScreen />}
              {view === 'registrar-doacao' && <DonationRegisterScreen />}
              {view === 'relatorio-doacoes' && <DonationsReportScreen />}
            </>
          )}
        </main>
      </div>
      <footer className="border-t border-border bg-card px-4 py-4 text-center text-sm text-muted-foreground">
        Preserva IFPE · Campus Jaboatão dos Guararapes · Acesso conforme o perfil autenticado
      </footer>
    </div>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative mb-4 max-w-md">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input aria-label="Buscar" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Buscar..." className={`${control} pl-10`} />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <Card><p className="text-center text-muted-foreground">{text}</p></Card>;
}

function HomeView({ session, students, db, onOpen }: any) {
  const cards = session.role === 'admin'
    ? [
        ['Alunos', db.students.length, 'alunos'],
        ['Responsáveis', db.guardians.length, 'responsaveis'],
        ['Turmas', db.classes.length, 'turmas'],
        ['Avisos', db.notices.length, 'avisos'],
      ]
    : session.role === 'professor'
      ? [
          ['Turmas', teacherClassIds(session.teacherId).length, 'turmas-professor'],
          ['Notas', db.grades.filter((g: any) => db.subjects.some((s: any) => s.id === g.subjectId && s.teacherId === session.teacherId)).length, 'notas'],
          ['Tarefas', db.tasks.filter((t: any) => db.subjects.some((s: any) => s.id === t.subjectId && s.teacherId === session.teacherId)).length, 'tarefas'],
        ]
      : session.role === 'pais'
      ? [
          ['Filhos', students.length, 'filhos'],
          ['Mensagens', db.messages.filter((m: any) => m.guardianId === session.guardianId).length, 'mensagens'],
          ['Avisos', db.notices.filter((n: any) => n.audience !== 'alunos').length, 'avisos'],
        ]
      : [
          ['Notas', db.grades.filter((g: any) => g.studentId === session.studentId).length, 'notas'],
          ['Tarefas', db.tasks.filter((t: any) => students.some((s: any) => s.classId === t.classId)).length, 'tarefas'],
          ['Avisos', db.notices.filter((n: any) => n.audience !== 'pais').length, 'avisos'],
        ];
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-white">
        <h1 className="text-2xl font-bold">Olá, {session.name.split(' ')[0]}</h1>
        <p className="mt-1 text-white/90">Você está na área de {session.role === 'admin' ? 'administração' : session.role === 'pais' ? 'responsável' : session.role === 'professor' ? 'professor' : 'aluno'}.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value, target]: any) => (
          <Card key={label}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
            <Button className="mt-3" variant="outline" onClick={() => onOpen(target)}>Abrir</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TeacherClassesView({ session, db }: any) {
  const subjects = db.subjects.filter((subject: any) => subject.teacherId === session.teacherId);
  const classIds = teacherClassIds(session.teacherId);
  const classes = db.classes.filter((schoolClass: any) => classIds.includes(schoolClass.id));
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Minhas turmas</h1>
      {!classes.length && <Empty text="Nenhuma turma vinculada às suas disciplinas." />}
      {classes.map((schoolClass: any) => {
        const classSubjects = subjects.filter((subject: any) => subject.classId === schoolClass.id);
        const students = db.students.filter((student: any) => student.classId === schoolClass.id);
        return <Card key={schoolClass.id}>
          <h2 className="font-semibold">{schoolClass.name}</h2>
          <p className="text-sm text-muted-foreground">{schoolClass.year} · {schoolClass.shift} · {classSubjects.map((subject: any) => subject.name).join(', ') || 'Sem disciplinas vinculadas'}</p>
          <div className="mt-3 divide-y divide-border">
            {students.map((student: any) => <p key={student.id} className="py-2 text-sm">{student.name} <span className="text-muted-foreground">· {student.enrollment}</span></p>)}
            {!students.length && <p className="py-2 text-sm text-muted-foreground">Nenhum aluno cadastrado.</p>}
          </div>
        </Card>;
      })}
      <p className="text-sm text-muted-foreground">Esta área mostra turmas vinculadas diretamente a você ou pelas disciplinas atribuídas.</p>
    </section>
  );
}

function ProfileView({ session, db, onSessionUpdate, flash }: any) {
  const student = session.role === 'aluno' ? db.students.find((item: any) => item.id === session.studentId) : null;
  const guardian = session.role === 'pais' ? db.guardians.find((item: any) => item.id === session.guardianId) : null;
  const teacher = session.role === 'professor' ? db.teachers.find((item: any) => item.id === session.teacherId) : null;
  const [form, setForm] = useState({
    name: session.name,
    email: session.email,
    phone: guardian?.phone || '',
    currentPassword: '',
    newPassword: '',
    passwordConfirmation: '',
  });
  const [saving, setSaving] = useState(false);

  const save = async (event: import('react').FormEvent) => {
    event.preventDefault();
    if (form.newPassword && form.newPassword !== form.passwordConfirmation) {
      flash('err', 'A nova senha e a confirmação estão diferentes.');
      return;
    }
    setSaving(true);
    try {
      const result = await updateOwnProfile({
        userId: session.userId,
        name: form.name,
        email: form.email,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword || undefined,
        phone: form.phone,
      });
      if (!result.ok) {
        flash('err', result.error);
        return;
      }
      onSessionUpdate(result.session);
      setForm((previous) => ({ ...previous, currentPassword: '', newPassword: '', passwordConfirmation: '' }));
      flash('ok', 'Perfil atualizado.');
    } catch (error) {
      flash('err', error instanceof Error ? error.message : 'Não foi possível atualizar o perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Meu perfil</h1>
        <p className="mt-1 text-sm text-muted-foreground">Atualize seus dados de contato. Para salvar, confirme sua senha atual.</p>
      </div>
      <Card>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome completo"><input required className={control} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
          <Field label="E-mail"><input required type="email" className={control} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
          {session.role === 'pais' && <Field label="Telefone"><input type="tel" className={control} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>}
          <Field label="Senha atual"><input required type="password" autoComplete="current-password" className={control} value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} /></Field>
          <Field label="Nova senha (opcional)"><input type="password" autoComplete="new-password" className={control} value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} /></Field>
          <Field label="Confirme a nova senha"><input type="password" autoComplete="new-password" className={control} value={form.passwordConfirmation} onChange={(event) => setForm({ ...form, passwordConfirmation: event.target.value })} /></Field>
          <p className="text-xs text-muted-foreground sm:col-span-2">Se trocar a senha, use ao menos 12 caracteres e combine três tipos: maiúsculas, minúsculas, números e símbolos.</p>
          <div className="sm:col-span-2"><Button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar perfil'}</Button></div>
        </form>
      </Card>
      {student && <Card>
        <h2 className="mb-3 font-semibold">Dados acadêmicos</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Matrícula</dt><dd className="font-medium">{student.enrollment}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Turma</dt><dd className="font-medium">{className(student.classId)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Responsável vinculado</dt><dd className="font-medium">{guardianName(student.guardianId)}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">Matrícula, turma e vínculo são mantidos pela coordenação.</p>
      </Card>}
      {guardian && <Card>
        <h2 className="mb-2 font-semibold">Filhos vinculados</h2>
        <p className="text-sm text-muted-foreground">{guardian.studentIds.map(studentName).join(', ') || 'Nenhum filho vinculado. Solicite o vínculo à coordenação.'}</p>
      </Card>}
      {teacher && <Card>
        <h2 className="mb-2 font-semibold">Dados profissionais</h2>
        <p className="text-sm text-muted-foreground">Área de atuação: {teacher.area}</p>
        <p className="mt-2 text-xs text-muted-foreground">Área e vínculo com as turmas são mantidos pela coordenação.</p>
      </Card>}
    </section>
  );
}

function ChildPicker({ students, selected, onSelect }: any) {
  if (!students.length) return <Empty text="Nenhum filho vinculado a esta conta." />;
  return (
    <Field label="Filho">
      <select className={`${control} mb-4`} value={selected} onChange={(e) => onSelect(e.target.value)} aria-label="Selecionar filho">
        {students.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </Field>
  );
}

function ChildrenView({ students, selected, onSelect }: any) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Filhos vinculados</h1>
      {!students.length && <Empty text="Nenhum filho vinculado. A coordenação precisa cadastrar o vínculo." />}
      <div className="grid gap-4 md:grid-cols-2">
        {students.map((s: any) => (
          <Card key={s.id} className={selected === s.id ? 'border-primary' : ''}>
            <h2 className="font-semibold">{s.name}</h2>
            <p className="text-sm text-muted-foreground">{className(s.classId)} · {s.enrollment}</p>
            <Button className="mt-3" variant={selected === s.id ? 'primary' : 'outline'} onClick={() => onSelect(s.id)}>Selecionar</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function GradesView({ session, db, studentIds, canEdit, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const teacherSubjectIds = session.role === 'professor' ? db.subjects.filter((s: any) => s.teacherId === session.teacherId).map((s: any) => s.id) : null;
  const scopedStudents = db.students.filter((s: any) => studentIds.includes(s.id));
  const scopedSubjects = db.subjects.filter((s: any) => !teacherSubjectIds || teacherSubjectIds.includes(s.id));
  const scopedClasses = session.role === 'professor'
    ? db.classes.filter((schoolClass: any) => teacherClassIds(session.teacherId).includes(schoolClass.id))
    : db.classes;
  const formStudents = scopedStudents.filter((student: any) => student.classId === form?.classId);
  const formSubjects = scopedSubjects.filter((subject: any) => subject.classId === form?.classId);
  const rows = db.grades.filter((g: any) => studentIds.includes(g.studentId) && (!teacherSubjectIds || teacherSubjectIds.includes(g.subjectId)) && `${studentName(g.studentId)} ${subjectName(g.subjectId)} ${g.term}`.toLowerCase().includes(query.toLowerCase()));
  const startNew = () => {
    const classId = scopedClasses[0]?.id || '';
    setForm({
      classId,
      studentId: scopedStudents.find((student: any) => student.classId === classId)?.id || '',
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
      term: '2ª unidade',
      value: 0,
      date: '2026-05-10',
    });
  };
  const startEdit = (grade: any) => {
    const classId = db.students.find((student: any) => student.id === grade.studentId)?.classId || '';
    setForm({ ...grade, classId });
  };
  const changeClass = (classId: string) => {
    setForm({
      ...form,
      classId,
      studentId: scopedStudents.find((student: any) => student.classId === classId)?.id || '',
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
    });
  };
  const save = () => {
    const result = upsertGrade({
      id: form.id,
      studentId: form.studentId,
      subjectId: form.subjectId,
      term: form.term,
      value: Number(form.value),
      date: form.date,
    });
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Nota salva.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notas</h1>
        {canEdit && <Button disabled={!scopedClasses.length || !scopedSubjects.length} onClick={startNew}>Nova nota</Button>}
      </div>
      <SearchBox value={query} onChange={setQuery} />
      {form && canEdit && (
        <Card className="mb-4 grid gap-3 md:grid-cols-2">
          <Field label="Turma"><select required className={control} value={form.classId} onChange={(e) => changeClass(e.target.value)}><option value="">Selecione uma turma</option>{scopedClasses.map((schoolClass: any) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}</select></Field>
          <Field label="Aluno"><select required className={control} value={form.studentId} disabled={!formStudents.length} onChange={(e) => setForm({ ...form, studentId: e.target.value })}><option value="">Selecione um aluno</option>{formStudents.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Disciplina"><select required className={control} value={form.subjectId} disabled={!formSubjects.length} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">Selecione uma disciplina</option>{formSubjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Unidade"><input className={control} value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} /></Field>
          <Field label="Nota"><input className={control} type="number" min="0" max="10" step="0.1" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
          <Field label="Data"><input className={control} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <div className="flex items-end gap-2"><Button disabled={!form.classId || !form.studentId || !form.subjectId} onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
          {form.classId && !formStudents.length && <p className="text-sm text-muted-foreground md:col-span-2">Nenhum aluno está vinculado a esta turma.</p>}
        </Card>
      )}
      {!rows.length ? <Empty text="Nenhuma nota encontrada." /> : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Notas do aluno</caption>
            <thead className="bg-muted"><tr><th className="p-3">Aluno</th><th className="p-3">Disciplina</th><th className="p-3">Unidade</th><th className="p-3">Nota</th><th className="p-3">Data</th>{canEdit && <th className="p-3">Ações</th>}</tr></thead>
            <tbody>
              {rows.map((g: any) => (
                <tr key={g.id} className="border-t border-border">
                  <td className="p-3">{studentName(g.studentId)}</td>
                  <td className="p-3">{subjectName(g.subjectId)}</td>
                  <td className="p-3">{g.term}</td>
                  <td className="p-3 font-semibold">{g.value.toFixed(1)}</td>
                  <td className="p-3">{new Date(`${g.date}T12:00:00`).toLocaleDateString('pt-BR')}</td>
                  {canEdit && <td className="p-3"><Button size="sm" variant="outline" onClick={() => startEdit(g)}>Editar</Button> <Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta nota?')) { deleteGrade(g.id); reload(); flash('ok', 'Nota excluída.'); } }}>Excluir</Button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {session.role === 'aluno' && <p className="mt-3 text-sm text-muted-foreground">Você visualiza apenas as próprias notas.</p>}
    </section>
  );
}

function AbsencesView({ session, db, studentIds, canEdit, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const teacherSubjectIds = session.role === 'professor' ? db.subjects.filter((s: any) => s.teacherId === session.teacherId).map((s: any) => s.id) : null;
  const scopedStudents = db.students.filter((s: any) => studentIds.includes(s.id));
  const scopedSubjects = db.subjects.filter((s: any) => !teacherSubjectIds || teacherSubjectIds.includes(s.id));
  const scopedClasses = session.role === 'professor'
    ? db.classes.filter((schoolClass: any) => teacherClassIds(session.teacherId).includes(schoolClass.id))
    : db.classes;
  const formStudents = scopedStudents.filter((student: any) => student.classId === form?.classId);
  const formSubjects = scopedSubjects.filter((subject: any) => subject.classId === form?.classId);
  const rows = db.absences.filter((a: any) => studentIds.includes(a.studentId) && (!teacherSubjectIds || teacherSubjectIds.includes(a.subjectId)) && `${studentName(a.studentId)} ${subjectName(a.subjectId)} ${a.note}`.toLowerCase().includes(query.toLowerCase()));
  const startNew = () => {
    const classId = scopedClasses[0]?.id || '';
    setForm({
      classId,
      studentId: scopedStudents.find((student: any) => student.classId === classId)?.id || '',
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
      date: '2026-05-02',
      justified: false,
      note: '',
    });
  };
  const startEdit = (absence: any) => {
    const classId = db.students.find((student: any) => student.id === absence.studentId)?.classId || '';
    setForm({ ...absence, classId });
  };
  const changeClass = (classId: string) => {
    setForm({
      ...form,
      classId,
      studentId: scopedStudents.find((student: any) => student.classId === classId)?.id || '',
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
    });
  };
  const save = () => {
    const result = upsertAbsence({
      id: form.id,
      studentId: form.studentId,
      subjectId: form.subjectId,
      date: form.date,
      justified: form.justified === true || form.justified === 'true',
      note: form.note,
    });
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Falta salva.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Faltas</h1>{canEdit && <Button disabled={!scopedClasses.length || !scopedSubjects.length} onClick={startNew}>Nova falta</Button>}</div>
      <SearchBox value={query} onChange={setQuery} />
      {form && canEdit && (
        <Card className="mb-4 grid gap-3 md:grid-cols-2">
          <Field label="Turma"><select required className={control} value={form.classId} onChange={(e) => changeClass(e.target.value)}><option value="">Selecione uma turma</option>{scopedClasses.map((schoolClass: any) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}</select></Field>
          <Field label="Aluno"><select required className={control} value={form.studentId} disabled={!formStudents.length} onChange={(e) => setForm({ ...form, studentId: e.target.value })}><option value="">Selecione um aluno</option>{formStudents.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Disciplina"><select required className={control} value={form.subjectId} disabled={!formSubjects.length} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">Selecione uma disciplina</option>{formSubjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Data"><input className={control} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Justificada"><select className={control} value={String(form.justified)} onChange={(e) => setForm({ ...form, justified: e.target.value === 'true' })}><option value="false">Não</option><option value="true">Sim</option></select></Field>
          <Field label="Observação"><input className={control} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
          <div className="flex items-end gap-2"><Button disabled={!form.classId || !form.studentId || !form.subjectId} onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
          {form.classId && !formStudents.length && <p className="text-sm text-muted-foreground md:col-span-2">Nenhum aluno está vinculado a esta turma.</p>}
        </Card>
      )}
      {!rows.length ? <Empty text="Nenhuma falta encontrada." /> : rows.map((a: any) => (
        <Card key={a.id} className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">{studentName(a.studentId)} · {subjectName(a.subjectId)}</h2>
              <p className="text-sm text-muted-foreground">{new Date(`${a.date}T12:00:00`).toLocaleDateString('pt-BR')} {a.note && `· ${a.note}`}</p>
              <Badge variant={a.justified ? 'success' : 'warning'}>{a.justified ? 'Justificada' : 'Não justificada'}</Badge>
            </div>
            {canEdit && <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => startEdit(a)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta falta?')) { deleteAbsence(a.id); reload(); flash('ok', 'Falta excluída.'); } }}>Excluir</Button></div>}
          </div>
        </Card>
      ))}
      {session.role !== 'admin' && <p className="text-sm text-muted-foreground">A lista respeita o vínculo da conta autenticada.</p>}
    </section>
  );
}

function TasksView({ session, db, canEdit, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const classIds = session.role === 'aluno'
    ? db.students.filter((s: any) => s.id === session.studentId).map((s: any) => s.classId)
    : session.role === 'pais'
      ? db.students.filter((s: any) => s.guardianId === session.guardianId).map((s: any) => s.classId)
      : session.role === 'professor'
      ? teacherClassIds(session.teacherId)
        : db.classes.map((c: any) => c.id);
  const teacherSubjectIds = session.role === 'professor' ? db.subjects.filter((s: any) => s.teacherId === session.teacherId).map((s: any) => s.id) : null;
  const scopedClasses = db.classes.filter((c: any) => classIds.includes(c.id));
  const scopedSubjects = db.subjects.filter((s: any) => !teacherSubjectIds || teacherSubjectIds.includes(s.id));
  const formSubjects = scopedSubjects.filter((subject: any) => subject.classId === form?.classId);
  const rows = db.tasks.filter((t: any) => classIds.includes(t.classId) && (!teacherSubjectIds || teacherSubjectIds.includes(t.subjectId)) && `${t.title} ${t.description}`.toLowerCase().includes(query.toLowerCase()));
  const startNew = () => {
    const classId = scopedClasses[0]?.id || '';
    setForm({
      title: '',
      classId,
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
      dueDate: '2026-05-15',
      description: '',
    });
  };
  const changeClass = (classId: string) => {
    setForm({
      ...form,
      classId,
      subjectId: scopedSubjects.find((subject: any) => subject.classId === classId)?.id || '',
    });
  };
  const save = () => {
    const result = upsertTask(form);
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Tarefa salva.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Tarefas</h1>{canEdit && <Button disabled={!scopedClasses.length || !scopedSubjects.length} onClick={startNew}>Nova tarefa</Button>}</div>
      <SearchBox value={query} onChange={setQuery} />
      {form && canEdit && (
        <Card className="mb-4 grid gap-3">
          <Field label="Título"><input className={control} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Turma"><select required className={control} value={form.classId} onChange={(e) => changeClass(e.target.value)}><option value="">Selecione uma turma</option>{scopedClasses.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Disciplina"><select required className={control} value={form.subjectId} disabled={!formSubjects.length} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">Selecione uma disciplina</option>{formSubjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          </div>
          <Field label="Entrega"><input className={control} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></Field>
          <Field label="Descrição"><textarea className={control} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="flex gap-2"><Button disabled={!form.classId || !form.subjectId} onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
          {form.classId && !formSubjects.length && <p className="text-sm text-muted-foreground">Nenhuma disciplina está vinculada a esta turma.</p>}
        </Card>
      )}
      {!rows.length ? <Empty text="Nenhuma tarefa encontrada." /> : <div className="grid gap-3 md:grid-cols-2">{rows.map((t: any) => (
        <Card key={t.id}>
          <h2 className="font-semibold">{t.title}</h2>
          <p className="text-sm text-muted-foreground">{subjectName(t.subjectId)} · {className(t.classId)}</p>
          <p className="mt-2 text-sm">{t.description}</p>
          <p className="mt-2 text-sm font-medium">Entrega: {new Date(`${t.dueDate}T12:00:00`).toLocaleDateString('pt-BR')}</p>
          {canEdit && <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(t)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta tarefa?')) { deleteTask(t.id); reload(); flash('ok', 'Tarefa excluída.'); } }}>Excluir</Button></div>}
        </Card>
      ))}</div>}
    </section>
  );
}

function NoticesView({ session, db, canEdit, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.notices.filter((n: any) => {
    const audienceOk = session.role === 'admin' || n.audience === 'todos' || (session.role === 'aluno' && n.audience === 'alunos') || (session.role === 'pais' && n.audience === 'pais');
    return audienceOk && `${n.title} ${n.body}`.toLowerCase().includes(query.toLowerCase());
  });
  const save = () => {
    const result = upsertNotice(form);
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Aviso salvo.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Avisos</h1>{canEdit && <Button onClick={() => setForm({ title: '', body: '', audience: 'todos', date: '2026-05-01' })}>Novo aviso</Button>}</div>
      <SearchBox value={query} onChange={setQuery} />
      {form && canEdit && (
        <Card className="mb-4 grid gap-3">
          <Field label="Título"><input className={control} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Texto"><textarea className={control} rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Público"><select className={control} value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}><option value="todos">Todos</option><option value="alunos">Alunos</option><option value="pais">Responsáveis</option></select></Field>
            <Field label="Data"><input className={control} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          </div>
          <div className="flex gap-2"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
        </Card>
      )}
      {!rows.length ? <Empty text="Nenhum aviso encontrado." /> : rows.map((n: any) => (
        <Card key={n.id} className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">{n.title}</h2>
              <p className="text-sm text-muted-foreground">{new Date(`${n.date}T12:00:00`).toLocaleDateString('pt-BR')} · {n.audience}</p>
              <p className="mt-2 text-sm">{n.body}</p>
            </div>
            {canEdit && <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(n)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir este aviso?')) { deleteNotice(n.id); reload(); flash('ok', 'Aviso excluído.'); } }}>Excluir</Button></div>}
          </div>
        </Card>
      ))}
    </section>
  );
}

function MessagesView({ session, db, canEdit, canSend, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const linkedChildren = db.students.filter((student: any) => student.guardianId === session.guardianId && db.guardians.find((guardian: any) => guardian.id === session.guardianId)?.studentIds.includes(student.id));
  const rows = db.messages.filter((m: any) => (session.role === 'admin' || m.guardianId === session.guardianId) && `${m.title} ${m.body} ${studentName(m.studentId)}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => {
    const result = canSend
      ? sendGuardianMessage(session.userId, { studentId: form.studentId, title: form.title, body: form.body, date: form.date })
      : upsertMessage(form);
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Mensagem salva.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Mensagens da escola</h1>{(canEdit || canSend) && <Button disabled={canSend && linkedChildren.length === 0} onClick={() => setForm({ guardianId: canSend ? session.guardianId : db.guardians[0]?.id || '', studentId: canSend ? linkedChildren[0]?.id || '' : db.students[0]?.id || '', title: '', body: '', date: new Date().toISOString().slice(0, 10), from: canSend ? session.name : 'Coordenação' })}>{canSend ? 'Enviar mensagem' : 'Nova mensagem'}</Button>}</div>
      {canSend && linkedChildren.length === 0 && <p className="mb-4 text-sm text-muted-foreground">Sua conta ainda não tem filhos vinculados para iniciar uma mensagem.</p>}
      <SearchBox value={query} onChange={setQuery} />
      {form && (canEdit || canSend) && (
        <Card className="mb-4 grid gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            {canEdit && <Field label="Responsável"><select className={control} value={form.guardianId} onChange={(e) => setForm({ ...form, guardianId: e.target.value })}>{db.guardians.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>}
            <Field label="Aluno"><select className={control} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{(canSend ? linkedChildren : db.students).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          </div>
          <Field label="Título"><input className={control} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Mensagem"><textarea className={control} rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
          {canEdit && <div className="grid gap-3 md:grid-cols-2">
            <Field label="De"><input className={control} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} /></Field>
            <Field label="Data"><input className={control} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          </div>}
          <div className="flex gap-2"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
        </Card>
      )}
      {!rows.length ? <Empty text="Nenhuma mensagem encontrada." /> : rows.map((m: any) => (
        <Card key={m.id} className="mb-3">
          <h2 className="font-semibold">{m.title}</h2>
          <p className="text-sm text-muted-foreground">{m.from} · {studentName(m.studentId)} · {new Date(`${m.date}T12:00:00`).toLocaleDateString('pt-BR')}</p>
          <p className="mt-2 text-sm">{m.body}</p>
          {canEdit && <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(m)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta mensagem?')) { deleteMessage(m.id); reload(); flash('ok', 'Mensagem excluída.'); } }}>Excluir</Button></div>}
          {canSend && m.senderUserId === session.userId && <div className="mt-3"><Button size="sm" variant="danger" onClick={() => { if (confirm('Remover esta mensagem enviada?')) { const result = deleteOwnGuardianMessage(session.userId, m.id); if (!result.ok) flash('err', result.error); else { reload(); flash('ok', 'Mensagem removida.'); } } }}>Remover mensagem</Button></div>}
        </Card>
      ))}
    </section>
  );
}

function StudentsAdmin({ db, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.students.filter((s: any) => `${s.name} ${s.email} ${s.enrollment}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => {
    const result = upsertStudent(form);
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Aluno salvo. A lista foi atualizada.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Alunos</h1><Button onClick={() => setForm({ name: '', email: '', enrollment: '', classId: db.classes[0]?.id || '', guardianId: db.guardians[0]?.id || '' })}>Novo aluno</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-2">
        <Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="E-mail"><input className={control} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Matrícula"><input className={control} value={form.enrollment} onChange={(e) => setForm({ ...form, enrollment: e.target.value })} /></Field>
        <Field label="Turma"><select required className={control} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}><option value="">Selecione uma turma</option>{db.classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><span className="mt-1 block text-xs text-muted-foreground">A turma determina em quais listas de professores o aluno aparecerá. Você pode alterá-la editando o cadastro.</span></Field>
        <Field label="Responsável"><select className={control} value={form.guardianId} onChange={(e) => setForm({ ...form, guardianId: e.target.value })}>{db.guardians.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
        <div className="flex items-end gap-2"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
      </Card>}
      {!rows.length ? <Empty text="Nenhum aluno encontrado." /> : <div className="overflow-x-auto rounded-lg border"><table className="w-full text-left text-sm"><caption className="sr-only">Alunos cadastrados</caption><thead className="bg-muted"><tr><th className="p-3">Nome</th><th className="p-3">Matrícula</th><th className="p-3">Turma</th><th className="p-3">Responsável</th><th className="p-3">Ações</th></tr></thead><tbody>{rows.map((s: any) => <tr key={s.id} className="border-t"><td className="p-3">{s.name}<div className="text-xs text-muted-foreground">{s.email}</div></td><td className="p-3">{s.enrollment}</td><td className="p-3">{className(s.classId)}</td><td className="p-3">{guardianName(s.guardianId)}</td><td className="p-3"><Button size="sm" variant="outline" onClick={() => setForm(s)}>Editar</Button> <Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir este aluno? Vínculos de nota e falta impedem a exclusão.')) { const r = deleteStudent(s.id); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Aluno excluído.'); } } }}>Excluir</Button></td></tr>)}</tbody></table></div>}
    </section>
  );
}

function GuardiansAdmin({ db, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.guardians.filter((g: any) => `${g.name} ${g.email} ${g.phone}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => {
    const result = upsertGuardian(form);
    if (!result.ok) return flash('err', result.error);
    setForm(null); reload(); flash('ok', 'Responsável salvo.');
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Responsáveis</h1><Button onClick={() => setForm({ name: '', email: '', phone: '' })}>Novo responsável</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-2">
        <Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="E-mail"><input className={control} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Telefone"><input className={control} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <div className="flex items-end gap-2"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
      </Card>}
      {!rows.length ? <Empty text="Nenhum responsável encontrado." /> : rows.map((g: any) => (
        <Card key={g.id} className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="font-semibold">{g.name}</h2><p className="text-sm text-muted-foreground">{g.email} · {g.phone || 'sem telefone'}</p><p className="text-sm">Filhos: {g.studentIds.map(studentName).join(', ') || 'nenhum'}</p></div>
            <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(g)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir este responsável? A exclusão é bloqueada se houver aluno vinculado.')) { const r = deleteGuardian(g.id); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Responsável excluído.'); } } }}>Excluir</Button></div>
          </div>
        </Card>
      ))}
    </section>
  );
}

function ClassesAdmin({ db, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.classes.filter((c: any) => `${c.name} ${c.year} ${c.shift}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => { const r = upsertClass(form); if (!r.ok) return flash('err', r.error); setForm(null); reload(); flash('ok', 'Turma salva.'); };
  const toggleTeacher = (teacherId: string, checked: boolean) => {
    const teacherIds = form.teacherIds || [];
    setForm({
      ...form,
      teacherIds: checked
        ? [...new Set([...teacherIds, teacherId])]
        : teacherIds.filter((id: string) => id !== teacherId),
    });
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Turmas</h1><Button onClick={() => setForm({ name: '', year: '2026', shift: 'Manhã', teacherIds: [] })}>Nova turma</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-3">
        <Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Ano"><input className={control} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></Field>
        <Field label="Turno"><input className={control} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} /></Field>
        <fieldset className="space-y-2 md:col-span-3">
          <legend className="mb-1 text-sm font-medium">Professores com acesso direto à turma</legend>
          {!db.teachers.length && <p className="text-sm text-muted-foreground">Cadastre professores antes de vinculá-los às turmas.</p>}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {db.teachers.map((teacher: any) => (
              <label key={teacher.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={(form.teacherIds || []).includes(teacher.id)}
                  onChange={(event) => toggleTeacher(teacher.id, event.target.checked)}
                />
                <span>{teacher.name} · {teacher.area}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Professores vinculados também pelas disciplinas continuam com acesso à turma. As disciplinas definem quais notas, faltas e tarefas podem ser lançadas.</p>
        </fieldset>
        <div className="flex gap-2 md:col-span-3"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
      </Card>}
      <div className="grid gap-3 md:grid-cols-2">{rows.map((c: any) => {
        const students = db.students.filter((student: any) => student.classId === c.id);
        const subjects = db.subjects.filter((subject: any) => subject.classId === c.id);
        const teachers = db.teachers.filter((teacher: any) => (c.teacherIds || []).includes(teacher.id));
        return <Card key={c.id}>
          <h2 className="font-semibold">{c.name}</h2>
          <p className="text-sm text-muted-foreground">{c.year} · {c.shift}</p>
          <p className="mt-3 text-sm font-medium">{students.length} {students.length === 1 ? 'aluno vinculado' : 'alunos vinculados'}</p>
          <p className="text-sm text-muted-foreground">{students.map((student: any) => student.name).join(', ') || 'Nenhum aluno nesta turma.'}</p>
          <p className="mt-2 text-sm text-muted-foreground">Acesso direto: {teachers.map((teacher: any) => teacher.name).join(', ') || 'Nenhum professor vinculado.'}</p>
          <p className="text-sm text-muted-foreground">Disciplinas: {subjects.map((subject: any) => `${subject.name} · ${teacherName(subject.teacherId)}`).join(', ') || 'Nenhuma disciplina vinculada.'}</p>
          <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(c)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta turma?')) { const r = deleteClass(c.id); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Turma excluída.'); } } }}>Excluir</Button></div>
        </Card>;
      })}</div>
      {!rows.length && <Empty text="Nenhuma turma encontrada." />}
    </section>
  );
}

function TeachersAdmin({ db, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.teachers.filter((t: any) => `${t.name} ${t.email} ${t.area}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => { const r = upsertTeacher(form); if (!r.ok) return flash('err', r.error); setForm(null); reload(); flash('ok', 'Professor salvo.'); };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Professores</h1><Button onClick={() => setForm({ name: '', email: '', area: '' })}>Novo professor</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-3"><Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="E-mail"><input className={control} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field><Field label="Área"><input className={control} value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} /></Field><div className="flex gap-2 md:col-span-3"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div></Card>}
      {!rows.length ? <Empty text="Nenhum professor encontrado." /> : rows.map((t: any) => <Card key={t.id} className="mb-3"><div className="flex justify-between gap-3"><div><h2 className="font-semibold">{t.name}</h2><p className="text-sm text-muted-foreground">{t.area} · {t.email}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(t)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir este professor?')) { const r = deleteTeacher(t.id); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Professor excluído.'); } } }}>Excluir</Button></div></div></Card>)}
    </section>
  );
}

function SubjectsAdmin({ db, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.subjects.filter((s: any) => `${s.name} ${className(s.classId)} ${teacherName(s.teacherId)}`.toLowerCase().includes(query.toLowerCase()));
  const save = () => { const r = upsertSubject(form); if (!r.ok) return flash('err', r.error); setForm(null); reload(); flash('ok', 'Disciplina salva.'); };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Disciplinas</h1><Button onClick={() => setForm({ name: '', classId: db.classes[0]?.id || '', teacherId: db.teachers[0]?.id || '' })}>Nova disciplina</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-3"><Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Turma"><select className={control} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>{db.classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Field label="Professor"><select className={control} value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>{db.teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field><div className="flex gap-2 md:col-span-3"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div></Card>}
      {!rows.length ? <Empty text="Nenhuma disciplina encontrada." /> : <div className="grid gap-3 md:grid-cols-2">{rows.map((s: any) => <Card key={s.id}><h2 className="font-semibold">{s.name}</h2><p className="text-sm text-muted-foreground">{className(s.classId)} · {teacherName(s.teacherId)}</p><div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm(s)}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir esta disciplina?')) { const r = deleteSubject(s.id); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Disciplina excluída.'); } } }}>Excluir</Button></div></Card>)}</div>}
    </section>
  );
}

function UsersAdmin({ db, session, query, setQuery, reload, flash }: any) {
  const [form, setForm] = useState<any>(null);
  const rows = db.users.filter((u: any) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(query.toLowerCase()));
  const save = async () => {
    try {
      const result = await upsertUser(form);
      if (!result.ok) return flash('err', result.error);
      setForm(null);
      reload();
      flash('ok', 'Usuário salvo.');
    } catch (error) {
      flash('err', error instanceof Error ? error.message : 'Não foi possível salvar o usuário.');
    }
  };
  return (
    <section>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Usuários</h1><Button onClick={() => setForm({ name: '', email: '', password: '', role: 'aluno', studentId: db.students[0]?.id || '', guardianId: '', teacherId: '', active: true })}>Novo usuário</Button></div>
      <SearchBox value={query} onChange={setQuery} />
      {form && <Card className="mb-4 grid gap-3 md:grid-cols-2">
        <Field label="Nome"><input className={control} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="E-mail"><input className={control} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label={form.id ? 'Nova senha (opcional)' : 'Senha inicial'}><input className={control} type="password" autoComplete="new-password" value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} />{form.id && <span className="mt-1 block text-xs text-muted-foreground">Deixe em branco para manter a senha atual.</span>}</Field>
        <Field label="Perfil"><select className={control} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="aluno">Aluno</option><option value="pais">Responsável</option><option value="professor">Professor</option><option value="admin">Admin</option></select></Field>
        {form.role === 'aluno' && <Field label="Aluno vinculado"><select className={control} value={form.studentId || ''} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{db.students.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>}
        {form.role === 'pais' && <Field label="Responsável vinculado"><select className={control} value={form.guardianId || ''} onChange={(e) => setForm({ ...form, guardianId: e.target.value })}>{db.guardians.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>}
        {form.role === 'professor' && <Field label="Professor vinculado"><select className={control} value={form.teacherId || ''} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>{db.teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>}
        <Field label="Ativo"><select className={control} value={String(form.active)} onChange={(e) => setForm({ ...form, active: e.target.value === 'true' })}><option value="true">Sim</option><option value="false">Não</option></select></Field>
        <div className="flex items-end gap-2"><Button onClick={save}>Salvar</Button><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button></div>
      </Card>}
      {!rows.length ? <Empty text="Nenhum usuário encontrado." /> : rows.map((u: any) => <Card key={u.id} className="mb-3"><div className="flex justify-between gap-3"><div><h2 className="font-semibold">{u.name}</h2><p className="text-sm text-muted-foreground">{u.email} · {u.role} · {u.active ? 'ativo' : 'aguardando aprovação'}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setForm({ ...u, password: '' })}>Editar</Button><Button size="sm" variant="danger" onClick={() => { if (confirm('Excluir este usuário?')) { const r = deleteUser(u.id, session.userId); if (!r.ok) flash('err', r.error); else { reload(); flash('ok', 'Usuário excluído.'); } } }}>Excluir</Button></div></div></Card>)}
    </section>
  );
}

void Home; void Users; void GraduationCap; void BookOpen; void ClipboardList; void MessageSquare; void UserRound;
