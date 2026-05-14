import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	await prisma.quiz.create({
		data: {
			title: 'Quiz 1',
			questions: {
				create: [
					{
						prompt: 'Question 1',
						type: 'BOOLEAN',
						booleanAnswer: true,
						orderIndex: 0,
					},
					{
						prompt: 'Question 2',
						type: 'INPUT',
						inputAnswer: 'Answer',
						orderIndex: 1,
					},
					{
						prompt: 'Question 3',
						type: 'CHECKBOX',
						orderIndex: 2,
						options: {
							create: [
								{ text: 'Option 1', isCorrect: true, orderIndex: 0 },
								{ text: 'Option 2', isCorrect: true, orderIndex: 1 },
								{ text: 'Option 3', isCorrect: false, orderIndex: 2 },
							],
						},
					},
				],
			},
		},
	});

	await prisma.quiz.create({
		data: {
			title: 'Quiz 2',
			questions: {
				create: [
					{
						prompt: 'Question 1',
						type: 'BOOLEAN',
						booleanAnswer: false,
						orderIndex: 0,
					},
					{
						prompt: 'Question 2',
						type: 'INPUT',
						inputAnswer: 'Answer',
						orderIndex: 1,
					},
					{
						prompt: 'Question 3',
						type: 'CHECKBOX',
						orderIndex: 2,
						options: {
							create: [
								{ text: 'Option 1', isCorrect: true, orderIndex: 0 },
								{ text: 'Option 2', isCorrect: true, orderIndex: 1 },
								{ text: 'Option 3', isCorrect: false, orderIndex: 2 },
							],
						},
					},
				],
			},
		},
	});
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
