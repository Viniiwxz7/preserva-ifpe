export type Role = 'aluno' | 'pais' | 'professor' | 'admin';

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
  studentId?: string;
  guardianId?: string;
  teacherId?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  passwordHash?: string;
  passwordSalt?: string;
  role: Role;
  studentId?: string;
  guardianId?: string;
  teacherId?: string;
  active: boolean;
}

export interface SchoolClass {
  id: string;
  name: string;
  year: string;
  shift: string;
  teacherIds: string[];
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  area: string;
}

export interface Subject {
  id: string;
  name: string;
  classId: string;
  teacherId: string;
}

export interface Guardian {
  id: string;
  name: string;
  email: string;
  phone: string;
  studentIds: string[];
}

export interface Student {
  id: string;
  name: string;
  email: string;
  enrollment: string;
  classId: string;
  guardianId?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  term: string;
  value: number;
  date: string;
}

export interface Absence {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  justified: boolean;
  note: string;
}

export interface Task {
  id: string;
  classId: string;
  subjectId: string;
  title: string;
  dueDate: string;
  description: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  audience: 'todos' | 'alunos' | 'pais';
  date: string;
}

export interface SchoolMessage {
  id: string;
  guardianId: string;
  studentId: string;
  senderUserId?: string;
  title: string;
  body: string;
  date: string;
  from: string;
}

interface Db {
  users: UserAccount[];
  classes: SchoolClass[];
  teachers: Teacher[];
  subjects: Subject[];
  guardians: Guardian[];
  students: Student[];
  grades: Grade[];
  absences: Absence[];
  tasks: Task[];
  notices: Notice[];
  messages: SchoolMessage[];
}

const KEY = 'preserva_school_db_v1';
const SESSION_KEY = 'preserva_session_v1';
const PASSWORD_ITERATIONS = 310_000;

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function seed(): Db {
  const classA = 'c-info2';
  const classB = 'c-info1';
  const t1 = 't-ana';
  const t2 = 't-carlos';
  const g1 = 'g-maria';
  const g2 = 'g-paulo';
  const s1 = 's-joao';
  const s2 = 's-ana';
  const s3 = 's-lucas';
  const sub1 = 'sub-mat';
  const sub2 = 'sub-prog';
  const sub3 = 'sub-fis';

  return {
    classes: [
      { id: classA, name: '2º Ano — Informática', year: '2026', shift: 'Manhã', teacherIds: [t1, t2] },
      { id: classB, name: '1º Ano — Informática', year: '2026', shift: 'Tarde', teacherIds: [t1] },
    ],
    teachers: [
      { id: t1, name: 'Ana Maria Souza', email: 'ana.souza@ifpe.edu.br', area: 'Matemática' },
      { id: t2, name: 'Carlos Lima', email: 'carlos.lima@ifpe.edu.br', area: 'Programação' },
    ],
    subjects: [
      { id: sub1, name: 'Matemática', classId: classA, teacherId: t1 },
      { id: sub2, name: 'Programação I', classId: classA, teacherId: t2 },
      { id: sub3, name: 'Física', classId: classB, teacherId: t1 },
    ],
    guardians: [
      { id: g1, name: 'Maria Silva Santos', email: 'pais@ifpe.edu.br', phone: '(81) 98888-1001', studentIds: [s1, s2] },
      { id: g2, name: 'Paulo Ferreira', email: 'paulo.ferreira@email.com', phone: '(81) 98888-1002', studentIds: [s3] },
    ],
    students: [
      { id: s1, name: 'João Silva Santos', email: 'aluno@ifpe.edu.br', enrollment: '20241TINFO0001', classId: classA, guardianId: g1 },
      { id: s2, name: 'Ana Silva Santos', email: 'ana.silva@ifpe.edu.br', enrollment: '20251TINFO0014', classId: classB, guardianId: g1 },
      { id: s3, name: 'Lucas Ferreira', email: 'lucas.ferreira@ifpe.edu.br', enrollment: '20241TINFO0008', classId: classA, guardianId: g2 },
    ],
    grades: [
      { id: uid(), studentId: s1, subjectId: sub1, term: '1ª unidade', value: 8.5, date: '2026-04-10' },
      { id: uid(), studentId: s1, subjectId: sub2, term: '1ª unidade', value: 9.0, date: '2026-04-12' },
      { id: uid(), studentId: s2, subjectId: sub3, term: '1ª unidade', value: 7.4, date: '2026-04-11' },
      { id: uid(), studentId: s3, subjectId: sub1, term: '1ª unidade', value: 6.8, date: '2026-04-10' },
    ],
    absences: [
      { id: uid(), studentId: s1, subjectId: sub1, date: '2026-03-18', justified: true, note: 'Atestado médico' },
      { id: uid(), studentId: s2, subjectId: sub3, date: '2026-03-20', justified: false, note: '' },
    ],
    tasks: [
      { id: uid(), classId: classA, subjectId: sub2, title: 'Lista de algoritmos', dueDate: '2026-04-28', description: 'Entregar os exercícios 1 a 8.' },
      { id: uid(), classId: classB, subjectId: sub3, title: 'Relatório de experimento', dueDate: '2026-04-30', description: 'Descrever o experimento de movimento.' },
    ],
    notices: [
      { id: uid(), title: 'Reunião de responsáveis', body: 'Reunião no auditório às 19h do dia 22/04.', audience: 'pais', date: '2026-04-15' },
      { id: uid(), title: 'Semana de provas', body: 'A 2ª unidade começa em 05/05. Tragam o material didático.', audience: 'alunos', date: '2026-04-16' },
      { id: uid(), title: 'Manutenção da biblioteca', body: 'A biblioteca fecha sexta à tarde.', audience: 'todos', date: '2026-04-17' },
    ],
    messages: [
      { id: uid(), guardianId: g1, studentId: s1, title: 'Falta justificada', body: 'O atestado de João foi registrado.', date: '2026-03-19', from: 'Coordenação de Informática' },
      { id: uid(), guardianId: g1, studentId: s2, title: 'Desempenho em Física', body: 'Ana pode reforçar os exercícios da unidade.', date: '2026-04-12', from: 'Prof. Ana Maria Souza' },
    ],
    users: [],
  };
}

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const data = seed();
      localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    }
    const parsed = JSON.parse(raw) as Db;
    if (!parsed.users || !parsed.students || !parsed.classes) {
      const data = seed();
      localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    }
    let needsSave = false;
    const retainedUsers = parsed.users.filter((user) => user.password !== '123456');
    if (retainedUsers.length !== parsed.users.length) {
      parsed.users = retainedUsers;
      needsSave = true;
    }
    parsed.classes = parsed.classes.map((schoolClass) => {
      if (Array.isArray(schoolClass.teacherIds)) return schoolClass;
      needsSave = true;
      const teacherIds = (parsed.subjects || [])
        .filter((subject) => subject.classId === schoolClass.id)
        .map((subject) => subject.teacherId);
      return { ...schoolClass, teacherIds: [...new Set(teacherIds)] };
    });
    if (needsSave) save(parsed);
    return parsed;
  } catch {
    const data = seed();
    localStorage.setItem(KEY, JSON.stringify(data));
    return data;
  }
}

