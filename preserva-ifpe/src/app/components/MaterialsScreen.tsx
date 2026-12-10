import { motion } from 'motion/react';
import { BookOpen, Calendar, AlertCircle, CheckCircle, QrCode, Package, Plus, Pencil, Trash2, X, BookMarked } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { useState } from 'react';
import { getDb, visibleStudentIds, type Session } from '../lib/schoolDb';
import { deleteStudentMaterial, getStudentMaterials, saveStudentMaterial, type StudentMaterial } from '../lib/storage';

interface Subject {
  id: number;
  name: string;
  icon: string;
  color: string;
}

const subjects: Subject[] = [
  { id: 1, name: 'Matemática', icon: '📐', color: 'from-blue-500 to-blue-600' },
  { id: 2, name: 'Física', icon: '⚛️', color: 'from-purple-500 to-purple-600' },
  { id: 3, name: 'Química', icon: '🧪', color: 'from-green-500 to-green-600' },
  { id: 4, name: 'Biologia', icon: '🧬', color: 'from-emerald-500 to-emerald-600' },
  { id: 5, name: 'História', icon: '📜', color: 'from-amber-500 to-amber-600' },
  { id: 6, name: 'Geografia', icon: '🌍', color: 'from-teal-500 to-teal-600' },
  { id: 7, name: 'Português', icon: '📚', color: 'from-red-500 to-red-600' },
  { id: 8, name: 'Inglês', icon: '🌐', color: 'from-indigo-500 to-indigo-600' },
  { id: 9, name: 'Informática', icon: '💻', color: 'from-cyan-500 to-cyan-600' },
  { id: 10, name: 'Filosofia', icon: '🤔', color: 'from-pink-500 to-pink-600' },
];

const emptyBookForm = { title: '', borrowDate: '', dueDate: '', studentId: '', subjectId: 1 };

function daysUntil(date: string) {
  const dueDate = new Date(`${date}T23:59:59`);
  return Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function displayDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR');
}

