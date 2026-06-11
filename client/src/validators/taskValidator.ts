import { z } from "zod";

export const taskFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  attachment: z
    .any()
    .transform((value) => {
      if (value instanceof FileList) return value.item(0);
      return value;
    })
    .optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