function save(db: Db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function getDb() {
  return load();
}

export function resetSchoolDemo() {
  const data = seed();
  save(data);
  return data;
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Session;
    const account = load().users.find((user) => user.id === saved.userId && user.active);
    if (!account) {
      setSession(null);
      return null;
    }
    const session: Session = {
      userId: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      studentId: account.studentId,
      guardianId: account.guardianId,
      teacherId: account.teacherId,
    };
    setSession(session);
    return session;
  } catch {
    return null;
  }
}

export function setSession(session: Session | null) {
  if (!session) localStorage.removeItem(SESSION_KEY);
  else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function encodeBytes(bytes: Uint8Array) {
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
}

function decodeBytes(value: string) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

export function validatePassword(password: string) {
  if (password.length < 12) return 'Use uma senha com pelo menos 12 caracteres.';
  const categories = [/[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)];
  if (categories.filter(Boolean).length < 3) return 'Inclua pelo menos 3 tipos: maiúsculas, minúsculas, números e símbolos.';
  return '';
}

async function hashPassword(password: string) {
  if (!globalThis.crypto?.subtle) throw new Error('A proteção de senha exige um navegador atualizado em HTTPS ou localhost.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PASSWORD_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return { passwordSalt: encodeBytes(salt), passwordHash: encodeBytes(new Uint8Array(result)) };
}

async function verifyPassword(password: string, salt: string, expectedHash: string) {
  const { passwordHash } = await hashPasswordWithSalt(password, decodeBytes(salt));
  const actual = decodeBytes(passwordHash);
  const expected = decodeBytes(expectedHash);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) difference |= actual[index] ^ expected[index];
  return difference === 0;
}

async function hashPasswordWithSalt(password: string, salt: Uint8Array) {
  if (!globalThis.crypto?.subtle) throw new Error('A proteção de senha exige um navegador atualizado em HTTPS ou localhost.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PASSWORD_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return { passwordHash: encodeBytes(new Uint8Array(result)) };
}

export function hasAdminAccount() {
  return load().users.some((user) => user.role === 'admin' && user.active);
}

export async function createInitialAdmin(input: { name: string; email: string; password: string }) {
  const db = load();
  if (db.users.some((user) => user.role === 'admin' && user.active)) return { ok: false as const, error: 'A configuração inicial já foi concluída.' };
  if (!input.name.trim()) return { ok: false as const, error: 'Informe o nome.' };
  const emailError = validateEmail(input.email);
  if (emailError) return { ok: false as const, error: emailError };
  const passwordError = validatePassword(input.password);
  if (passwordError) return { ok: false as const, error: passwordError };
  const email = input.email.trim().toLowerCase();
  if (db.users.some((user) => user.email.toLowerCase() === email)) return { ok: false as const, error: 'Já existe uma conta com este e-mail.' };
  const account: UserAccount = { id: uid(), name: input.name.trim(), email, role: 'admin', active: true, ...await hashPassword(input.password) };
  db.users.push(account);
  save(db);
  const session: Session = { userId: account.id, name: account.name, email: account.email, role: account.role };
  setSession(session);
  return { ok: true as const, session };
}

export async function login(email: string, password: string, expectedRole?: Role): Promise<{ ok: true; session: Session } | { ok: false; error: string }> {
  const db = load();
  let account = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!account || (expectedRole && account.role !== expectedRole)) return { ok: false, error: 'E-mail, senha ou perfil inválidos.' };
  let passwordMatches = false;
  if (account.passwordHash && account.passwordSalt) passwordMatches = await verifyPassword(password, account.passwordSalt, account.passwordHash);
  else passwordMatches = Boolean(account.password) && account.password === password;
  if (!passwordMatches) return { ok: false, error: 'E-mail ou senha inválidos.' };
  if (!account.active) return { ok: false, error: 'Usuário inativo. Procure a coordenação.' };
  if (!account.passwordHash || !account.passwordSalt) {
    const upgraded: UserAccount = { ...account, ...await hashPassword(password) };
    delete upgraded.password;
    db.users = db.users.map((user) => user.id === account?.id ? upgraded : user);
    save(db);
    account = upgraded;
  }
  const session: Session = {
    userId: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    studentId: account.studentId,
    guardianId: account.guardianId,
    teacherId: account.teacherId,
  };
  setSession(session);
  return { ok: true, session };
}

export async function updateOwnProfile(input: {
  userId: string;
  name: string;
  email: string;
  currentPassword: string;
  newPassword?: string;
  phone?: string;
}) {
  const db = load();
  const account = db.users.find((user) => user.id === input.userId && user.active);
  if (!account) return { ok: false as const, error: 'Conta não encontrada ou inativa.' };
  if (!input.name.trim()) return { ok: false as const, error: 'Informe seu nome.' };
  const emailError = validateEmail(input.email);
  if (emailError) return { ok: false as const, error: emailError };
  if (!input.currentPassword) return { ok: false as const, error: 'Informe sua senha atual para confirmar as alterações.' };
  const currentPasswordMatches = account.passwordHash && account.passwordSalt
    ? await verifyPassword(input.currentPassword, account.passwordSalt, account.passwordHash)
    : account.password === input.currentPassword;
  if (!currentPasswordMatches) return { ok: false as const, error: 'Senha atual incorreta.' };
  if (input.newPassword) {
    const passwordError = validatePassword(input.newPassword);
    if (passwordError) return { ok: false as const, error: passwordError };
  }
  const email = input.email.trim().toLowerCase();
  if (db.users.some((user) => user.id !== account.id && user.email.toLowerCase() === email)) return { ok: false as const, error: 'Este e-mail já pertence a outra conta.' };
  if (db.students.some((student) => student.id !== account.studentId && student.email.toLowerCase() === email)) return { ok: false as const, error: 'Este e-mail já está cadastrado para outro aluno.' };
  if (db.guardians.some((guardian) => guardian.id !== account.guardianId && guardian.email.toLowerCase() === email)) return { ok: false as const, error: 'Este e-mail já está cadastrado para outro responsável.' };
  if (db.teachers.some((teacher) => teacher.id !== account.teacherId && teacher.email.toLowerCase() === email)) return { ok: false as const, error: 'Este e-mail já está cadastrado para outro professor.' };

  if (account.studentId) {
    db.students = db.students.map((student) => student.id === account.studentId ? { ...student, name: input.name.trim(), email } : student);
  }
  if (account.guardianId) {
    db.guardians = db.guardians.map((guardian) => guardian.id === account.guardianId
      ? { ...guardian, name: input.name.trim(), email, phone: input.phone?.trim() ?? guardian.phone }
      : guardian);
  }
  if (account.teacherId) {
    db.teachers = db.teachers.map((teacher) => teacher.id === account.teacherId ? { ...teacher, name: input.name.trim(), email } : teacher);
  }

  const credentials = input.newPassword
    ? await hashPassword(input.newPassword)
    : account.passwordHash && account.passwordSalt
      ? { passwordHash: account.passwordHash, passwordSalt: account.passwordSalt }
      : await hashPassword(input.currentPassword);
  const updatedAccount: UserAccount = { ...account, name: input.name.trim(), email, ...credentials };
  delete updatedAccount.password;
  db.users = db.users.map((user) => user.id === account.id ? updatedAccount : user);
  save(db);

  const session: Session = {
    userId: updatedAccount.id,
    name: updatedAccount.name,
    email: updatedAccount.email,
    role: updatedAccount.role,
    studentId: updatedAccount.studentId,
    guardianId: updatedAccount.guardianId,
    teacherId: updatedAccount.teacherId,
  };
  setSession(session);
  return { ok: true as const, session };
}

export async function registerAccount(input: { name: string; email: string; password: string; role: Role }): Promise<{ ok: true; session: Session } | { ok: true; pending: true } | { ok: false; error: string }> {
  const emailError = validateEmail(input.email);
  if (!input.name.trim()) return { ok: false, error: 'Informe o nome.' };
  if (emailError) return { ok: false, error: emailError };
  const passwordError = validatePassword(input.password);
  if (passwordError) return { ok: false, error: passwordError };
  if (input.role !== 'aluno' && input.role !== 'pais' && input.role !== 'professor') return { ok: false, error: 'Este perfil só pode ser criado pela coordenação.' };
  const db = load();
  const email = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'Já existe uma conta com este e-mail.' };
  }
  if (input.role === 'aluno' && db.students.some((student) => student.email.toLowerCase() === email)) return { ok: false, error: 'Este e-mail já está cadastrado como aluno. Peça à coordenação para criar seu acesso.' };
  if (input.role === 'pais' && db.guardians.some((guardian) => guardian.email.toLowerCase() === email)) return { ok: false, error: 'Este e-mail já está cadastrado como responsável. Peça à coordenação para criar seu acesso.' };
  const id = uid();
  let studentId: string | undefined;
  let guardianId: string | undefined;
  if (input.role === 'aluno') {
    studentId = uid();
    const classId = db.classes[0]?.id;
    if (!classId) return { ok: false, error: 'Não há turma cadastrada para vincular o aluno.' };
    db.students.push({
      id: studentId,
      name: input.name.trim(),
        email,
      enrollment: `2026${Math.floor(1000 + Math.random() * 9000)}`,
      classId,
      guardianId: '',
    });
  }
  if (input.role === 'pais') {
    guardianId = uid();
    db.guardians.push({
      id: guardianId,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: '',
      studentIds: [],
    });
  }
  db.users.push({
    id,
    name: input.name.trim(),
    email,
    role: input.role,
    studentId,
    guardianId,
    active: false,
    ...await hashPassword(input.password),
  });
  save(db);
  return { ok: true, pending: true };
}

