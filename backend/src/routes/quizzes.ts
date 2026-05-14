import { Router } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../lib/prisma';
import { quizCreateSchema } from '../validation/quizzes';

const router = Router();

router.post('/', async (req, res) => {
	const parsed = quizCreateSchema.safeParse(req.body);

	if (!parsed.success) {
		return res.status(400).json({
			error: 'Invalid payload',
			details: parsed.error.flatten(),
		});
	}

	try {
		const { title, questions } = parsed.data;

		const created = await prisma.quiz.create({
			data: {
				title,
				questions: {
					create: questions.map((question, index) => ({
						prompt: question.prompt,
						type: question.type,
						booleanAnswer: question.type === 'BOOLEAN' ? question.booleanAnswer : null,
						inputAnswer: question.type === 'INPUT' ? question.inputAnswer : null,
						orderIndex: index,
						options:
							question.type === 'CHECKBOX'
								? {
									create: (question.options ?? []).map((option, optionIndex) => ({
										text: option.text,
										isCorrect: option.isCorrect,
										orderIndex: optionIndex,
									})),
								}
								: undefined,
					})),
				},
			},
			include: {
				questions: {
					orderBy: { orderIndex: 'asc' },
					include: { options: { orderBy: { orderIndex: 'asc' } } },
				},
			},
		});

		return res.status(201).json(created);
	} catch (error) {
		console.error(error);
		return res.status(500).json({ error: 'Failed to create quiz' });
	}
});

router.get('/', async (_req, res) => {
	try {
		const quizzes = await prisma.quiz.findMany({
			select: {
				id: true,
				title: true,
				_count: { select: { questions: true } },
			},
			orderBy: { createdAt: 'desc' },
		});

		return res.json(
			quizzes.map((quiz) => ({
				id: quiz.id,
				title: quiz.title,
				questionCount: quiz._count.questions,
			})),
		);
	} catch (error) {
		console.error(error);
		return res.status(500).json({ error: 'Failed to load quizzes' });
	}
});

router.get('/:id', async (req, res) => {
	const quizId = Number(req.params.id);

	if (!Number.isInteger(quizId)) {
		return res.status(400).json({ error: 'Invalid quiz id' });
	}

	try {
		const quiz = await prisma.quiz.findUnique({
			where: { id: quizId },
			include: {
				questions: {
					orderBy: { orderIndex: 'asc' },
					include: { options: { orderBy: { orderIndex: 'asc' } } },
				},
			},
		});

		if (!quiz) {
			return res.status(404).json({ error: 'Quiz not found' });
		}

		return res.json(quiz);
	} catch (error) {
		console.error(error);
		return res.status(500).json({ error: 'Failed to load quiz' });
	}
});

router.delete('/:id', async (req, res) => {
	const quizId = Number(req.params.id);

	if (!Number.isInteger(quizId)) {
		return res.status(400).json({ error: 'Invalid quiz id' });
	}

	try {
		await prisma.quiz.delete({ where: { id: quizId } });
		return res.status(204).send();
	} catch (error) {
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
			return res.status(404).json({ error: 'Quiz not found' });
		}

		console.error(error);
		return res.status(500).json({ error: 'Failed to delete quiz' });
	}
});

export default router;
