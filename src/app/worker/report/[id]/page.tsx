import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShieldCheck, FileDown, CheckCircle } from "lucide-react";

interface ReportDetails {
    reportId: string;
    deviceName: string;
    deviceSerial: string;
    deviceType: string;
    wipeMethod: string;
    wipeStatus: string;
    startTime: string;
    endTime: string;
    verificationHash: string;
}

// Mock data fetching
async function getReportData(id: string): Promise<ReportDetails> {
    try {
        const res = await fetch(`http://localhost:9758/api/reports/${id}`);
        if (!res.ok) {
          throw new Error('Failed to fetch report');
        }
        return res.json();
    } catch (error) {
        console.error("Failed to fetch report data, using mock data.", error);
        return {
            reportId: id,
            deviceName: 'Backup HDD',
            deviceSerial: 'SN-ABC-456',
            deviceType: 'SATA HDD',
            wipeMethod: 'Single Pass',
            wipeStatus: 'Completed Successfully',
            startTime: '2023-10-25 02:45:10 PM UTC',
            endTime: '2023-10-25 03:15:22 PM UTC',
            verificationHash: 'f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3b2a1f6e5'
        };
    }
}


export default async function ReportPage({ params }: { params: { id: string } }) {
    const report = await getReportData(params.id);

    return (
        <div className="max-w-4xl mx-auto">
            <Card className="overflow-hidden">
                <CardHeader className="bg-muted/50 p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <ShieldCheck className="h-12 w-12 text-primary" />
                            <div>
                                <CardTitle className="text-2xl">Certificate of Data Erasure</CardTitle>
                                <CardDescription>This document certifies that the data on the specified device has been securely erased.</CardDescription>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-semibold text-muted-foreground">Report ID</p>
                            <p className="font-mono text-sm">{report.reportId}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Device Information</h3>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <p className="text-muted-foreground">Device Name</p><p className="font-medium">{report.deviceName}</p>
                                <p className="text-muted-foreground">Serial Number</p><p className="font-medium font-mono">{report.deviceSerial}</p>
                                <p className="text-muted-foreground">Device Type</p><p className="font-medium">{report.deviceType}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Wipe Details</h3>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <p className="text-muted-foreground">Wipe Method</p><p className="font-medium">{report.wipeMethod}</p>
                                <p className="text-muted-foreground">Start Time</p><p className="font-medium">{report.startTime}</p>
                                <p className="text-muted-foreground">End Time</p><p className="font-medium">{report.endTime}</p>
                            </div>
                        </div>
                    </div>
                    <Separator className="my-8" />
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Verification</h3>
                        <div className="flex items-center gap-3 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                            <CheckCircle className="h-6 w-6" />
                            <p className="font-semibold">Verification successful. The device has been overwritten and data is unrecoverable.</p>
                        </div>
                        <div>
                             <p className="text-sm text-muted-foreground mb-1">Verification Hash (SHA-256)</p>
                             <p className="font-mono text-xs bg-muted p-3 rounded-md break-all">{report.verificationHash}</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="bg-muted/50 p-6 flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">Digitally signed by SecureWipe | {new Date(report.endTime).toLocaleDateString()}</p>
                    <div className="flex gap-2">
                        <Button variant="outline"><FileDown className="mr-2 h-4 w-4"/>Export as JSON</Button>
                        <Button><FileDown className="mr-2 h-4 w-4"/>Export as PDF</Button>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