export function validateEmail(email: string) {
  if (!email.trim()) return 'Informe o e-mail.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'E-mail inválido.';
  return '';
}

export function validateDate(value: string) {
  if (!value) return 'Informe a data.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Data inválida.';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return 'Data inválida.';
  return '';
}

export function className(id: string) {
  return load().classes.find((c) => c.id === id)?.name || 'Turma não encontrada';
}

export function subjectName(id: string) {
  return load().subjects.find((s) => s.id === id)?.name || 'Disciplina não encontrada';
}

export function teacherName(id: string) {
  return load().teachers.find((t) => t.id === id)?.name || 'Professor não encontrado';
}

export function guardianName(id: string) {
  return load().guardians.find((g) => g.id === id)?.name || 'Responsável não encontrado';
}

export function studentName(id: string) {
  return load().students.find((s) => s.id === id)?.name || 'Aluno não encontrado';
}

export function visibleStudentIds(session: Session) {
  const db = load();
  if (session.role === 'admin') return db.students.map((s) => s.id);
  if (session.role === 'aluno') return session.studentId ? [session.studentId] : [];
  if (session.role === 'professor') {
    const classIds = classIdsForTeacher(db, session.teacherId);
    return db.students.filter((student) => classIds.includes(student.classId)).map((student) => student.id);
  }
  const guardian = db.guardians.find((g) => g.id === session.guardianId);
  return guardian?.studentIds || [];
}

