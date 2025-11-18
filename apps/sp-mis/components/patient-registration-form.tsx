'use client';

import { createLog } from '@/lib/logger';
import { useForm } from '@tanstack/react-form';
import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { toast } from 'sonner';
import * as z from 'zod';

const registrationSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
  nationalId: z.string().min(4, 'Please provide a valid National ID.'),
  address: z.string().min(5, 'Address must be at least 5 characters.'),
  phone: z
    .string()
    .regex(/^[0-9+\-()\s]+$/, 'Provide a valid phone number.')
    .min(7, 'Provide a valid phone number.'),
  email: z
    .string()
    .email('Provide a valid email address.')
    .or(z.literal(''))
    .transform((v) => v ?? ''),
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$|^$/, 'Provide a valid date or leave empty.')
    .transform((v) => v ?? ''),
  dependents: z
    .string()
    .max(100, 'Too long.')
    .transform((v) => v ?? ''),
  householdId: z
    .string()
    .min(4, 'Please provide a valid Household ID.')
    .transform((v) => v ?? ''),
  spouseName: z
    .string()
    .max(100)
    .transform((v) => v ?? ''),
  spouseId: z
    .string()
    .max(20)
    .transform((v) => v ?? ''),
  spouseDateOfDeath: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$|^$/, 'Provide a valid date or leave empty.')
    .transform((v) => v ?? ''),
  isCurrentlyWorking: z.boolean(),
});

