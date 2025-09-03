"use client";

import {
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";
import DeleteConfirmDialog from "@/components/confirmDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeletePatient,
  useDeletePatients,
  useFetchPatients,
} from "@/hooks/api_hooks/usePatient";
import { CreatePatientDialog } from "./CreatePatientDialog";
import { UpdatePatientForm } from "./UpdatePatientForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  age: number;
  gender: string;
  created_at: string;
}

type SortableColumn = keyof Patient;

export default function PatientsDataTable() {
  const [limit] = useState<string>("10");
  const [offset, setOffset] = useState<string>("0");
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortableColumn>("first_name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [patientToDelete, setPatientToDelete] = useState<string | null>(null);
  const [patientToEdit, setPatientToEdit] = useState<Patient | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    data: patientData,
    isLoading,
    isError,
    refetch,
  } = useFetchPatients({ limit, offset });
  const { mutate: deletePatient } = useDeletePatient();
  const { mutate: deletePatients } = useDeletePatients()
  const filteredAndSortedData = useMemo(() => {
    if (!patientData || !Array.isArray(patientData)) return [];

    // Filter by search query
    const filtered = patientData.filter((patient) => {
      const searchLower = searchQuery.toLowerCase();
      return (
        patient.first_name?.toLowerCase().includes(searchLower) ||
        patient.last_name?.toLowerCase().includes(searchLower) ||
        patient.phone?.includes(searchQuery) ||
        patient.gender?.toLowerCase().includes(searchLower)
      );
    });

    // Sort the filtered data
    return [...filtered].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return sortOrder === "asc" ? 1 : -1;
      if (bValue == null) return sortOrder === "asc" ? -1 : 1;

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [patientData, sortBy, sortOrder, searchQuery]);

  const handleSelectAll = (checked: boolean) => {
    if (checked && filteredAndSortedData) {
      setSelectedPatients(filteredAndSortedData.map((patient) => patient.id));
    } else {
      setSelectedPatients([]);
    }
  };

  const handleSelectPatient = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedPatients((prev) => [...prev, id]);
    } else {
      setSelectedPatients((prev) =>
        prev.filter((patientId) => patientId !== id),
      );
    }
  };

  const handleDelete = (id: string) => {
    setPatientToDelete(id);
    setIsBulkDelete(false);
  };

  const handleBulkDelete = () => {
    setPatientToDelete("BULK");
    setIsBulkDelete(true);
  };

  const confirmDelete = () => {
    if (!patientToDelete) return;

    setIsDeleting(true);

    // Check if we are performing a bulk delete.
    if (isBulkDelete) {
      deletePatients(
        { ids: selectedPatients },
        {
          onSuccess: () => {
            setSelectedPatients([]);
            setPatientToDelete(null);

            setIsDeleting(false);
            setIsBulkDelete(false);
          },
          onError: (error) => {
            console.error("Failed to delete patients:", error);
            // On error, reset the state and close the dialog.
            setIsDeleting(false);
            setIsBulkDelete(false);
            setPatientToDelete(null);
            // A toast notification for the error would be great here.
          },
        },
      );
    } else {
      // This is the existing logic for deleting a single patient.
      deletePatient(patientToDelete, {
        onSuccess: () => {
          setSelectedPatients((prev) =>
            prev.filter((patientId) => patientId !== patientToDelete),
          );
          setPatientToDelete(null);
          setIsDeleting(false);
        },
        onError: () => {
          setIsDeleting(false);
          setPatientToDelete(null);
        },
      });
    }
  };

  const handleSort = (column: SortableColumn) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-80" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {Array.from({ length: 8 }).map((_, i) => (
                  <TableHead key={i}>
                    <Skeleton className="h-4 w-20" />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="flex items-center flex-col gap-3 " >
        <p>
          no data found
        </p>
        <Button variant="destructive" onClick={() => refetch()} size="lg" className="cursor-pointer">
          retry
        </Button>
      </div>
    )
  }
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <div className="text-lg font-medium text-destructive">
          Failed to load patient data
        </div>
        <p className="text-sm text-muted-foreground text-center max-w-md">
          There was an error loading the patient information. Please try again.
        </p>
        <Button onClick={() => refetch()} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  const allSelected =
    filteredAndSortedData.length > 0 &&
    selectedPatients.length === filteredAndSortedData.length;
  const someSelected = selectedPatients.length > 0 && !allSelected;

  const currentPage =
    Math.floor(Number.parseInt(offset, 10) / Number.parseInt(limit, 10)) + 1;
  const totalPages = Math.ceil(
    filteredAndSortedData.length / Number.parseInt(limit, 10),
  );
  const startIndex = Number.parseInt(offset, 10) + 1;
  const endIndex = Math.min(
    Number.parseInt(offset, 10) + Number.parseInt(limit, 10),
    filteredAndSortedData.length,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          {selectedPatients.length > 0 && (
            <>
              <Badge variant="secondary" className="gap-1">
                {selectedPatients.length} selected
              </Badge>
              <Button variant="destructive" size="sm" className="gap-2" onClick={handleBulkDelete}>
                <Trash2 className="h-4 w-4" />
                Delete Selected
              </Button>
            </>
          )}

          <Button
            onClick={() => refetch()}
            variant="outline"
            size="sm"
            className="gap-2 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <CreatePatientDialog />
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  ref={(el) => {
                    if (el)
                      (el as HTMLInputElement).indeterminate = someSelected;
                  }}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all patients"
                />
              </TableHead>
              {[
                { key: "first_name" as const, label: "First Name" },
                { key: "last_name" as const, label: "Last Name" },
                { key: "phone" as const, label: "Phone" },
                { key: "age" as const, label: "Age" },
                { key: "gender" as const, label: "Gender" },
                { key: "created_at" as const, label: "Created" },
              ].map(({ key, label }) => (
                <TableHead
                  key={key}
                  className="cursor-pointer select-none hover:bg-muted/50 transition-colors"
                  onClick={() => handleSort(key)}
                >
                  <div className="flex items-center gap-1">
                    {label}
                    {sortBy === key &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
              ))}
              <TableHead className="text-right w-16">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-muted-foreground">
                      {searchQuery
                        ? "No patients match your search"
                        : "No patients found"}
                    </div>
                    {searchQuery && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSearchQuery("")}
                      >
                        Clear search
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedData.map((patient) => (
                <TableRow key={patient.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedPatients.includes(patient.id)}
                      onCheckedChange={(checked) =>
                        handleSelectPatient(patient.id, checked as boolean)
                      }
                      aria-label={`Select ${patient.first_name} ${patient.last_name}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    {patient.first_name}
                  </TableCell>
                  <TableCell>{patient.last_name}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {patient.phone}
                  </TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {patient.gender}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(patient.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="h-8 w-8 p-0 hover:bg-muted"
                        >
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() =>
                            console.log("View patient", patient.id)
                          }
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setPatientToEdit(patient)}
                          className="gap-2"
                        >
                          <Edit className="h-4 w-4" />
                          Edit Patient
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive gap-2"
                          onClick={() => handleDelete(patient.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {filteredAndSortedData.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/20">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex} to {endIndex} of{" "}
              {filteredAndSortedData.length} patients
              {searchQuery && (
                <span className="ml-1">
                  (filtered from {patientData.length} total)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setOffset((prev) =>
                      Math.max(
                        0,
                        Number.parseInt(prev, 10) - Number.parseInt(limit, 10),
                      ).toString(),
                    )
                  }
                  disabled={Number.parseInt(offset, 10) === 0}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setOffset((prev) =>
                      (
                        Number.parseInt(prev, 10) + Number.parseInt(limit, 10)
                      ).toString(),
                    )
                  }
                  disabled={
                    Number.parseInt(offset, 10) + Number.parseInt(limit, 10) >=
                    filteredAndSortedData.length
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      {patientToDelete && (
        <DeleteConfirmDialog
          open={!!patientToDelete}
          onOpenChange={(open) => {
            if (!open) {
              setPatientToDelete(null);
              setIsBulkDelete(false);
            }
          }}
          title={
            isBulkDelete
              ? `Delete ${selectedPatients.length} Patient${selectedPatients.length > 1 ? "s" : ""}?`
              : "Delete Patient?"
          }
          description={
            isBulkDelete
              ? `This action cannot be undone. Are you sure you want to delete ${selectedPatients.length} selected patient${selectedPatients.length > 1 ? "s" : ""}?`
              : "This action cannot be undone. Are you sure you want to delete this patient?"
          }
          onDeleteConfirm={confirmDelete}
          isLoading={isDeleting}
        />
      )}

      {/* This Dialog is for editing a patient. It is controlled by the `patientToEdit` state. */}
      <Dialog open={!!patientToEdit} onOpenChange={(open) => !open && setPatientToEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Patient</DialogTitle>
          </DialogHeader>
          {patientToEdit && (
            <UpdatePatientForm
              patient={patientToEdit}
              onSuccess={() => setPatientToEdit(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