function classIdsForTeacher(db: Db, teacherId?: string) {
  if (!teacherId) return [];
  const directAssignments = db.classes
    .filter((schoolClass) => schoolClass.teacherIds.includes(teacherId))
    .map((schoolClass) => schoolClass.id);
  const subjectAssignments = db.subjects
    .filter((subject) => subject.teacherId === teacherId)
    .map((subject) => subject.classId);
  return [...new Set([...directAssignments, ...subjectAssignments])];
}

export function teacherClassIds(teacherId?: string) {
  return classIdsForTeacher(load(), teacherId);
}

export function upsertClass(data: Omit<SchoolClass, 'id'> & { id?: string }) {
  if (!data.name.trim() || !data.year.trim() || !data.shift.trim()) return { ok: false as const, error: 'Preencha nome, ano e turno.' };
  const db = load();
  const teacherIds = [...new Set(data.teacherIds || [])];
  if (teacherIds.some((teacherId) => !db.teachers.some((teacher) => teacher.id === teacherId))) {
    return { ok: false as const, error: 'Um dos professores selecionados não foi encontrado.' };
  }
  if (data.id) {
    db.classes = db.classes.map((c) => (c.id === data.id ? { ...c, ...data, id: c.id, teacherIds } : c));
  } else {
    db.classes.push({ id: uid(), name: data.name.trim(), year: data.year.trim(), shift: data.shift.trim(), teacherIds });
  }
  save(db);
  return { ok: true as const };
}

