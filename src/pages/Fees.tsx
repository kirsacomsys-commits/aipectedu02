import { useState } from "react";
import {
  CreditCard,
  Download,
  Filter,
  Search,
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Receipt,
  Wallet,
  Building2,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const transactions = [
  {
    id: "TXN001",
    student: "Sarah Johnson",
    studentId: "STU001",
    amount: 1500,
    type: "Tuition Fee",
    method: "Credit Card",
    status: "Completed",
    date: "Dec 20, 2025",
  },
  {
    id: "TXN002",
    student: "Michael Chen",
    studentId: "STU002",
    amount: 250,
    type: "Exam Fee",
    method: "UPI",
    status: "Completed",
    date: "Dec 19, 2025",
  },
  {
    id: "TXN003",
    student: "Emma Williams",
    studentId: "STU003",
    amount: 1500,
    type: "Tuition Fee",
    method: "Net Banking",
    status: "Pending",
    date: "Dec 19, 2025",
  },
  {
    id: "TXN004",
    student: "James Rodriguez",
    studentId: "STU004",
    amount: 500,
    type: "Transport Fee",
    method: "Wallet",
    status: "Completed",
    date: "Dec 18, 2025",
  },
  {
    id: "TXN005",
    student: "Olivia Brown",
    studentId: "STU005",
    amount: 1750,
    type: "Tuition Fee",
    method: "Credit Card",
    status: "Failed",
    date: "Dec 18, 2025",
  },
];

const methodIcons = {
  "Credit Card": CreditCard,
  "UPI": Smartphone,
  "Net Banking": Building2,
  "Wallet": Wallet,
};

export default function Fees() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Fee Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage payments, transactions, and fee collection
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button className="gap-2" variant="gradient">
            <DollarSign className="w-4 h-4" />
            Collect Fee
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Collected</p>
              <p className="text-2xl font-bold">$78,500</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-success" />
            <span className="text-success">+12.5%</span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">$15,200</p>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            48 students with pending dues
          </div>
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overdue</p>
              <p className="text-2xl font-bold">$6,300</p>
            </div>
          </div>
          <div className="text-sm text-destructive">
            15 students need attention
          </div>
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <Receipt className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">This Month Target</p>
              <p className="text-2xl font-bold">$100,000</p>
            </div>
          </div>
          <Progress value={78.5} className="h-1.5 [&>div]:bg-accent" />
          <p className="text-xs text-muted-foreground mt-2">78.5% achieved</p>
        </div>
      </div>

      {/* Payment methods overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { method: "Credit/Debit Card", percentage: 45, icon: CreditCard, color: "text-info" },
          { method: "UPI Payments", percentage: 30, icon: Smartphone, color: "text-success" },
          { method: "Net Banking", percentage: 15, icon: Building2, color: "text-warning" },
          { method: "Digital Wallets", percentage: 10, icon: Wallet, color: "text-accent" },
        ].map((item) => (
          <div key={item.method} className="bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center gap-3 mb-2">
              <item.icon className={`w-5 h-5 ${item.color}`} />
              <span className="text-sm font-medium">{item.method}</span>
            </div>
            <p className="text-2xl font-bold">{item.percentage}%</p>
          </div>
        ))}
      </div>

      {/* Transactions */}
      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="all">All Transactions</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-[200px]"
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Fee Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="tuition">Tuition Fee</SelectItem>
                <SelectItem value="exam">Exam Fee</SelectItem>
                <SelectItem value="transport">Transport Fee</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="all" className="mt-4">
          <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Transaction ID</TableHead>
                  <TableHead className="font-semibold">Student</TableHead>
                  <TableHead className="font-semibold">Fee Type</TableHead>
                  <TableHead className="font-semibold">Amount</TableHead>
                  <TableHead className="font-semibold">Method</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => {
                  const MethodIcon = methodIcons[txn.method as keyof typeof methodIcons] || CreditCard;
                  
                  return (
                    <TableRow key={txn.id} className="hover:bg-muted/30">
                      <TableCell>
                        <span className="font-mono text-sm">{txn.id}</span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{txn.student}</p>
                          <p className="text-xs text-muted-foreground">{txn.studentId}</p>
                        </div>
                      </TableCell>
                      <TableCell>{txn.type}</TableCell>
                      <TableCell>
                        <span className="font-semibold">${txn.amount.toLocaleString()}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MethodIcon className="w-4 h-4 text-muted-foreground" />
                          {txn.method}
                        </div>
                      </TableCell>
                      <TableCell>{txn.date}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            txn.status === "Completed"
                              ? "bg-success/10 text-success border-success/20"
                              : txn.status === "Pending"
                              ? "bg-warning/10 text-warning border-warning/20"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                          }
                        >
                          {txn.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="pending">
          <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
            <p className="text-muted-foreground text-center py-8">
              Filtered pending transactions will appear here...
            </p>
          </div>
        </TabsContent>

        <TabsContent value="failed">
          <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
            <p className="text-muted-foreground text-center py-8">
              Failed transactions will appear here...
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
