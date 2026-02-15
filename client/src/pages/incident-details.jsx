import { useIncident, useUpdateIncident } from "@/hooks/use-incidents";
import { useRoute, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Edit,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { incidentStatus, incidentSeverity } from "@shared/schema.js";

export default function IncidentDetails() {
  const [, params] = useRoute("/incidents/:id");
  const [, setLocation] = useLocation();
  const id = params?.id || "";
  const { data: incident, isLoading, error } = useIncident(id);
  const updateIncident = useUpdateIncident();
  const { toast } = useToast();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editSeverity, setEditSeverity] = useState("");
  const [editSummary, setEditSummary] = useState("");

  const handleEditClick = () => {
    if (incident) {
      setEditStatus(incident.status);
      setEditSeverity(incident.severity);
      setEditSummary(incident.summary || "");
      setIsEditDialogOpen(true);
    }
  };

  const handleUpdate = () => {
    updateIncident.mutate(
      {
        id,
        status: editStatus,
        severity: editSeverity,
        summary: editSummary,
      },
      {
        onSuccess: () => {
          setIsEditDialogOpen(false);
          toast({
            title: "Incident Updated",
            description: "Changes have been saved successfully.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Update Failed",
            description: err.message,
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <h3 className="text-xl font-medium text-muted-foreground">
            Loading Incident Details...
          </h3>
        </div>
      </Layout>
    );
  }

  if (error || !incident) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertTriangle className="h-16 w-16 text-destructive mb-4" />
          <h2 className="text-2xl font-bold mb-2">Incident Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The incident you are looking for does not exist.
          </p>
          <Button onClick={() => setLocation("/")} data-testid="button-back-to-dashboard">
            Back to Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  const getSeverityColor = (sev) => {
    switch (sev) {
      case "SEV1":
        return "text-red-600 bg-red-100 border-red-200 dark:bg-red-900/40 dark:text-red-200";
      case "SEV2":
        return "text-orange-600 bg-orange-100 border-orange-200 dark:bg-orange-900/40 dark:text-orange-200";
      case "SEV3":
        return "text-yellow-600 bg-yellow-100 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-200";
      default:
        return "text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  const getStatusColor = (st) => {
    switch (st) {
      case "RESOLVED":
        return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30";
      case "MITIGATED":
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800";
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button
          variant="ghost"
          className="mb-4 pl-0 hover:pl-2 transition-all text-muted-foreground hover:text-primary"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded">
                ID-{incident.id.substring(0, 8)}
              </span>
              <Badge
                className={`border ${getSeverityColor(incident.severity)} hover:bg-opacity-80`}
              >
                {incident.severity}
              </Badge>
              <Badge
                variant="outline"
                className={`${getStatusColor(incident.status)} border`}
              >
                {incident.status}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground" data-testid="text-incident-title">
              {incident.title}
            </h1>
          </div>

          <div className="flex gap-3">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleEditClick} data-testid="button-edit">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Incident
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Edit Incident Details</DialogTitle>
                  <DialogDescription>
                    Update the current status, severity, or description of this incident.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select value={editStatus} onValueChange={setEditStatus}>
                        <SelectTrigger id="status" data-testid="select-edit-status">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          {incidentStatus.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="severity">Severity</Label>
                      <Select value={editSeverity} onValueChange={setEditSeverity}>
                        <SelectTrigger id="severity" data-testid="select-edit-severity">
                          <SelectValue placeholder="Severity" />
                        </SelectTrigger>
                        <SelectContent>
                          {incidentSeverity.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="summary">Description / Summary</Label>
                    <Textarea
                      id="summary"
                      value={editSummary}
                      onChange={(e) => setEditSummary(e.target.value)}
                      className="min-h-[100px]"
                      data-testid="input-edit-summary"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUpdate} disabled={updateIncident.isPending} data-testid="button-save-changes">
                    {updateIncident.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Save Changes
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {incident.status !== "RESOLVED" && (
              <Button
                variant="default"
                className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-900/20"
                onClick={() => {
                  updateIncident.mutate(
                    { id, status: "RESOLVED" },
                    {
                      onSuccess: () =>
                        toast({
                          title: "Incident Resolved",
                          description: "Status updated to RESOLVED.",
                        }),
                    }
                  );
                }}
                data-testid="button-resolve"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Resolve
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
              {incident.summary ? (
                <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {incident.summary}
                </p>
              ) : (
                <p className="text-muted-foreground italic">No description provided.</p>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border/60">
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative border-l border-border ml-2 space-y-8 pl-6 pb-2">
                <div className="relative">
                  <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
                  <p className="text-sm font-medium">Incident Updated</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(incident.updatedAt), "PPpp")}
                  </p>
                </div>
                <div className="relative">
                  <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-border ring-4 ring-background" />
                  <p className="text-sm font-medium">Incident Created</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(incident.createdAt), "PPpp")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm border-border/60 bg-muted/10">
            <CardHeader>
              <CardTitle className="text-base">Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  Affected Service
                </Label>
                <div className="flex items-center mt-1">
                  <div className="h-2 w-2 rounded-full bg-red-500 mr-2 animate-pulse" />
                  <span className="font-medium">{incident.service}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                    Owner
                  </Label>
                  <div className="flex items-center mt-1 gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{incident.owner || "Unassigned"}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  Created At
                </Label>
                <div className="flex items-center mt-1 gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {format(new Date(incident.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center mt-1 gap-2 ml-6">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {format(new Date(incident.createdAt), "h:mm a")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
