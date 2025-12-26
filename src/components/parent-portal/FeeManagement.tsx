import { useState } from "react";
import {
  CreditCard,
  Download,
  Receipt,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  FileText,
  Calendar,
  DollarSign,
  Building,
  Award,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

const paymentHistory = [
  { id: "TXN001", date: "Dec 15, 2024", description: "Tuition Fee - Q4", amount: 2500, status: "paid", method: "Credit Card" },
  { id: "TXN002", date: "Dec 10, 2024", description: "Library Fee", amount: 100, status: "paid", method: "Bank Transfer" },
  { id: "TXN003", date: "Nov 15, 2024", description: "Tuition Fee - Q3", amount: 2500, status: "paid", method: "Credit Card" },
  { id: "TXN004", date: "Oct 5, 2024", description: "Lab Fee", amount: 200, status: "paid", method: "Debit Card" },
  { id: "TXN005", date: "Sep 15, 2024", description: "Tuition Fee - Q2", amount: 2500, status: "paid", method: "Credit Card" },
];

const outstandingFees = [
  { id: "FEE001", description: "Sports Fee", amount: 150, dueDate: "Dec 30, 2024", status: "due" },
  { id: "FEE002", description: "Annual Day Contribution", amount: 50, dueDate: "Jan 5, 2025", status: "upcoming" },
];

const feeStructure = [
  { category: "Tuition Fee", annual: 10000, quarterly: 2500, monthly: 850 },
  { category: "Lab Fee", annual: 800, quarterly: 200, monthly: 70 },
  { category: "Library Fee", annual: 400, quarterly: 100, monthly: 35 },
  { category: "Sports Fee", annual: 600, quarterly: 150, monthly: 50 },
  { category: "Technology Fee", annual: 500, quarterly: 125, monthly: 45 },
];

const paymentMethods = [
  { id: 1, type: "Credit Card", last4: "4242", brand: "Visa", isDefault: true },
  { id: 2, type: "Bank Account", last4: "6789", brand: "Chase", isDefault: false },
];

const scholarships = [
  { name: "Merit Scholarship", amount: 1000, status: "awarded", period: "Annual" },
  { name: "Science Excellence Award", amount: 500, status: "awarded", period: "Semester" },
];

const reminders = [
  { title: "Sports Fee Due", date: "Dec 30, 2024", amount: 150 },
  { title: "Annual Day Contribution", date: "Jan 5, 2025", amount: 50 },
];

export default function FeeManagement() {
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<typeof outstandingFees[0] | null>(null);

  const totalPaid = paymentHistory.reduce((acc, p) => acc + p.amount, 0);
  const totalOutstanding = outstandingFees.reduce((acc, f) => acc + f.amount, 0);
  const totalScholarship = scholarships.reduce((acc, s) => acc + s.amount, 0);

  const handlePayment = () => {
    toast.success("Payment initiated successfully!");
    setPaymentDialogOpen(false);
  };

  const handleDownloadReceipt = (txnId: string) => {
    toast.success(`Receipt ${txnId} downloaded!`);
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalPaid.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Paid</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalOutstanding}</p>
                <p className="text-sm text-muted-foreground">Outstanding</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalScholarship.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Scholarships</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{paymentMethods.length}</p>
                <p className="text-sm text-muted-foreground">Payment Methods</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="outstanding" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="outstanding">Outstanding Fees</TabsTrigger>
          <TabsTrigger value="history">Payment History</TabsTrigger>
          <TabsTrigger value="structure">Fee Structure</TabsTrigger>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
          <TabsTrigger value="scholarships">Scholarships</TabsTrigger>
        </TabsList>

        <TabsContent value="outstanding" className="space-y-6">
          {/* Outstanding Fees */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Outstanding Fees
              </CardTitle>
            </CardHeader>
            <CardContent>
              {outstandingFees.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" />
                  <p className="font-medium">All fees are paid!</p>
                  <p className="text-sm text-muted-foreground">No outstanding payments.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {outstandingFees.map((fee) => (
                    <div
                      key={fee.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                          <DollarSign className="w-5 h-5 text-warning" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{fee.description}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            Due: {fee.dueDate}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-4 sm:mt-0">
                        <span className="text-xl font-bold">${fee.amount}</span>
                        <Badge
                          variant="outline"
                          className={
                            fee.status === "due"
                              ? "border-warning text-warning"
                              : "border-info text-info"
                          }
                        >
                          {fee.status === "due" ? "Due Now" : "Upcoming"}
                        </Badge>
                        <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" onClick={() => setSelectedFee(fee)}>
                              Pay Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Confirm Payment</DialogTitle>
                              <DialogDescription>
                                You are about to pay for {selectedFee?.description}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="p-4 rounded-lg bg-muted/50">
                                <div className="flex justify-between mb-2">
                                  <span className="text-muted-foreground">Amount</span>
                                  <span className="font-bold text-2xl">${selectedFee?.amount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Payment Method</span>
                                  <span>Visa •••• 4242</span>
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                                Cancel
                              </Button>
                              <Button onClick={handlePayment}>Confirm Payment</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Reminders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Payment Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reminders.map((reminder, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-warning/5 border border-warning/20"
                  >
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-warning" />
                      <div>
                        <p className="font-medium">{reminder.title}</p>
                        <p className="text-sm text-muted-foreground">{reminder.date}</p>
                      </div>
                    </div>
                    <span className="font-bold">${reminder.amount}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentHistory.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-sm">{payment.id}</TableCell>
                      <TableCell>{payment.date}</TableCell>
                      <TableCell>{payment.description}</TableCell>
                      <TableCell>{payment.method}</TableCell>
                      <TableCell className="text-right font-medium">
                        ${payment.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-success text-success">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Paid
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadReceipt(payment.id)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="structure" className="space-y-6">
          {/* Fee Structure */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Fee Structure Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Annual</TableHead>
                    <TableHead className="text-right">Quarterly</TableHead>
                    <TableHead className="text-right">Monthly</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feeStructure.map((fee) => (
                    <TableRow key={fee.category}>
                      <TableCell className="font-medium">{fee.category}</TableCell>
                      <TableCell className="text-right">${fee.annual.toLocaleString()}</TableCell>
                      <TableCell className="text-right">${fee.quarterly}</TableCell>
                      <TableCell className="text-right">${fee.monthly}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold bg-muted/50">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      ${feeStructure.reduce((acc, f) => acc + f.annual, 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${feeStructure.reduce((acc, f) => acc + f.quarterly, 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${feeStructure.reduce((acc, f) => acc + f.monthly, 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="methods" className="space-y-6">
          {/* Payment Methods */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Saved Payment Methods
              </CardTitle>
              <Button size="sm" className="gap-2">
                <CreditCard className="w-4 h-4" />
                Add New
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      method.isDefault ? "border-accent bg-accent/5" : "border-border"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                        {method.type === "Credit Card" ? (
                          <CreditCard className="w-6 h-6" />
                        ) : (
                          <Building className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {method.brand} •••• {method.last4}
                        </p>
                        <p className="text-sm text-muted-foreground">{method.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {method.isDefault && (
                        <Badge variant="outline" className="border-accent text-accent">
                          Default
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scholarships" className="space-y-6">
          {/* Scholarships */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Scholarship Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scholarships.map((scholarship, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-border bg-gradient-to-r from-accent/5 to-transparent"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                        <Award className="w-6 h-6 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{scholarship.name}</h4>
                        <p className="text-sm text-muted-foreground">{scholarship.period}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-accent">
                        ${scholarship.amount.toLocaleString()}
                      </span>
                      <Badge variant="outline" className="border-success text-success">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {scholarship.status.charAt(0).toUpperCase() + scholarship.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                ))}

                <div className="p-4 rounded-lg bg-muted/50 mt-6">
                  <h4 className="font-semibold mb-2">Total Scholarship Benefit</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Annual Savings</span>
                    <span className="text-3xl font-bold text-accent">
                      ${totalScholarship.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
