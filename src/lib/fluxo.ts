export const municipios = ["Catete", "Sequele", "Calumbo", "Cabiri", "Bom Jesus", "Cabo Ledo", "Quiçama"];
export const categorias = ["Falta de água", "Avaria de iluminação", "Acumulação de resíduos", "Saneamento", "Estrada danificada", "Drenagem", "Outro"];
export const seguinte: Record<string, string[]> = {
  "Aberta": ["Em validação"], "Em validação": ["Validada", "Rejeitada"], "Validada": ["Atribuída"],
  "Atribuída": ["Em execução"], "Em execução": ["Em verificação"], "Em verificação": ["Resolvida", "Em execução"],
  "Resolvida": ["Reaberta"], "Reaberta": ["Atribuída"],
};