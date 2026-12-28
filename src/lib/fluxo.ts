export const municipios = ["Catete", "Sequele", "Calumbo", "Cabiri", "Bom Jesus", "Cabo Ledo", "Quiçama"];
export const categorias = ["Falta de água", "Avaria de iluminação", "Acumulação de resíduos", "Saneamento", "Estrada danificada", "Drenagem", "Outro"];
export const prazos: Record<string, number> = { "Crítica": 1, "Alta": 3, "Média": 7, "Baixa": 15 };
export const fechados = ["Resolvida", "Rejeitada"];
export const seguinte: Record<string, string[]> = {
  "Aberta": ["Em validação"], "Em validação": ["Validada", "Rejeitada"], "Validada": ["Atribuída"],
  "Atribuída": ["Em execução"], "Em execução": ["Em verificação", "Suspensa"], "Suspensa": ["Em execução"],
  "Em verificação": ["Resolvida", "Em execução"], "Resolvida": ["Reaberta"], "Reaberta": ["Atribuída"],
  // ANCORA:fluxo
};