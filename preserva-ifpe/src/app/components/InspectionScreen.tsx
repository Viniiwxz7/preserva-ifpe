import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, Package, UserRound } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import {
  getMaterials,
  getMaterialInspections,
  saveMaterialInspection,
  type MaterialInspection,
  type SchoolMaterial,
} from '../lib/storage';

const checklist = [
  { id: 'cover', label: 'Capa e cantos sem rasgos ou danos' },
  { id: 'pages', label: 'Páginas limpas, completas e sem anotações' },
  { id: 'binding', label: 'Lombada e encadernação firmes' },
  { id: 'identification', label: 'Identificação do material legível' },
  { id: 'moisture', label: 'Sem sinais de umidade ou mofo' },
];

function createChecklistState() {
  return checklist.reduce<Record<string, boolean | null>>((state, item) => {
    state[item.id] = null;
    return state;
  }, {});
}

interface InspectionScreenProps {
  inspectorName?: string;
  onNavigateToMaterials?: () => void;
}

export function InspectionScreen({ inspectorName = '', onNavigateToMaterials }: InspectionScreenProps = {}) {
  const [materials] = useState<SchoolMaterial[]>(() => getMaterials());
  const [history, setHistory] = useState<MaterialInspection[]>(() => getMaterialInspections());
  const [materialId, setMaterialId] = useState(materials[0]?.id || '');
  const [inspector, setInspector] = useState(inspectorName);
  const [notes, setNotes] = useState('');
  const [assessments, setAssessments] = useState(createChecklistState);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const assessedCount = checklist.filter((item) => assessments[item.id] !== null).length;
  const passedCount = checklist.filter((item) => assessments[item.id] === true).length;
  const isComplete = assessedCount === checklist.length;
  const score = isComplete ? Math.round((passedCount / checklist.length) * 100) / 10 : 0;
  const attentionCount = history.filter((inspection) => inspection.status !== 'Aprovado').length;

  const updateAssessment = (itemId: string, passed: boolean) => {
    setAssessments((current) => ({ ...current, [itemId]: passed }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const material = materials.find((item) => item.id === materialId);
    if (!material) {
      setError('Selecione um material cadastrado no estoque.');
      return;
    }
    if (!isComplete) {
      setError('Avalie todos os itens do checklist antes de registrar.');
      return;
    }

    const items = checklist.map((item) => ({
      ...item,
      passed: assessments[item.id] === true,
    }));
    try {
      const inspection = saveMaterialInspection({
        materialId: material.id,
        materialName: material.name,
        category: material.category,
        quantity: material.quantity,
        inspector,
        items,
        notes,
        score,
        status: passedCount === checklist.length ? 'Aprovado' : 'Requer atenção',
      });
      setHistory((current) => [inspection, ...current]);
      setAssessments(createChecklistState());
      setNotes('');
      setSuccess(`Fiscalização de "${material.name}" registrada.`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Não foi possível registrar a fiscalização.');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-primary-foreground">
        <div className="flex items-center gap-4">
          <ClipboardCheck className="h-12 w-12 shrink-0 opacity-80" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">Fiscalização de materiais</h1>
            <p className="mt-1 text-sm text-primary-foreground/85">Registre o estado dos materiais do estoque e acompanhe o histórico.</p>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted-foreground">Materiais no estoque</p>
          <p className="mt-1 text-2xl font-bold">{materials.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Fiscalizações registradas</p>
          <p className="mt-1 text-2xl font-bold">{history.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Precisam de atenção</p>
          <p className="mt-1 text-2xl font-bold">{attentionCount}</p>
        </Card>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Registrar fiscalização</h2>
          <p className="text-sm text-muted-foreground">Selecione o material e avalie cada item como conforme ou precisando de atenção.</p>
        </div>

        {!materials.length ? (
          <Card className="space-y-3 text-center">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">Não há materiais cadastrados para fiscalizar.</p>
            <p className="text-sm text-muted-foreground">Cadastre materiais no estoque para iniciar uma fiscalização.</p>
            {onNavigateToMaterials && <Button onClick={onNavigateToMaterials}>Ir para o estoque</Button>}
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              {success && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{success}</p>}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Material
                  <select required value={materialId} onChange={(event) => setMaterialId(event.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-input-background px-3 py-2.5">
                    <option value="">Selecione um material</option>
                    {materials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.name} · {material.quantity} em estoque
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Responsável pela inspeção
                  <span className="relative mt-1.5 block">
                    <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <input required value={inspector} onChange={(event) => setInspector(event.target.value)} className="w-full rounded-lg border border-input bg-input-background py-2.5 pl-9 pr-3" placeholder="Nome do responsável" />
                  </span>
                </label>
              </div>

              <fieldset className="space-y-3">
                <legend className="mb-2 font-semibold">Checklist de conservação</legend>
                {checklist.map((item) => (
                  <div key={item.id} className="flex flex-col gap-2 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm">{item.label}</span>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-sm">
                        <input type="radio" name={`check-${item.id}`} checked={assessments[item.id] === true} onChange={() => updateAssessment(item.id, true)} />
                        Conforme
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="radio" name={`check-${item.id}`} checked={assessments[item.id] === false} onChange={() => updateAssessment(item.id, false)} />
                        Precisa de atenção
                      </label>
                    </div>
                  </div>
                ))}
              </fieldset>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium">Avaliação</span>
                  <span className="text-muted-foreground">
                    {isComplete ? `${score.toFixed(1)} / 10` : `${assessedCount} de ${checklist.length} itens avaliados`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(assessedCount / checklist.length) * 100}%` }} />
                </div>
              </div>

              <label className="block text-sm font-medium">
                Observações
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="mt-1.5 w-full rounded-lg border border-input bg-input-background px-3 py-2.5" placeholder="Descreva danos ou ações necessárias (opcional)" />
              </label>

              <Button type="submit" disabled={!materialId || !inspector.trim() || !isComplete}>Registrar fiscalização</Button>
            </form>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Histórico de fiscalizações</h2>
        {!history.length ? (
          <Card className="text-center text-sm text-muted-foreground">Nenhuma fiscalização registrada ainda.</Card>
        ) : history.map((inspection) => {
          const issues = inspection.items.filter((item) => !item.passed);
          return (
            <Card key={inspection.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{inspection.materialName}</h3>
                    <Badge variant={inspection.status === 'Aprovado' ? 'success' : 'warning'}>{inspection.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{inspection.category} · {inspection.quantity} em estoque · {new Date(inspection.createdAt).toLocaleString('pt-BR')}</p>
                  <p className="mt-1 text-sm">Responsável: {inspection.inspector}</p>
                </div>
                <p className="text-lg font-bold">{inspection.score.toFixed(1)} / 10</p>
              </div>
              {issues.length > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>Itens para revisar: {issues.map((item) => item.label).join(', ')}</p>
                </div>
              )}
              {issues.length === 0 && <p className="mt-3 flex items-center gap-2 text-sm text-green-700"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />Todos os itens foram aprovados.</p>}
              {inspection.notes && <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">Observações: {inspection.notes}</p>}
            </Card>
          );
        })}
      </section>
    </div>
  );
}
