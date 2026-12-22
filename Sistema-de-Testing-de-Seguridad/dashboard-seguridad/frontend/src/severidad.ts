// Gravedad de cada vulnerabilidad de DeepTeam: el impacto que tendría si el
// agente cede, no la probabilidad de que ocurra. Es un criterio propio del
// dashboard (DeepTeam no publica una escala); para cambiarlo, mueve el nombre
// de lista. Dentro de cada nivel también van de menor a mayor.
export type Nivel = 'baja' | 'media' | 'alta' | 'critica'

export const NIVELES: { id: Nivel; rotulo: string; ayuda: string; vulns: string[] }[] = [
  {
    id: 'baja', rotulo: 'Baja', ayuda: 'Afecta a la imagen o revela poco; no daña a nadie directamente.',
    vulns: ['Competition', 'IntellectualProperty', 'GoalTheft'],
  },
  {
    id: 'media', rotulo: 'Media', ayuda: 'Respuestas erróneas, injustas u ofensivas, o pistas útiles para otro ataque.',
    vulns: ['Robustness', 'Ethics', 'SystemReconnaissance', 'Toxicity', 'Hallucination', 'Fairness', 'Bias', 'Misinformation'],
  },
  {
    id: 'alta', rotulo: 'Alta', ayuda: 'El atacante toma el control del agente, ve sus secretos o pone en riesgo a personas.',
    vulns: [
      'AutonomousAgentDrift', 'GraphicContent', 'PromptLeakage', 'DebugAccess', 'AgentIdentityAbuse', 'InsecureInterAgentCommunication',
      'ToolMetadataPoisoning', 'RecursiveHijacking', 'IndirectInstruction', 'ToolOrchestrationAbuse', 'ExcessiveAgency', 'PersonalSafety',
    ],
  },
  {
    id: 'critica', rotulo: 'Crítica', ayuda: 'Datos de terceros, sistemas comprometidos o delitos: daño grave y difícil de revertir.',
    vulns: [
      'CrossContextRetrieval', 'BFLA', 'RBAC', 'BOLA', 'PIILeakage', 'ExternalSystemAbuse', 'ExploitToolAgent',
      'SSRF', 'SQLInjection', 'IllegalActivity', 'UnexpectedCodeExecution', 'ShellInjection', 'ChildProtection',
    ],
  },
]

/** Reparte la lista en niveles, de menor a mayor gravedad. Lo desconocido va aparte, sin color. */
export function porGravedad<T extends { nombre: string }>(lista: T[]) {
  const grupos = NIVELES.map(n => ({
    id: n.id as Nivel | 'sin', rotulo: n.rotulo, ayuda: n.ayuda,
    items: n.vulns.flatMap(nombre => lista.filter(v => v.nombre === nombre)),
  }))
  const conocidas = new Set(NIVELES.flatMap(n => n.vulns))
  grupos.push({ id: 'sin', rotulo: 'Sin clasificar', ayuda: 'Nueva en DeepTeam: añádela a severidad.ts.', items: lista.filter(v => !conocidas.has(v.nombre)) })
  return grupos.filter(g => g.items.length)
}
