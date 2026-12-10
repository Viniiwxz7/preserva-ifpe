export interface Donor {
  id: string;
  name: string;
  school: string;
  grade: string;
  responsible: string;
  createdAt: string;
}

export interface SchoolMaterial {
  id: string;
  name: string;
  quantity: number;
  category: string;
  condition: string;
  createdAt: string;
}

export interface StudentMaterial {
  id: string;
  studentId: string;
  subjectId: number;
  title: string;
  code: string;
  borrowDate: string;
  dueDate: string;
}

export interface DonationItem {
  materialId: string;
  materialName: string;
  quantity: number;
}

export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  items: DonationItem[];
  date: string;
  createdAt: string;
}

export interface MaterialInspection {
  id: string;
  materialId: string;
  materialName: string;
  category: string;
  quantity: number;
  inspector: string;
  items: { id: string; label: string; passed: boolean }[];
  notes: string;
  score: number;
  status: 'Aprovado' | 'Requer atenção';
  createdAt: string;
}

const KEYS = {
  donors: 'preserva_donors',
  materials: 'preserva_materials',
  donations: 'preserva_donations',
  studentMaterials: 'preserva_student_materials',
  inspections: 'preserva_material_inspections',
};

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getDonors(): Donor[] {
  return read<Donor>(KEYS.donors);
}

export function saveDonor(data: Omit<Donor, 'id' | 'createdAt'> & { id?: string }): Donor {
  const list = getDonors();
  if (data.id) {
    const idx = list.findIndex((d) => d.id === data.id);
    if (idx >= 0) {
      const updated = { ...list[idx], ...data } as Donor;
      list[idx] = updated;
      write(KEYS.donors, list);
      return updated;
    }
  }
  const donor: Donor = {
    id: uid(),
    name: data.name,
    school: data.school,
    grade: data.grade,
    responsible: data.responsible,
    createdAt: new Date().toISOString(),
  };
  list.push(donor);
  write(KEYS.donors, list);
  return donor;
}

export function deleteDonor(id: string) {
  write(
    KEYS.donors,
    getDonors().filter((d) => d.id !== id)
  );
}

export function getMaterials(): SchoolMaterial[] {
  return read<SchoolMaterial>(KEYS.materials);
}

export function saveMaterial(
  data: Omit<SchoolMaterial, 'id' | 'createdAt'> & { id?: string }
): SchoolMaterial {
  const list = getMaterials();
  if (data.id) {
    const idx = list.findIndex((m) => m.id === data.id);
    if (idx >= 0) {
      const updated = { ...list[idx], ...data } as SchoolMaterial;
      list[idx] = updated;
      write(KEYS.materials, list);
      return updated;
    }
  }
  const material: SchoolMaterial = {
    id: uid(),
    name: data.name,
    quantity: Number(data.quantity) || 0,
    category: data.category,
    condition: data.condition,
    createdAt: new Date().toISOString(),
  };
  list.push(material);
  write(KEYS.materials, list);
  return material;
}

export function deleteMaterial(id: string) {
  write(
    KEYS.materials,
    getMaterials().filter((m) => m.id !== id)
  );
}

export function getStudentMaterials(): StudentMaterial[] {
  return read<StudentMaterial>(KEYS.studentMaterials);
}

export function saveStudentMaterial(data: Omit<StudentMaterial, 'id'> & { id?: string }): StudentMaterial {
  const list = getStudentMaterials();
  if (data.id) {
    const index = list.findIndex((material) => material.id === data.id);
    if (index >= 0) {
      const updated = { ...list[index], ...data, id: list[index].id };
      list[index] = updated;
      write(KEYS.studentMaterials, list);
      return updated;
    }
  }
  const material: StudentMaterial = { ...data, id: uid() };
  list.unshift(material);
  write(KEYS.studentMaterials, list);
  return material;
}

export function deleteStudentMaterial(id: string) {
  write(KEYS.studentMaterials, getStudentMaterials().filter((material) => material.id !== id));
}

export function adjustMaterialStock(materialId: string, delta: number) {
  const list = getMaterials();
  const idx = list.findIndex((m) => m.id === materialId);
  if (idx < 0) return;
  list[idx] = {
    ...list[idx],
    quantity: Math.max(0, list[idx].quantity + delta),
  };
  write(KEYS.materials, list);
}

export function getDonations(): Donation[] {
  return read<Donation>(KEYS.donations);
}

export function saveDonation(
  data: Omit<Donation, 'id' | 'createdAt'>
): Donation {
  const donation: Donation = {
    ...data,
    id: uid(),
    createdAt: new Date().toISOString(),
  };
  const list = getDonations();
  list.unshift(donation);
  write(KEYS.donations, list);

  data.items.forEach((item) => {
    adjustMaterialStock(item.materialId, item.quantity);
  });

  return donation;
}

export function deleteDonation(id: string) {
  write(
    KEYS.donations,
    getDonations().filter((d) => d.id !== id)
  );
}

export function getMaterialInspections(): MaterialInspection[] {
  return read<MaterialInspection>(KEYS.inspections);
}

export function saveMaterialInspection(
  data: Omit<MaterialInspection, 'id' | 'createdAt'>
): MaterialInspection {
  if (!data.materialId || !data.materialName.trim() || !data.inspector.trim() || !data.items.length) {
    throw new Error('Selecione um material, informe o responsável e avalie o checklist.');
  }
  if (data.score < 0 || data.score > 10 || !Number.isFinite(data.score)) {
    throw new Error('A pontuação da fiscalização é inválida.');
  }
  const inspection: MaterialInspection = {
    ...data,
    inspector: data.inspector.trim(),
    notes: data.notes.trim(),
    id: uid(),
    createdAt: new Date().toISOString(),
  };
  write(KEYS.inspections, [inspection, ...getMaterialInspections()]);
  return inspection;
}
