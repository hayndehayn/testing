import { z } from 'zod';

const checkboxOptionSchema = z.object({
	text: z.string().min(1, 'Option text is required'),
	isCorrect: z.boolean(),
});

const questionSchema = z
	.object({
		type: z.enum(['BOOLEAN', 'INPUT', 'CHECKBOX']),
		prompt: z.string().min(1, 'Question prompt is required'),
		booleanAnswer: z.boolean().optional(),
		inputAnswer: z.string().optional(),
		options: z.array(checkboxOptionSchema).optional(),
	})
	.superRefine((value, ctx) => {
		if (value.type === 'BOOLEAN' && typeof value.booleanAnswer !== 'boolean') {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: 'Boolean questions require a true/false answer.',
				path: ['booleanAnswer'],
			});
		}

		if (value.type === 'INPUT') {
			if (!value.inputAnswer || value.inputAnswer.trim().length === 0) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: 'Input questions require a short text answer.',
					path: ['inputAnswer'],
				});
			}
		}

		if (value.type === 'CHECKBOX') {
			const options = value.options ?? [];
			const validOptions = options.filter((option) => option.text.trim().length > 0);
			const hasCorrect = validOptions.some((option) => option.isCorrect);

			if (validOptions.length < 2) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: 'Checkbox questions need at least two options.',
					path: ['options'],
				});
			}

			if (!hasCorrect) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: 'Checkbox questions need at least one correct option.',
					path: ['options'],
				});
			}
		}
	});

export const quizCreateSchema = z.object({
	title: z.string().min(1, 'Quiz title is required'),
	questions: z.array(questionSchema).min(1, 'At least one question is required'),
});

export type QuizCreateInput = z.infer<typeof quizCreateSchema>;