export function MaterialsScreen({ session }: { session?: Session }) {
  const students = getDb().students;
  const permittedStudentIds = session ? visibleStudentIds(session) : [];
  const visibleBooks = getStudentMaterials().filter((book) => permittedStudentIds.includes(book.studentId));
  const [books, setBooks] = useState<StudentMaterial[]>(visibleBooks);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [newBook, setNewBook] = useState(emptyBookForm);
  const canManage = session?.role === 'admin';
  const permittedBooks = books.filter((book) => permittedStudentIds.includes(book.studentId));
  const refreshBooks = () => setBooks(getStudentMaterials());

  const getTotalBooks = () => {
    return permittedBooks.length;
  };

  const handleSaveBook = () => {
    if (!selectedSubject || !newBook.title.trim() || !newBook.borrowDate || !newBook.dueDate || !newBook.studentId) {
      alert('Preencha título, estudante e as duas datas.');
      return;
    }
    if (new Date(newBook.dueDate) < new Date(newBook.borrowDate)) {
      alert('A devolução não pode ser anterior ao empréstimo.');
      return;
    }
    const oldBook = books.find((book) => book.id === editingBookId);
    saveStudentMaterial({
      id: editingBookId || undefined,
      studentId: newBook.studentId,
      subjectId: selectedSubject.id,
      title: newBook.title.trim(),
      code: oldBook?.code || `${selectedSubject.name.slice(0, 3).toUpperCase()}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      borrowDate: newBook.borrowDate,
      dueDate: newBook.dueDate,
    });
    refreshBooks();
    setNewBook(emptyBookForm);
    setEditingBookId(null);
    setShowAddModal(false);
    setSelectedSubject(null);
  };

  const handleRemoveBook = (bookId: string) => {
    if (canManage && confirm('Tem certeza que deseja remover este material?')) {
      deleteStudentMaterial(bookId);
      refreshBooks();
    }
  };

  const openAddModal = (subject: Subject) => {
    setEditingBookId(null);
    setNewBook({ ...emptyBookForm, subjectId: subject.id, studentId: students[0]?.id || '' });
    setSelectedSubject(subject);
    setShowAddModal(true);
  };

  const openEditModal = (book: StudentMaterial) => {
    setEditingBookId(book.id);
    setNewBook({ title: book.title, borrowDate: book.borrowDate, dueDate: book.dueDate, studentId: book.studentId, subjectId: book.subjectId });
    setSelectedSubject(subjects.find((subject) => subject.id === book.subjectId) || subjects[0]);
    setShowAddModal(true);
  };

  return (
    <div className="pb-20 md:pb-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-secondary p-6 md:p-8 rounded-b-3xl shadow-lg mb-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-2xl md:text-3xl mb-2">
                Meus Materiais
              </h2>
              <p className="text-white/90 text-sm">
                {getTotalBooks() === 0 ? 'Nenhum material ativo' : `${getTotalBooks()} ${getTotalBooks() === 1 ? 'empréstimo ativo' : 'empréstimos ativos'}`}
              </p>
            </div>
            <Package className="w-12 h-12 md:w-16 md:h-16 text-white/30" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-6">
        {/* Subjects List */}
        {subjects.map((subject, index) => {
          const subjectBooks = permittedBooks.filter((book) => book.subjectId === subject.id);
          return (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${subject.color} rounded-xl flex items-center justify-center text-2xl shadow-lg`}>
                  {subject.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{subject.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {subjectBooks.length} {subjectBooks.length === 1 ? 'livro' : 'livros'}
                  </p>
                </div>
                {canManage && <Button
                  variant="primary"
                  size="sm"
                  onClick={() => openAddModal(subject)}
                  disabled={students.length === 0}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar
                </Button>}
              </div>

              {/* Books in this subject */}
              {subjectBooks.length > 0 && (
                <div className="space-y-3 mt-4 pt-4 border-t border-border">
                  {subjectBooks.map((book) => {
                    const daysLeft = daysUntil(book.dueDate);
                    const status = daysLeft < 0 ? 'Atrasado' : daysLeft <= 3 ? 'Atenção' : 'Bom';
                    const student = students.find((item) => item.id === book.studentId);
                    return (
                    <div
                      key={book.id}
                      className="bg-accent/50 dark:bg-accent/20 rounded-lg p-4"
                    >
                      <div className="flex gap-3">
                        <div className="flex-shrink-0">
                          <div className="w-14 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center">
                            <BookMarked className="w-7 h-7 text-primary" />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold mb-1 truncate">{book.title}</h4>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <QrCode className="w-3 h-3" />
                                {book.code}
                              </p>
                              {session?.role !== 'aluno' && <p className="mt-1 text-xs text-muted-foreground">Aluno: {student?.name || 'Cadastro não encontrado'}</p>}
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              <Badge
                                variant={
                                  status === 'Bom' ? 'success' :
                                  status === 'Atenção' ? 'warning' : 'destructive'
                                }
                              >
                                {status}
                              </Badge>
                              {canManage && <>
                                <button onClick={() => openEditModal(book)} className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors" aria-label="Editar material">
                                  <Pencil className="w-4 h-4 text-primary" />
                                </button>
                                <button onClick={() => handleRemoveBook(book.id)} className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors" aria-label="Remover material">
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </button>
                              </>}
                            </div>
                          </div>

                          <div className="space-y-1 mb-2">
                            <div className="flex items-center gap-2 text-xs">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              <span className="text-muted-foreground">Empréstimo:</span>
                              <span className="font-medium">{displayDate(book.borrowDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              <span className="text-muted-foreground">Devolução:</span>
                              <span className={`font-medium ${
                                daysLeft <= 3 ? 'text-destructive' : ''
                              }`}>
                                {displayDate(book.dueDate)}
                              </span>
                            </div>
                          </div>

                          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                            daysLeft < 0
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : daysLeft <= 3
                              ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                          }`}>
                            {daysLeft < 0 ? (
                              <>
                                <AlertCircle className="w-3 h-3" />
                                <span>Atrasado!</span>
                              </>
                            ) : daysLeft <= 3 ? (
                              <>
                                <AlertCircle className="w-3 h-3" />
                                <span>Apenas {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3" />
                                <span>{daysLeft} dias restantes</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
              </Card>
            </motion.div>
          );
        })}

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="bg-accent border-primary/20">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold mb-1">Dica de Preservação</h4>
                <p className="text-sm text-muted-foreground">
                  Mantenha os livros em local seco e arejado. Evite dobrar páginas e use marcadores de página adequados.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Add Book Modal */}
      {canManage && showAddModal && selectedSubject && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <div className={`bg-gradient-to-br ${selectedSubject.color} p-6 rounded-t-2xl`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-2xl">
                    {selectedSubject.icon}
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-xl">{editingBookId ? 'Editar material' : 'Adicionar livro'}</h3>
                    <p className="text-white/90 text-sm">{selectedSubject.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setSelectedSubject(null);
                    setNewBook(emptyBookForm);
                    setEditingBookId(null);
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Aluno</label>
                <select value={newBook.studentId} onChange={(e) => setNewBook({ ...newBook, studentId: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                  {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Título do Livro
                </label>
                <input
                  type="text"
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  placeholder="Ex: Cálculo Volume 1"
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Data de Empréstimo
                </label>
                <input
                  type="date"
                  value={newBook.borrowDate}
                  onChange={(e) => setNewBook({ ...newBook, borrowDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Data de Devolução
                </label>
                <input
                  type="date"
                  value={newBook.dueDate}
                  onChange={(e) => setNewBook({ ...newBook, dueDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="bg-accent/50 dark:bg-accent/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">
                  <strong>Importante:</strong> Certifique-se de devolver o livro na data estipulada para evitar perda de pontos e penalidades.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddModal(false);
                    setSelectedSubject(null);
                    setNewBook(emptyBookForm);
                    setEditingBookId(null);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveBook}
                  className="flex-1"
                >
                  {editingBookId ? 'Salvar alterações' : 'Adicionar livro'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}