export function deleteClass(id: string) {
  const db = load();
  if (db.students.some((s) => s.classId === id) || db.subjects.some((s) => s.classId === id)) {
    return { ok: false as const, error: 'Não é possível excluir: há alunos ou disciplinas vinculados a esta turma.' };
  }
  db.classes = db.classes.filter((c) => c.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertTeacher(data: Omit<Teacher, 'id'> & { id?: string }) {
  const emailError = validateEmail(data.email);
  if (!data.name.trim() || !data.area.trim()) return { ok: false as const, error: 'Preencha nome e área.' };
  if (emailError) return { ok: false as const, error: emailError };
  const db = load();
  if (db.teachers.some((teacher) => teacher.email.toLowerCase() === data.email.trim().toLowerCase() && teacher.id !== data.id)) return { ok: false as const, error: 'Já existe um professor com este e-mail.' };
  if (db.users.some((user) => user.email.toLowerCase() === data.email.trim().toLowerCase() && user.teacherId !== data.id)) return { ok: false as const, error: 'Este e-mail já pertence a outra conta.' };
  if (data.id) {
    db.teachers = db.teachers.map((t) => (t.id === data.id ? { ...t, ...data, id: t.id, email: data.email.trim().toLowerCase() } : t));
    db.users = db.users.map((user) => user.teacherId === data.id ? { ...user, name: data.name.trim(), email: data.email.trim().toLowerCase() } : user);
  }
  else db.teachers.push({ id: uid(), name: data.name.trim(), email: data.email.trim().toLowerCase(), area: data.area.trim() });
  save(db);
  return { ok: true as const };
}

export function deleteTeacher(id: string) {
  const db = load();
  if (db.classes.some((schoolClass) => schoolClass.teacherIds.includes(id))) return { ok: false as const, error: 'Não é possível excluir: há turmas vinculadas a este professor.' };
  if (db.subjects.some((s) => s.teacherId === id)) return { ok: false as const, error: 'Não é possível excluir: há disciplinas vinculadas a este professor.' };
  if (db.users.some((user) => user.teacherId === id)) return { ok: false as const, error: 'Não é possível excluir: há uma conta de usuário vinculada a este professor.' };
  db.teachers = db.teachers.filter((t) => t.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertSubject(data: Omit<Subject, 'id'> & { id?: string }) {
  if (!data.name.trim() || !data.classId || !data.teacherId) return { ok: false as const, error: 'Preencha disciplina, turma e professor.' };
  const db = load();
  if (data.id) db.subjects = db.subjects.map((s) => (s.id === data.id ? { ...s, ...data, id: s.id } : s));
  else db.subjects.push({ id: uid(), name: data.name.trim(), classId: data.classId, teacherId: data.teacherId });
  save(db);
  return { ok: true as const };
}

export function deleteSubject(id: string) {
  const db = load();
  if (db.grades.some((g) => g.subjectId === id) || db.absences.some((a) => a.subjectId === id) || db.tasks.some((t) => t.subjectId === id)) {
    return { ok: false as const, error: 'Não é possível excluir: há notas, faltas ou tarefas vinculadas.' };
  }
  db.subjects = db.subjects.filter((s) => s.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertGuardian(data: Omit<Guardian, 'id' | 'studentIds'> & { id?: string; studentIds?: string[] }) {
  const emailError = validateEmail(data.email);
  if (!data.name.trim()) return { ok: false as const, error: 'Informe o nome do responsável.' };
  if (emailError) return { ok: false as const, error: emailError };
  const db = load();
  if (db.guardians.some((guardian) => guardian.email.toLowerCase() === data.email.trim().toLowerCase() && guardian.id !== data.id)) return { ok: false as const, error: 'Já existe um responsável com este e-mail.' };
  if (db.users.some((user) => user.email.toLowerCase() === data.email.trim().toLowerCase() && user.guardianId !== data.id)) return { ok: false as const, error: 'Este e-mail já pertence a outra conta.' };
  if (data.id) {
    db.guardians = db.guardians.map((g) => (g.id === data.id ? { ...g, name: data.name.trim(), email: data.email.trim().toLowerCase(), phone: data.phone.trim(), studentIds: data.studentIds || g.studentIds } : g));
    db.users = db.users.map((u) => (u.guardianId === data.id ? { ...u, name: data.name.trim(), email: data.email.trim().toLowerCase() } : u));
  } else {
    const id = uid();
    db.guardians.push({ id, name: data.name.trim(), email: data.email.trim().toLowerCase(), phone: data.phone.trim(), studentIds: data.studentIds || [] });
  }
  save(db);
  return { ok: true as const };
}

export function deleteGuardian(id: string) {
  const db = load();
  if (db.students.some((s) => s.guardianId === id)) return { ok: false as const, error: 'Não é possível excluir: há alunos vinculados a este responsável.' };
  db.guardians = db.guardians.filter((g) => g.id !== id);
  db.users = db.users.filter((u) => u.guardianId !== id);
  db.messages = db.messages.filter((m) => m.guardianId !== id);
  save(db);
  return { ok: true as const };
}

export function upsertStudent(data: Omit<Student, 'id'> & { id?: string }) {
  const emailError = validateEmail(data.email);
  if (!data.name.trim() || !data.enrollment.trim()) return { ok: false as const, error: 'Informe nome e matrícula.' };
  if (emailError) return { ok: false as const, error: emailError };
  if (!data.classId || !data.guardianId) return { ok: false as const, error: 'Vincule o aluno a uma turma e a um responsável.' };
  const db = load();
  if (db.students.some((student) => student.email.toLowerCase() === data.email.trim().toLowerCase() && student.id !== data.id)) return { ok: false as const, error: 'Já existe um aluno com este e-mail.' };
  if (db.users.some((user) => user.email.toLowerCase() === data.email.trim().toLowerCase() && user.studentId !== data.id)) return { ok: false as const, error: 'Este e-mail já pertence a outra conta.' };
  if (!db.classes.some((c) => c.id === data.classId)) return { ok: false as const, error: 'Turma inválida.' };
  if (!db.guardians.some((g) => g.id === data.guardianId)) return { ok: false as const, error: 'Responsável inválido.' };
  if (data.id) {
    const previous = db.students.find((s) => s.id === data.id);
    db.students = db.students.map((s) => (s.id === data.id ? { ...s, ...data, id: s.id, email: data.email.trim().toLowerCase() } : s));
    db.guardians = db.guardians.map((g) => ({
      ...g,
      studentIds: g.studentIds.filter((id) => id !== data.id),
    }));
    db.guardians = db.guardians.map((g) => (g.id === data.guardianId ? { ...g, studentIds: [...new Set([...g.studentIds, data.id!])] } : g));
    db.users = db.users.map((u) => (u.studentId === data.id ? { ...u, name: data.name.trim(), email: data.email.trim().toLowerCase() } : u));
    if (previous && previous.guardianId !== data.guardianId) {
      db.messages = db.messages.map((m) => (m.studentId === data.id ? { ...m, guardianId: data.guardianId } : m));
    }
  } else {
    const id = uid();
    db.students.push({ id, name: data.name.trim(), email: data.email.trim().toLowerCase(), enrollment: data.enrollment.trim(), classId: data.classId, guardianId: data.guardianId });
    db.guardians = db.guardians.map((g) => (g.id === data.guardianId ? { ...g, studentIds: [...g.studentIds, id] } : g));
  }
  save(db);
  return { ok: true as const };
}

export function deleteStudent(id: string) {
  const db = load();
  const linked = db.grades.some((g) => g.studentId === id) || db.absences.some((a) => a.studentId === id);
  if (linked) return { ok: false as const, error: 'Não é possível excluir: há notas ou faltas vinculadas. Remova esses registros antes.' };
  db.students = db.students.filter((s) => s.id !== id);
  db.guardians = db.guardians.map((g) => ({ ...g, studentIds: g.studentIds.filter((sid) => sid !== id) }));
  db.users = db.users.filter((u) => u.studentId !== id);
  db.messages = db.messages.filter((m) => m.studentId !== id);
  save(db);
  return { ok: true as const };
}

export function upsertGrade(data: Omit<Grade, 'id'> & { id?: string }) {
  if (!data.studentId || !data.subjectId || !data.term.trim()) return { ok: false as const, error: 'Preencha aluno, disciplina e unidade.' };
  const dateError = validateDate(data.date);
  if (dateError) return { ok: false as const, error: dateError };
  if (Number.isNaN(data.value) || data.value < 0 || data.value > 10) return { ok: false as const, error: 'A nota deve estar entre 0 e 10.' };
  const db = load();
  const student = db.students.find((item) => item.id === data.studentId);
  const subject = db.subjects.find((item) => item.id === data.subjectId);
  if (!student || !subject) return { ok: false as const, error: 'Aluno ou disciplina não encontrado.' };
  if (student.classId !== subject.classId) return { ok: false as const, error: 'A disciplina não pertence à turma do aluno.' };
  if (data.id) db.grades = db.grades.map((g) => (g.id === data.id ? { ...g, ...data, id: g.id } : g));
  else db.grades.push({ ...data, id: uid(), term: data.term.trim() });
  save(db);
  return { ok: true as const };
}

export function deleteGrade(id: string) {
  const db = load();
  db.grades = db.grades.filter((g) => g.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertAbsence(data: Omit<Absence, 'id'> & { id?: string }) {
  if (!data.studentId || !data.subjectId) return { ok: false as const, error: 'Selecione aluno e disciplina.' };
  const dateError = validateDate(data.date);
  if (dateError) return { ok: false as const, error: dateError };
  const db = load();
  const student = db.students.find((item) => item.id === data.studentId);
  const subject = db.subjects.find((item) => item.id === data.subjectId);
  if (!student || !subject) return { ok: false as const, error: 'Aluno ou disciplina não encontrado.' };
  if (student.classId !== subject.classId) return { ok: false as const, error: 'A disciplina não pertence à turma do aluno.' };
  if (data.id) db.absences = db.absences.map((a) => (a.id === data.id ? { ...a, ...data, id: a.id } : a));
  else db.absences.push({ ...data, id: uid(), note: data.note.trim() });
  save(db);
  return { ok: true as const };
}

export function deleteAbsence(id: string) {
  const db = load();
  db.absences = db.absences.filter((a) => a.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertTask(data: Omit<Task, 'id'> & { id?: string }) {
  if (!data.title.trim() || !data.classId || !data.subjectId) return { ok: false as const, error: 'Preencha título, turma e disciplina.' };
  const dateError = validateDate(data.dueDate);
  if (dateError) return { ok: false as const, error: dateError };
  const db = load();
  const subject = db.subjects.find((s) => s.id === data.subjectId);
  if (subject && subject.classId !== data.classId) return { ok: false as const, error: 'A disciplina não pertence à turma selecionada.' };
  if (data.id) db.tasks = db.tasks.map((t) => (t.id === data.id ? { ...t, ...data, id: t.id, title: data.title.trim() } : t));
  else db.tasks.push({ ...data, id: uid(), title: data.title.trim(), description: data.description.trim() });
  save(db);
  return { ok: true as const };
}

export function deleteTask(id: string) {
  const db = load();
  db.tasks = db.tasks.filter((t) => t.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertNotice(data: Omit<Notice, 'id'> & { id?: string }) {
  if (!data.title.trim() || !data.body.trim()) return { ok: false as const, error: 'Preencha título e texto do aviso.' };
  const dateError = validateDate(data.date);
  if (dateError) return { ok: false as const, error: dateError };
  const db = load();
  if (data.id) db.notices = db.notices.map((n) => (n.id === data.id ? { ...n, ...data, id: n.id } : n));
  else db.notices.push({ ...data, id: uid(), title: data.title.trim(), body: data.body.trim() });
  save(db);
  return { ok: true as const };
}

export function deleteNotice(id: string) {
  const db = load();
  db.notices = db.notices.filter((n) => n.id !== id);
  save(db);
  return { ok: true as const };
}

export function upsertMessage(data: Omit<SchoolMessage, 'id'> & { id?: string }) {
  if (!data.title.trim() || !data.body.trim() || !data.guardianId || !data.studentId) return { ok: false as const, error: 'Preencha responsável, aluno, título e mensagem.' };
  const dateError = validateDate(data.date);
  if (dateError) return { ok: false as const, error: dateError };
  const db = load();
  const student = db.students.find((s) => s.id === data.studentId);
  if (!student || student.guardianId !== data.guardianId) return { ok: false as const, error: 'O aluno não está vinculado a este responsável.' };
  if (data.id) db.messages = db.messages.map((m) => (m.id === data.id ? { ...m, ...data, id: m.id } : m));
  else db.messages.push({ ...data, id: uid(), title: data.title.trim(), body: data.body.trim(), from: data.from.trim() || 'Coordenação' });
  save(db);
  return { ok: true as const };
}

export function sendGuardianMessage(userId: string, data: { studentId: string; title: string; body: string; date: string }) {
  const db = load();
  const account = db.users.find((user) => user.id === userId && user.active && user.role === 'pais');
  if (!account?.guardianId) return { ok: false as const, error: 'Esta conta não possui perfil de responsável ativo.' };
  if (!data.title.trim() || !data.body.trim()) return { ok: false as const, error: 'Preencha o título e a mensagem.' };
  const dateError = validateDate(data.date);
  if (dateError) return { ok: false as const, error: dateError };
  const guardian = db.guardians.find((item) => item.id === account.guardianId);
  const student = db.students.find((item) => item.id === data.studentId && item.guardianId === account.guardianId);
  if (!guardian || !student || !guardian.studentIds.includes(student.id)) return { ok: false as const, error: 'Selecione somente um filho vinculado à sua conta.' };
  db.messages.unshift({
    id: uid(),
    guardianId: guardian.id,
    studentId: student.id,
    senderUserId: account.id,
    title: data.title.trim(),
    body: data.body.trim(),
    date: data.date,
    from: account.name,
  });
  save(db);
  return { ok: true as const };
}

export function deleteOwnGuardianMessage(userId: string, messageId: string) {
  const db = load();
  const account = db.users.find((user) => user.id === userId && user.active && user.role === 'pais');
  if (!account) return { ok: false as const, error: 'Conta de responsável não encontrada.' };
  const message = db.messages.find((item) => item.id === messageId);
  if (!message || message.senderUserId !== account.id || message.guardianId !== account.guardianId) {
    return { ok: false as const, error: 'Você só pode remover mensagens enviadas pela sua conta.' };
  }
  db.messages = db.messages.filter((item) => item.id !== messageId);
  save(db);
  return { ok: true as const };
}

export function deleteMessage(id: string) {
  const db = load();
  db.messages = db.messages.filter((m) => m.id !== id);
  save(db);
  return { ok: true as const };
}

export async function upsertUser(data: Omit<UserAccount, 'id' | 'password' | 'passwordHash' | 'passwordSalt'> & { id?: string; password?: string }) {
  const emailError = validateEmail(data.email);
  if (!data.name.trim()) return { ok: false as const, error: 'Informe o nome.' };
  if (emailError) return { ok: false as const, error: emailError };
  if (data.password) {
    const passwordError = validatePassword(data.password);
    if (passwordError) return { ok: false as const, error: passwordError };
  }
  if (data.role === 'aluno' && !data.studentId) return { ok: false as const, error: 'Vincule o usuário a um aluno.' };
  if (data.role === 'pais' && !data.guardianId) return { ok: false as const, error: 'Vincule o usuário a um responsável.' };
  if (data.role === 'professor' && !data.teacherId) return { ok: false as const, error: 'Vincule o usuário a um professor.' };
  const db = load();
  const existing = db.users.find((user) => user.id === data.id);
  if (!existing && !data.password) return { ok: false as const, error: 'Defina uma senha para a nova conta.' };
  if (data.role === 'aluno' && !db.students.some((student) => student.id === data.studentId)) return { ok: false as const, error: 'Aluno vinculado não encontrado.' };
  if (data.role === 'pais' && !db.guardians.some((guardian) => guardian.id === data.guardianId)) return { ok: false as const, error: 'Responsável vinculado não encontrado.' };
  if (data.role === 'professor' && !db.teachers.some((teacher) => teacher.id === data.teacherId)) return { ok: false as const, error: 'Professor vinculado não encontrado.' };
  const duplicate = db.users.find((u) => u.email.toLowerCase() === data.email.trim().toLowerCase() && u.id !== data.id);
  if (duplicate) return { ok: false as const, error: 'Já existe um usuário com este e-mail.' };
  const credentials = data.password
    ? await hashPassword(data.password)
    : existing?.passwordHash && existing.passwordSalt
      ? { passwordHash: existing.passwordHash, passwordSalt: existing.passwordSalt }
      : existing?.password
        ? await hashPassword(existing.password)
        : null;
  if (!credentials) return { ok: false as const, error: 'Não foi possível preservar as credenciais desta conta.' };
  const account: UserAccount = {
    ...existing,
    ...data,
    id: existing?.id || uid(),
    email: data.email.trim().toLowerCase(),
    name: data.name.trim(),
    studentId: data.role === 'aluno' ? data.studentId : undefined,
    guardianId: data.role === 'pais' ? data.guardianId : undefined,
    teacherId: data.role === 'professor' ? data.teacherId : undefined,
    ...credentials,
  };
  delete account.password;
  if (existing) db.users = db.users.map((user) => user.id === existing.id ? account : user);
  else db.users.push(account);
  save(db);
  return { ok: true as const };
}

export function deleteUser(id: string, currentUserId: string) {
  if (id === currentUserId) return { ok: false as const, error: 'Você não pode excluir a própria conta enquanto estiver logado.' };
  const db = load();
  const user = db.users.find((u) => u.id === id);
  if (!user) return { ok: false as const, error: 'Usuário não encontrado.' };
  if (user.role === 'admin' && db.users.filter((u) => u.role === 'admin').length <= 1) {
    return { ok: false as const, error: 'Não é possível excluir o único administrador.' };
  }
  db.users = db.users.filter((u) => u.id !== id);
  save(db);
  return { ok: true as const };
}
