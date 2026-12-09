import z from "zod";

export const createEvaluationSchema = z.object({
  enseignement_id: z.string().min(1, "Veuillez selectionner un enseignement."),
  periode: z.string().min(1, "Veuillez selectionner la période académique"),
  type: z.string().min(1, "Veuillez selectionner le type d'évaluation"),
  titre: z.string().min(3, "Titre trop court"),
  date: z.string().min(1, "Veuillez selectionner la date d'evaluation"),
  coefficient: z.number().min(1, "Veuillez saisir le coefficient"),
  note_maximale: z
    .number()
    .refine(
      // Retour typé `boolean` : sans cela TS en fait un prédicat de type (10 | 20) qui casse le resolver
      (valeur: number): boolean => valeur === 10 || valeur === 20,
      "La note maximale doit être 10 ou 20"),
});

export type createEvaluationData = z.infer<typeof createEvaluationSchema>;