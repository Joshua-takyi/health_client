"use client";

import { z } from "zod";
import { useForm, FieldValues, Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdatePatient } from "@/hooks/api_hooks/usePatient";
import { Patient, Gender } from "./patientColumns"; // Reusing the types
import { useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner"; // Assuming you're using sonner for notifications

// Define the form field config type locally to avoid dependency issues
interface FormFieldConfig<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  type: "text" | "email" | "password" | "number" | "select";
  placeholder?: string;
  options?: string[];
}

// Schema for what can be updated. It's often a subset of the creation schema.
const updatePatientSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().min(1, "Phone number is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  age: z.coerce.number().min(0, "Age must be a positive number"),
});

type FormValues = z.infer<typeof updatePatientSchema>;

// The form fields remain the same as in the create dialog.
const patientFormFields: FormFieldConfig<FormValues>[] = [
  { name: "first_name", label: "First Name", type: "text" },
  { name: "last_name", label: "Last Name", type: "text" },
  { name: "phone", label: "Phone Number", type: "text" },
  { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
  { name: "age", label: "Age", type: "number" },
];

interface UpdatePatientFormProps {
  patient: Patient;
  onSuccess: () => void; // Callback to close the dialog on success
}

export function UpdatePatientForm({ patient, onSuccess }: UpdatePatientFormProps) {
  // Pass the patient ID to the useUpdatePatient hook
  const { mutate: updatePatient, isPending } = useUpdatePatient(patient.id);

  const form = useForm<FormValues>({
    resolver: zodResolver(updatePatientSchema),
    defaultValues: {
      first_name: patient.first_name,
      last_name: patient.last_name,
      phone: patient.phone,
      gender: patient.gender,
      age: patient.age,
    },
  });

  // This `useEffect` is crucial. It resets the form with new patient data
  // whenever the `patient` prop changes. This ensures the form is populated
  // correctly when you click on a different patient to edit.
  useEffect(() => {
    // Reset with only the values that are part of the form schema
    form.reset({
      first_name: patient.first_name,
      last_name: patient.last_name,
      phone: patient.phone,
      gender: patient.gender,
      age: patient.age,
    })
  }, [patient, form]);

  const handleSubmit = (data: FormValues) => {
    updatePatient(data, {
      onSuccess: () => {
        toast.success("Patient updated successfully");
        onSuccess(); // Call the callback to close the dialog
      },
      onError: (error: any) => {
        // Handle error
        console.error("Error updating patient:", error);
        toast.error(error.message || "Failed to update patient");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {patientFormFields.map((fieldConfig) => (
          <FormField
            key={fieldConfig.name}
            control={form.control}
            name={fieldConfig.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{fieldConfig.label}</FormLabel>
                <FormControl>
                  {fieldConfig.type === "select" ? (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value as string}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {/* Explicitly check if options exist and is an array */}
                        {fieldConfig.options && Array.isArray(fieldConfig.options) ? (
                          fieldConfig.options.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))
                        ) : null}
                      </SelectContent>
                    </Select>
                  ) : (
                    <FormControl>
                      <Input type={fieldConfig.type} {...field} />
                    </FormControl>
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </form>
    </Form>
  );
}
