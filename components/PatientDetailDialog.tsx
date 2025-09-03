"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useFetchPatient } from "@/hooks/api_hooks/usePatient";
import { Patient } from "./patientColumns";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";

interface PatientDetailDialogProps {
  patient: Patient | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// This component is now a controlled dialog.
// Its visibility is managed by the parent component.
export function PatientDetailDialog({ patient, open, onOpenChange }: PatientDetailDialogProps) {
  // Fetch the latest details for the patient when the dialog is opened.
  const { data: patientDetails, isLoading, isError } = useFetchPatient(patient?.id ?? "");

  const DetailItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="flex flex-col space-y-1">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-md">{value}</p>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Patient Details</DialogTitle>
        </DialogHeader>
        {isLoading && <Skeleton className="h-48 w-full" />}
        {isError && <p className="text-destructive">Failed to load patient details.</p>}
        {patientDetails && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <DetailItem label="First Name" value={patientDetails.first_name} />
            <DetailItem label="Last Name" value={patientDetails.last_name} />
            <DetailItem label="Phone" value={patientDetails.phone} />
            <DetailItem label="Age" value={patientDetails.age} />
            <DetailItem 
              label="Gender" 
              value={<Badge variant="outline" className="capitalize">{patientDetails.gender}</Badge>} 
            />
            <DetailItem 
              label="Registered On" 
              value={new Date(patientDetails.created_at).toLocaleDateString()} 
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}