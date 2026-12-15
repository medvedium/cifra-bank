import * as z from 'zod'

export const privateRequestSchema = z.object({
    firstname: z
        .string()
        .trim()
        .min(1, 'Введите имя')
        .regex(/^[А-Яа-яЁё\s-]+$/, 'Неверный формат'),
    tel: z.string().refine(
        (value) => {
            const digits = value.replace(/\D/g, '')
            return digits.length === 11 && digits.startsWith('7')
        },
        { error: 'Неверный формат телефона' }
    ),
    email: z.string().trim().min(1, 'Введите e-mail').pipe(z.email({ error: 'Неверный формат email' })),
    privacy: z.boolean(),
    marketing: z.boolean()
})

export type PrivateRequestValues = z.infer<typeof privateRequestSchema>
