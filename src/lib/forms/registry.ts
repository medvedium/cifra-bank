import type { FormDefinition, FormId } from '@/lib/forms/types'
import { privateRequestSchema } from '@/lib/forms/schemas/private-request'

export const formRegistry = {
    'private-request': {
        schema: privateRequestSchema,
        defaultValues: {
            firstname: '',
            tel: '',
            email: ''
        },
        phoneField: 'tel',
        sms: true,
        masks: {tel: 'phone'}
    }
} satisfies Record<FormId, FormDefinition>