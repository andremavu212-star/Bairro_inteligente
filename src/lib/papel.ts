export type Papel = "admin" | "governo" | "municipal";
export const nomes: Record<Papel, string> = { admin: "Admin", governo: "Governo Provincial", municipal: "Administração Municipal" };
export const papel = (u: { municipio: string | null; perfil: string }): Papel =>
  u.municipio ? "municipal" : u.perfil === "Administrador" ? "admin" : "governo";
// ANCORA:paginas-por-perfil
export const paginas: Record<"admin" | "governo", string[]> = {
  admin: ["/auditoria", "/conta", "/utilizadores", "/actividade"],
  governo: ["/auditoria", "/conta", "/", "/mapa", "/mapa-pedidos", "/indicadores", "/desempenho", "/relatorios", "/relatorio-mensal", "/alertas", "/actividade", "/territorio", "/infraestruturas", "/obras", "/riscos", "/avisos"],
};
export const podeAbrir = (p: Papel, rota: string) =>
  p === "municipal" ? rota !== "/utilizadores" : paginas[p].some((r) => rota === r || (r !== "/" && rota.startsWith(r + "/")));