export function PatientRegistrationForm() {
  const form = useForm({
    defaultValues: {
      fullName: '',
      nationalId: '',
      address: '',
      phone: '',
      email: '',
      dob: '',
      dependents: '',
      householdId: '',
      spouseName: '',
      spouseId: '',
      spouseDateOfDeath: '',
      isCurrentlyWorking: false,
    },
    validators: {
      onSubmit: registrationSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const resPromise = fetch('/api/cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(value),
        }).then(async (res) => {
          if (!res.ok) {
            createLog({
              source: 'SP-MIS',
              action: 'Beneficiary Registration Failed',
              details: `Failed to register beneficiary ${value.fullName} (ID: ${value.nationalId}) - API error`,
              context: 'Process Flow 1',
            });
            throw new Error('Request failed');
          }
          return res.json();
        });

        toast.promise(resPromise, {
          loading: 'Verifying ID...',
          success: (data) => {
            createLog({
              source: 'SP-MIS',
              action: 'Beneficiary Registered',
              details: `Registered beneficiary ${value.fullName} (ID: ${value.nationalId})`,
              context: 'Process Flow 1',
            });
            return data.message ?? 'Beneficiary successfully registered.';
          },
          error: () => {
            createLog({
              source: 'SP-MIS',
              action: 'Beneficiary Registration Failed',
              details: `Failed to register beneficiary ${value.fullName} (ID: ${value.nationalId})`,
              context: 'Process Flow 1',
            });
            return 'Failed to register beneficiary. Please try again.';
          },
        });

        form.reset();
      } catch (error) {
        createLog({
          source: 'SP-MIS',
          action: 'Beneficiary Registration Error',
          details: `Error registering beneficiary ${value.fullName} (ID: ${value.nationalId}) - ${error}`,
          context: 'Process Flow 1',
        });
        console.error('Error registering beneficiary:', error);
        toast.error('An error occurred while registering.');
      }
    },
  });

  return (
    <div className='space-y-6 max-w-5xl'>
      <div>
        <h1 className='text-lg font-semibold'>Beneficiary Registration</h1>
        <p className='text-sm text-muted-foreground'>
          Register a new applicant for the Widow Support Program.
        </p>
      </div>

      <form
        id='beneficiary-form'
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <div className='flex flex-col md:flex-row gap-16'>
          {/* Left column: Personal Information */}
          <FieldGroup className='flex-1'>
            <FieldTitle>Personal Information</FieldTitle>
            <FieldDescription>
              Provide the beneficiary’s basic identification and contact
              information.
            </FieldDescription>

            {/* Full Name */}
            <form.Field
              name='fullName'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
                  <Input
                    id={field.name}
                    placeholder='Beneficiary Full Name'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />

            {/* National ID */}
            <form.Field
              name='nationalId'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>National ID</FieldLabel>
                  <Input
                    id={field.name}
                    placeholder='12345678-9'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />

            {/* Address */}
            <form.Field
              name='address'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                  <Input
                    id={field.name}
                    placeholder='123 Main Street, City, Country'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />

            {/* Phone */}
            <form.Field
              name='phone'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                  <Input
                    id={field.name}
                    type='tel'
                    placeholder='+56 9 1234 5678'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />

            {/* Email */}
            <form.Field
              name='email'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <Input
                    id={field.name}
                    type='email'
                    placeholder='beneficiary@example.com'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />

            {/* Date of Birth */}
            <form.Field
              name='dob'
              children={(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>Date of Birth</FieldLabel>
                  <Input
                    id={field.name}
                    type='date'
                    placeholder='YYYY-MM-DD'
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            />
          </FieldGroup>

          {/* Right column: Household & Spouse Info */}
          <div className='flex-1'>
            <FieldGroup>
              <FieldTitle>Household Information</FieldTitle>
              <FieldDescription>
                Information related to household composition and registry.
              </FieldDescription>

              {/* Dependents */}
              <form.Field
                name='dependents'
                children={(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Dependents</FieldLabel>
                    <Input
                      id={field.name}
                      placeholder='1 Child, 2 Elderly'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              />

              {/* Household ID */}
              <form.Field
                name='householdId'
                children={(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Household ID</FieldLabel>
                    <Input
                      id={field.name}
                      placeholder='RSH-H-2025-01567'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              />
            </FieldGroup>

            <FieldSeparator className='my-2' />

            <FieldGroup>
              <FieldTitle>Spouse Information</FieldTitle>
              <FieldDescription>
                If the beneficiary was married, provide spouse details.
              </FieldDescription>

              <form.Field
                name='spouseName'
                children={(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Spouse Name</FieldLabel>
                    <Input
                      id={field.name}
                      placeholder='John Doe'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              />

              <form.Field
                name='spouseId'
                children={(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Spouse ID</FieldLabel>
                    <Input
                      id={field.name}
                      placeholder='87654321-0'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              />

              <form.Field
                name='spouseDateOfDeath'
                children={(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>
                      Spouse Date of Death
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type='date'
                      placeholder='YYYY-MM-DD'
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              />

              <FieldSeparator className='my-2' />

              {/* Currently Working */}
              <form.Field
                name='isCurrentlyWorking'
                children={(field) => (
                  <FieldSet>
                    <FieldLegend variant='label'>
                      Is Currently Working?
                    </FieldLegend>
                    <FieldDescription>
                      Indicate if the beneficiary is currently employed.
                    </FieldDescription>
                    <FieldGroup data-slot='checkbox-group'>
                      <Field orientation='horizontal'>
                        <Checkbox
                          id='isCurrentlyWorking'
                          name={field.name}
                          checked={field.state.value}
                          onCheckedChange={(checked) =>
                            field.handleChange(checked === true)
                          }
                        />
                        <FieldLabel
                          htmlFor='isCurrentlyWorking'
                          className='font-normal'
                        >
                          Yes, the beneficiary is currently working.
                        </FieldLabel>
                      </Field>
                    </FieldGroup>
                    <FieldError errors={field.state.meta.errors} />
                  </FieldSet>
                )}
              />
            </FieldGroup>
          </div>
        </div>

        <div className='flex justify-end gap-2 pt-4'>
          <Button
            type='button'
            variant='outline'
            className='mr-auto min-w-[120px]'
            onClick={() => form.reset()}
          >
            Reset Form
          </Button>
          <Button type='submit' className='min-w-[120px]'>
            Save & Verify
          </Button>
        </div>
      </form>
    </div>
  );
}
