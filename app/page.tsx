"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  CreditCard,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Phone,
  Building2,
  User,
  HelpCircle,
  LogOut,
  Shield,
  Send,
  Search,
  Filter,
  Bell,
  ChevronRight,
  X,
  Briefcase,
  ArrowLeft,
  ArrowRight,
  CheckCheck,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

type Screen =
  | "apps-list" // New main entry point
  | "ping-auth" // Ping ID authentication
  | "ping-authenticated" // Post-auth confirmation
  | "employee-dashboard"
  | "employee-nrp-lookup" // Simplified NRP-only lookup
  | "employee-account-select" // New account selection screen
  | "employee-transaction-select" // New transaction selection screen
  | "employee-reason-select" // Updated reason selection with auto-classification
  | "employee-upload"
  | "employee-confirmation"
  | "chb-officer-dashboard"
  | "chb-officer-claim-lookup"
  | "chb-officer-review"
  | "chb-officer-template"
  | "chb-officer-submit"
  | "chb-officer-response"

// Sample data
const transactions = [
  {
    id: "TXN-2025-001234",
    date: "2025-01-15",
    merchant: "Amazon.com",
    amount: 124.99,
    currency: "€",
    card: "**** **** **** 4532",
    cardType: "Visa",
    status: "Posted",
  },
  {
    id: "TXN-2025-001235",
    date: "2025-01-14",
    merchant: "Netflix",
    amount: 15.99,
    currency: "€",
    card: "**** **** **** 4532",
    cardType: "Visa",
    status: "Posted",
  },
  {
    id: "TXN-2025-001236",
    date: "2025-01-13",
    merchant: "Uber",
    amount: 32.5,
    currency: "€",
    card: "**** **** **** 8901",
    cardType: "Mastercard",
    status: "Posted",
  },
  {
    id: "TXN-2025-001237",
    date: "2025-01-12",
    merchant: "Booking.com",
    amount: 450.0,
    currency: "€",
    card: "**** **** **** 4532",
    cardType: "Visa",
    status: "Posted",
  },
]

const reasonOptions = [
  { value: "unauthorized", label: "Unauthorized Transaction", type: "fraud" as const },
  { value: "card-stolen", label: "Card Stolen/Lost", type: "fraud" as const },
  { value: "fraud-activity", label: "Fraudulent Activity", type: "fraud" as const },
  { value: "not-received", label: "Goods/Services Not Received", type: "non-fraud" as const },
  { value: "defective", label: "Defective/Not as Described", type: "non-fraud" as const },
  { value: "duplicate", label: "Duplicate Charge", type: "non-fraud" as const },
  { value: "cancelled", label: "Cancelled Service Still Charged", type: "non-fraud" as const },
  { value: "wrong-amount", label: "Incorrect Amount Charged", type: "non-fraud" as const },
]

const clientAccounts = [
  { id: "ACC-001", type: "ALL", number: "AL35202111090000000001234567", balance: "€5,432.10" },
  { id: "ACC-002", type: "EUR", number: "AL35202111090000000007654321", balance: "€2,150.00" },
  { id: "ACC-003", type: "Debit Card", number: "**** **** **** 4532", balance: "€1,200.50" },
  { id: "ACC-004", type: "Credit Card", number: "**** **** **** 8901", balance: "€3,500.00" },
]

// Mock claim data for CHB Officer screens
const mockClaimData = {
  claimId: "CLM-2025-789456",
  clientId: "NRP-123456789",
  clientName: "John",
  clientSurname: "Doe",
  cardNumber: "**** **** **** 4532",
  merchantName: "Amazon.com",
  mcc: "5999",
  arn: "9876543210987654",
  originalAmount: 124.99,
  originalCurrency: "€",
  billingAmount: 124.99,
  billingCurrency: "€",
  transactionDate: "2025-01-15",
  submittedDate: "2025-01-16",
}

export default function ChargebackApp() {
  const { toast } = useToast()

  const [currentScreen, setCurrentScreen] = useState<Screen>("apps-list")
  const [userRole, setUserRole] = useState<"employee" | "chb-officer" | "">("")
  const [selectedTransaction, setSelectedTransaction] = useState(transactions[0])
  const [selectedReason, setSelectedReason] = useState("")
  const [comments, setComments] = useState("")
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([])
  const [claimId] = useState("CLM-2025-789456")

  // Employee state
  const [employeeName] = useState("Sarah Johnson")
  const [employeeId] = useState("EMP-4521")
  const [clientNRP, setClientNRP] = useState("")
  const [clientData, setClientData] = useState<any>(null)
  const [selectedAccount, setSelectedAccount] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // CHB Officer state
  const [chbOfficerName] = useState("Maria Kovacs")
  const [chbOfficerId] = useState("CHB-7821")
  const [claimLookupId, setClaimLookupId] = useState("")
  const [fraudClassification, setFraudClassification] = useState<"fraud" | "non-fraud" | "">("")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [mcvcResponse, setMcvcResponse] = useState<"approved" | "rejected" | "pending">("pending")
  const [officerNotes, setOfficerNotes] = useState("")
  const [notifications, setNotifications] = useState([
    { id: 1, message: "New case CLM-2025-789456 assigned", time: "2 min ago", read: false },
    { id: 2, message: "Case CLM-2025-789455 requires review", time: "15 min ago", read: false },
    { id: 3, message: "MC/VC response received for CLM-2025-789450", time: "1 hour ago", read: true },
  ])
  const [showNotifications, setShowNotifications] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleReasonSelect = (reason: string) => {
    setSelectedReason(reason)
    const reasonData = reasonOptions.find((r) => r.value === reason)
    if (reasonData) {
      setFraudClassification(reasonData.type)
      const cardType = selectedTransaction.cardType
      const templateName = `${reasonData.type === "fraud" ? "Fraud" : "Non-Fraud"} Template - ${cardType}`
      setSelectedTemplate(templateName)

      toast({
        title: "Template Auto-Generated",
        description: `${templateName} has been prepared for this case.`,
      })
    }
  }

  const handleNRPLookup = () => {
    if (clientNRP.trim()) {
      // Simulate fetching client data
      setClientData({
        name: "John Doe",
        nrp: clientNRP,
        accounts: clientAccounts,
      })
      setCurrentScreen("employee-account-select")
      toast({
        title: "Client Found",
        description: `Client information loaded for NRP: ${clientNRP}`,
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#FFD400] rounded-lg flex items-center justify-center">
                <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-black">Digital Banking</h1>
                <p className="text-xs text-gray-600 hidden sm:block">
                  {currentScreen.startsWith("chb-officer")
                    ? "CHB Officer Portal - Claim Review System"
                    : currentScreen.startsWith("employee")
                      ? "Employee Portal - Chargeback System"
                      : "Chargeback Portal"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {currentScreen.startsWith("chb-officer") && (
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="gap-2 bg-transparent relative"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </Button>

                  {showNotifications && (
                    <div className="absolute right-0 top-12 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                      <div className="p-4 border-b border-gray-200">
                        <h3 className="font-semibold text-black">Notifications</h3>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                              !notif.read ? "bg-blue-50" : ""
                            }`}
                            onClick={() => {
                              setNotifications(notifications.map((n) => (n.id === notif.id ? { ...n, read: true } : n)))
                            }}
                          >
                            <p className="text-sm text-black">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentScreen === "apps-list" && (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-black mb-4">Available Web Applications</h2>
              <p className="text-gray-600">Select an application to access</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card
                className="p-8 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-[#FFD400] group"
                onClick={() => setCurrentScreen("ping-auth")}
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-[#FFD400]/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#FFD400]/30 transition-colors">
                    <CreditCard className="w-10 h-10 text-[#FFD400]" />
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-3">Chargeback Claims</h3>
                  <p className="text-gray-600 mb-6">File and manage chargeback claims for disputed transactions</p>
                  <div className="flex items-center justify-center gap-2 text-[#FFD400] font-semibold">
                    <span>Open Application</span>
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-8 opacity-50 cursor-not-allowed border-2">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Briefcase className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-400 mb-3">Other Applications</h3>
                  <p className="text-gray-400 mb-6">Additional banking applications coming soon</p>
                  <div className="flex items-center justify-center gap-2 text-gray-400 font-semibold">
                    <span>Coming Soon</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {currentScreen === "ping-auth" && (
          <div className="max-w-md mx-auto animate-in fade-in duration-500">
            <Card className="p-8 shadow-sm">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-black mb-2">Sign in to access the Chargeback System</h2>
                <p className="text-sm text-gray-600">Secure authentication required</p>
              </div>

              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                size="lg"
                onClick={() => setCurrentScreen("ping-authenticated")}
              >
                <Shield className="w-5 h-5 mr-2" />
                Sign in with Ping ID
              </Button>

              <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                <p className="text-xs text-gray-600">Authorized Personnel Only</p>
                <p className="text-xs text-gray-500 mt-1">For demo purposes, click the button to continue</p>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "ping-authenticated" && (
          <div className="max-w-md mx-auto animate-in fade-in duration-500">
            <Card className="p-8 shadow-sm border-2 border-green-200 bg-green-50/30">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-black mb-2">✅ Ping ID Authenticated</h2>
                <p className="text-sm text-gray-600">Authentication successful</p>
              </div>

              <div className="space-y-4">
                <p className="text-center text-gray-700 mb-6">Select your role to continue:</p>

                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  size="lg"
                  onClick={() => {
                    setUserRole("employee")
                    setCurrentScreen("employee-dashboard")
                  }}
                >
                  <Building2 className="w-5 h-5 mr-2" />
                  Employee (Branch)
                </Button>

                <Button
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                  size="lg"
                  onClick={() => {
                    setUserRole("chb-officer")
                    setCurrentScreen("chb-officer-dashboard")
                  }}
                >
                  <Shield className="w-5 h-5 mr-2" />
                  CHB Officer
                </Button>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-dashboard" && (
          <div className="animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-black mb-2">Welcome, {employeeName}</h2>
                <p className="text-gray-600">Employee ID: {employeeId}</p>
              </div>
              <Button variant="outline" className="gap-2 bg-transparent" onClick={() => setCurrentScreen("apps-list")}>
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Active Cases</p>
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-3xl font-bold text-gray-900">12</p>
                <p className="text-xs text-gray-600 mt-1">Assigned to you</p>
              </Card>

              <Card className="p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Pending Review</p>
                  <Clock className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-3xl font-bold text-[#FFD400]">5</p>
                <p className="text-xs text-gray-600 mt-1">Awaiting action</p>
              </Card>

              <Card className="p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Resolved Today</p>
                  <CheckCircle2 className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-3xl font-bold text-green-600">8</p>
                <p className="text-xs text-gray-600 mt-1">Completed cases</p>
              </Card>
            </div>

            <Card
              className="p-8 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-[#FFD400] group"
              onClick={() => setCurrentScreen("employee-nrp-lookup")}
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-[#FFD400]/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#FFD400]/30 transition-colors">
                  <Phone className="w-10 h-10 text-[#FFD400]" />
                </div>
                <h3 className="text-2xl font-bold text-black mb-3">File New Chargeback Claim</h3>
                <p className="text-gray-600 mb-6">Help a client file a chargeback claim for a disputed transaction</p>
                <div className="flex items-center justify-center gap-2 text-[#FFD400] font-semibold">
                  <span>Start New Claim</span>
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-nrp-lookup" && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            <Button
              variant="outline"
              className="mb-6 gap-2 bg-transparent"
              onClick={() => setCurrentScreen("employee-dashboard")}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to Dashboard
            </Button>

            <Card className="p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-black mb-6">Client Information</h2>
              <p className="text-gray-600 mb-8">Enter the client's NRP to retrieve their information</p>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="client-nrp" className="text-base font-semibold">
                    Client NRP <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="client-nrp"
                    placeholder="Enter client NRP"
                    className="mt-2 text-lg"
                    value={clientNRP}
                    onChange={(e) => setClientNRP(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleNRPLookup()
                      }
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    The system will automatically fetch all client information and available accounts
                  </p>
                </div>

                <Button
                  className="w-full bg-[#FFD400] hover:bg-[#FFD400]/90 text-black font-semibold"
                  size="lg"
                  onClick={handleNRPLookup}
                  disabled={!clientNRP.trim()}
                >
                  <Search className="w-5 h-5 mr-2" />
                  Fetch Client Information
                </Button>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-account-select" && clientData && (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <Button
              variant="outline"
              className="mb-6 gap-2 bg-transparent"
              onClick={() => setCurrentScreen("employee-nrp-lookup")}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to NRP Lookup
            </Button>

            <Card className="p-8 shadow-sm mb-6">
              <h3 className="text-xl font-bold text-black mb-4">Client Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Name</p>
                  <p className="font-semibold text-black">{clientData.name}</p>
                </div>
                <div>
                  <p className="text-gray-600">NRP</p>
                  <p className="font-semibold text-black">{clientData.nrp}</p>
                </div>
              </div>
            </Card>

            <Card className="p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-black mb-6">Select Account</h2>
              <p className="text-gray-600 mb-8">Choose the account associated with the disputed transaction</p>

              <div className="space-y-4">
                {clientData.accounts.map((account: any) => (
                  <Card
                    key={account.id}
                    className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-[#FFD400] group"
                    onClick={() => {
                      setSelectedAccount(account)
                      setCurrentScreen("employee-transaction-select")
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-black mb-2">{account.type}</h3>
                        <p className="text-gray-600 text-sm mb-1">{account.number}</p>
                        <p className="text-sm text-gray-500">Balance: {account.balance}</p>
                      </div>
                      <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-[#FFD400]" />
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-transaction-select" && (
          <div className="animate-in fade-in duration-500">
            <Button
              variant="outline"
              className="mb-6 gap-2 bg-transparent"
              onClick={() => setCurrentScreen("employee-account-select")}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to Account Selection
            </Button>

            <Card className="p-6 sm:p-8 shadow-sm">
              <h2 className="text-2xl sm:text-3xl font-bold text-black mb-2">Select Disputed Transaction</h2>
              <p className="text-gray-600 mb-8">Choose the transaction the client wants to dispute</p>

              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search transactions..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Filter className="w-4 h-4" />
                  <span className="hidden sm:inline">Filter</span>
                </Button>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Merchant</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Card</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Transaction ID</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 text-sm text-gray-900">{transaction.date}</td>
                        <td className="py-4 px-4 text-sm text-gray-900">{transaction.merchant}</td>
                        <td className="py-4 px-4 text-sm font-semibold text-gray-900">
                          {transaction.currency}
                          {transaction.amount}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600">{transaction.card}</td>
                        <td className="py-4 px-4 text-sm text-gray-600">{transaction.id}</td>
                        <td className="py-4 px-4">
                          <Button
                            size="sm"
                            className="bg-[#FFD400] hover:bg-[#FFD400]/90 text-black"
                            onClick={() => {
                              setSelectedTransaction(transaction)
                              setCurrentScreen("employee-reason-select")
                            }}
                          >
                            Select
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-4">
                {transactions.map((transaction) => (
                  <Card key={transaction.id} className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-black">{transaction.merchant}</p>
                        <p className="text-sm text-gray-600">{transaction.date}</p>
                      </div>
                      <p className="font-bold text-black">
                        {transaction.currency}
                        {transaction.amount}
                      </p>
                    </div>
                    <div className="space-y-1 mb-4">
                      <p className="text-sm text-gray-600">Card: {transaction.card}</p>
                      <p className="text-sm text-gray-600">ID: {transaction.id}</p>
                    </div>
                    <Button
                      size="sm"
                      className="w-full bg-[#FFD400] hover:bg-[#FFD400]/90 text-black"
                      onClick={() => {
                        setSelectedTransaction(transaction)
                        setCurrentScreen("employee-reason-select")
                      }}
                    >
                      Select Transaction
                    </Button>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-reason-select" && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            <Button
              variant="outline"
              className="mb-6 gap-2 bg-transparent"
              onClick={() => setCurrentScreen("employee-transaction-select")}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to Transaction Selection
            </Button>

            <Card className="p-6 sm:p-8 shadow-sm mb-6">
              <h3 className="text-lg font-bold text-black mb-4">Selected Transaction</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Merchant</p>
                  <p className="font-semibold text-black">{selectedTransaction.merchant}</p>
                </div>
                <div>
                  <p className="text-gray-600">Amount</p>
                  <p className="font-semibold text-black">
                    {selectedTransaction.currency}
                    {selectedTransaction.amount}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Date</p>
                  <p className="font-semibold text-black">{selectedTransaction.date}</p>
                </div>
                <div>
                  <p className="text-gray-600">Card Type</p>
                  <p className="font-semibold text-black">{selectedTransaction.cardType}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 sm:p-8 shadow-sm">
              <h2 className="text-2xl sm:text-3xl font-bold text-black mb-2">Reason for Claim</h2>
              <p className="text-gray-600 mb-8">Select the reason for disputing this transaction</p>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="reason" className="text-base font-semibold">
                    Dispute Reason <span className="text-red-500">*</span>
                  </Label>
                  <Select value={selectedReason} onValueChange={handleReasonSelect}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select a reason" />
                    </SelectTrigger>
                    <SelectContent>
                      {reasonOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedReason && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg animate-in fade-in duration-300">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-blue-900 mb-2">Auto-Classification Complete</p>
                        <div className="space-y-1 text-sm text-blue-800">
                          <p>
                            <span className="font-semibold">Type:</span>{" "}
                            <span
                              className={`px-2 py-1 rounded ${
                                fraudClassification === "fraud"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {fraudClassification === "fraud" ? "Fraud (F)" : "Non-Fraud (NF)"}
                            </span>
                          </p>
                          <p>
                            <span className="font-semibold">Card Scheme:</span> {selectedTransaction.cardType}
                          </p>
                          <p>
                            <span className="font-semibold">Template:</span> {selectedTemplate}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="comments" className="text-base font-semibold">
                    Additional Comments
                  </Label>
                  <Textarea
                    id="comments"
                    placeholder="Provide any additional details about the dispute..."
                    className="mt-2 min-h-32"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />
                </div>

                <Button
                  className="w-full bg-[#FFD400] hover:bg-[#FFD400]/90 text-black font-semibold"
                  size="lg"
                  onClick={() => setCurrentScreen("employee-upload")}
                  disabled={!selectedReason}
                >
                  Continue to Document Upload
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-upload" && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            <Button
              variant="outline"
              className="mb-6 gap-2 bg-transparent"
              onClick={() => setCurrentScreen("employee-reason-select")}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back
            </Button>

            <Card className="p-6 sm:p-8 shadow-sm">
              <h2 className="text-2xl sm:text-3xl font-bold text-black mb-2">Upload Supporting Documents</h2>
              <p className="text-gray-600 mb-8">
                Upload any documents that support the chargeback claim (receipts, emails, etc.)
              </p>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 sm:p-12 text-center hover:border-[#FFD400] transition-colors cursor-pointer mb-6">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-semibold mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">PDF, JPG, PNG up to 10MB</p>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-black mb-3">Uploaded Files</h3>
                  <div className="space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <span className="text-sm text-gray-700">{file}</span>
                        </div>
                        <button className="text-red-500 hover:text-red-700">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setCurrentScreen("employee-confirmation")}
                >
                  Skip for Now
                </Button>
                <Button
                  className="flex-1 bg-[#FFD400] hover:bg-[#FFD400]/90 text-black font-semibold"
                  onClick={() => {
                    setUploadedFiles(["receipt.pdf", "email-confirmation.pdf"])
                    setTimeout(() => setCurrentScreen("employee-confirmation"), 500)
                  }}
                >
                  Upload & Continue
                </Button>
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "employee-confirmation" && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            <Card className="p-6 sm:p-8 shadow-sm border-2 border-green-200 bg-green-50/30">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-black mb-2">Claim Submitted Successfully</h2>
                <p className="text-gray-600">The chargeback claim has been filed and assigned to CHB Team</p>
              </div>

              <div className="bg-white rounded-lg p-6 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Claim ID</p>
                    <p className="font-bold text-black text-lg">{claimId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Status</p>
                    <p className="font-semibold text-yellow-600">Pending CHB Review</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Client</p>
                    <p className="font-semibold text-black">{clientData?.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Filed By</p>
                    <p className="font-semibold text-black">{employeeName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Transaction</p>
                    <p className="font-semibold text-black">{selectedTransaction.merchant}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Amount</p>
                    <p className="font-semibold text-black">
                      {selectedTransaction.currency}
                      {selectedTransaction.amount}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Classification</p>
                    <p
                      className={`font-semibold ${fraudClassification === "fraud" ? "text-red-600" : "text-blue-600"}`}
                    >
                      {fraudClassification === "fraud" ? "Fraud (F)" : "Non-Fraud (NF)"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Template</p>
                    <p className="font-semibold text-black">{selectedTemplate}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    setCurrentScreen("employee-dashboard")
                    setClientNRP("")
                    setClientData(null)
                    setSelectedAccount(null)
                    setSelectedReason("")
                    setComments("")
                    setUploadedFiles([])
                  }}
                >
                  Back to Dashboard
                </Button>
                <Button
                  className="flex-1 bg-[#FFD400] hover:bg-[#FFD400]/90 text-black font-semibold"
                  onClick={() => {
                    setCurrentScreen("employee-nrp-lookup")
                    setClientNRP("")
                    setClientData(null)
                    setSelectedAccount(null)
                    setSelectedReason("")
                    setComments("")
                    setUploadedFiles([])
                  }}
                >
                  File Another Claim
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* CHB Officer Screens - Keep existing structure but update some logic */}
        {currentScreen === "chb-officer-dashboard" && (
          <div className="animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-black mb-2">CHB Officer Dashboard</h2>
                <p className="text-gray-600">
                  Welcome, {chbOfficerName} (ID: {chbOfficerId})
                </p>
              </div>
              <Button variant="outline" className="gap-2 bg-transparent" onClick={() => setCurrentScreen("apps-list")}>
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="p-6 shadow-sm bg-yellow-50 border-yellow-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Pending Review</p>
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <p className="text-3xl font-bold text-yellow-700">8</p>
                <p className="text-xs text-gray-600 mt-1">Awaiting classification</p>
              </Card>

              <Card className="p-6 shadow-sm bg-red-50 border-red-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Fraud Cases</p>
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <p className="text-3xl font-bold text-red-700">3</p>
                <p className="text-xs text-gray-600 mt-1">Classified as fraud</p>
              </Card>

              <Card className="p-6 shadow-sm bg-blue-50 border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Non-Fraud Cases</p>
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-blue-700">12</p>
                <p className="text-xs text-gray-600 mt-1">Legitimate disputes</p>
              </Card>

              <Card className="p-6 shadow-sm bg-green-50 border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Submitted to MC/VC</p>
                  <Send className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-green-700">15</p>
                <p className="text-xs text-gray-600 mt-1">Awaiting response</p>
              </Card>
            </div>

            <Card className="p-8 shadow-sm bg-yellow-50/50 border-2 border-yellow-200 mb-6">
              <h3 className="text-2xl font-bold text-black mb-6">Claim Lookup</h3>
              <p className="text-gray-600 mb-6">Enter a Claim ID or Client ID (NRP) to review a case</p>

              <div className="flex gap-4">
                <Input
                  placeholder="Enter Claim ID or Client NRP..."
                  className="flex-1 bg-white"
                  value={claimLookupId}
                  onChange={(e) => setClaimLookupId(e.target.value)}
                />
                <Button
                  className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-8"
                  onClick={() => {
                    if (claimLookupId.trim()) {
                      setCurrentScreen("chb-officer-review")
                      toast({
                        title: "Claim Found",
                        description: `Loading details for ${claimLookupId}`,
                      })
                    }
                  }}
                >
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </div>
            </Card>

            <Card className="p-8 shadow-sm">
              <h3 className="text-xl font-bold text-black mb-6">Recent Cases</h3>
              <div className="space-y-4">
                {[
                  { id: claimId, client: "John Doe", amount: "€124.99", status: "Pending Review", type: "fraud" },
                  {
                    id: "CLM-2025-789455",
                    client: "Jane Smith",
                    amount: "€89.50",
                    status: "Under Review",
                    type: "non-fraud",
                  },
                  {
                    id: "CLM-2025-789454",
                    client: "Bob Johnson",
                    amount: "€250.00",
                    status: "Submitted to MC",
                    type: "fraud",
                  },
                ].map((claim) => (
                  <div
                    key={claim.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => {
                      setClaimLookupId(claim.id)
                      setCurrentScreen("chb-officer-review")
                    }}
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-black">{claim.id}</p>
                      <p className="text-sm text-gray-600">{claim.client}</p>
                    </div>
                    <div className="flex-1 text-center">
                      <p className="font-bold text-black">{claim.amount}</p>
                    </div>
                    <div className="flex-1 text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          claim.type === "fraud" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {currentScreen === "chb-officer-claim-lookup" && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => setCurrentScreen("chb-officer-dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-black mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-black mb-2">Claim Review & Classification</h2>
              <p className="text-gray-600">Review claim details and classify as Fraud or Non-Fraud</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="p-6 shadow-sm bg-yellow-50 border-yellow-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Claim ID</p>
                  <FileText className="w-5 h-5 text-yellow-600" />
                </div>
                <p className="text-xl font-bold text-gray-900 font-mono">{mockClaimData.claimId}</p>
              </Card>

              <Card className="p-6 shadow-sm bg-blue-50 border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Client ID (NRP)</p>
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-xl font-bold text-gray-900 font-mono">{mockClaimData.clientId}</p>
              </Card>

              <Card className="p-6 shadow-sm bg-green-50 border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Assigned To</p>
                  <Shield className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">{chbOfficerName}</p>
              </Card>
            </div>

            <Card className="p-8 shadow-sm mb-6">
              <h3 className="text-xl font-bold text-black mb-6">Client & Transaction Information</h3>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <tbody className="divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700 w-1/3">Client Name</td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {mockClaimData.clientName} {mockClaimData.clientSurname}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Card Number</td>
                      <td className="px-4 py-4 text-sm text-gray-900 font-mono">{mockClaimData.cardNumber}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Merchant Name</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{mockClaimData.merchantName}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">MCC (Merchant Category Code)</td>
                      <td className="px-4 py-4 text-sm text-gray-900 font-mono">{mockClaimData.mcc}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">ARN (Acquirer Reference Number)</td>
                      <td className="px-4 py-4 text-sm text-gray-900 font-mono">{mockClaimData.arn}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Original Amount</td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {mockClaimData.originalAmount} {mockClaimData.originalCurrency}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Billing Amount</td>
                      <td className="px-4 py-4 text-sm text-gray-900 font-semibold">
                        {mockClaimData.billingAmount} {mockClaimData.billingCurrency}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Transaction Date</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{mockClaimData.transactionDate}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">Claim Submitted Date</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{mockClaimData.submittedDate}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="p-8 shadow-sm bg-yellow-50/50 border-2 border-yellow-300">
              <h3 className="text-xl font-bold text-black mb-6 flex items-center gap-2">
                <Shield className="w-6 h-6 text-yellow-600" />
                Fraud Classification
              </h3>

              <RadioGroup value={fraudClassification} onValueChange={(value) => setFraudClassification(value as any)}>
                <div className="space-y-4">
                  <label
                    className={`flex items-start gap-4 p-6 border-2 rounded-lg cursor-pointer transition-all ${
                      fraudClassification === "fraud"
                        ? "border-red-500 bg-red-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <RadioGroupItem value="fraud" className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <p className="font-bold text-gray-900 text-lg">Fraud</p>
                      </div>
                      <p className="text-sm text-gray-600">
                        This transaction is fraudulent or unauthorized. Will use Fraud Template A.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-4 p-6 border-2 rounded-lg cursor-pointer transition-all ${
                      fraudClassification === "non-fraud"
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <RadioGroupItem value="non-fraud" className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        <p className="font-bold text-gray-900 text-lg">Non-Fraud</p>
                      </div>
                      <p className="text-sm text-gray-600">
                        This is a legitimate dispute (service not received, wrong amount, etc.). Will use Non-Fraud
                        Template B.
                      </p>
                    </div>
                  </label>
                </div>
              </RadioGroup>

              <div className="mt-6">
                <Label htmlFor="officer-notes" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Officer Notes & Analysis
                </Label>
                <Textarea
                  id="officer-notes"
                  placeholder="Add your analysis, observations, and reasoning for the classification..."
                  value={officerNotes}
                  onChange={(e) => setOfficerNotes(e.target.value)}
                  rows={4}
                  className="resize-none bg-white"
                />
              </div>

              <Button
                className="w-full mt-6 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                size="lg"
                onClick={() => {
                  if (fraudClassification === "fraud") {
                    setSelectedTemplate("Fraud Template A")
                  } else if (fraudClassification === "non-fraud") {
                    setSelectedTemplate("Non-Fraud Template B")
                  }
                  setCurrentScreen("chb-officer-review")
                }}
                disabled={!fraudClassification}
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                Generate Template & Continue
              </Button>
            </Card>
          </div>
        )}

        {currentScreen === "chb-officer-review" && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => setCurrentScreen("chb-officer-claim-lookup")}
              className="flex items-center gap-2 text-gray-600 hover:text-black mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Classification
            </button>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-black mb-2">Template Generated</h2>
              <p className="text-gray-600">Review the auto-generated template before submission</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card
                className={`p-6 shadow-sm ${fraudClassification === "fraud" ? "bg-red-50 border-red-300 border-2" : "bg-blue-50 border-blue-300 border-2"}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Classification</p>
                  {fraudClassification === "fraud" ? (
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <p
                  className={`text-2xl font-bold ${fraudClassification === "fraud" ? "text-red-700" : "text-blue-700"}`}
                >
                  {fraudClassification === "fraud" ? "FRAUD" : "NON-FRAUD"}
                </p>
              </Card>

              <Card className="p-6 shadow-sm bg-yellow-50 border-yellow-300 border-2">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Template Used</p>
                  <FileText className="w-5 h-5 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold text-yellow-700">{selectedTemplate}</p>
              </Card>
            </div>

            <Card className="p-8 shadow-sm mb-6">
              <h3 className="text-xl font-bold text-black mb-6">Generated Claim Document</h3>

              <div className="bg-white border-2 border-gray-200 rounded-lg p-6 space-y-4 font-mono text-sm">
                <div className="border-b pb-4">
                  <p className="font-bold text-lg mb-2">CHARGEBACK CLAIM DOCUMENT</p>
                  <p className="text-gray-600">Template: {selectedTemplate}</p>
                </div>

                <div className="space-y-2">
                  <p>
                    <strong>Claim ID:</strong> {mockClaimData.claimId}
                  </p>
                  <p>
                    <strong>Client ID (NRP):</strong> {mockClaimData.clientId}
                  </p>
                  <p>
                    <strong>Client Name:</strong> {mockClaimData.clientName} {mockClaimData.clientSurname}
                  </p>
                  <p>
                    <strong>Card Number:</strong> {mockClaimData.cardNumber}
                  </p>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <p className="font-bold">TRANSACTION DETAILS:</p>
                  <p>
                    <strong>Merchant:</strong> {mockClaimData.merchantName}
                  </p>
                  <p>
                    <strong>MCC:</strong> {mockClaimData.mcc}
                  </p>
                  <p>
                    <strong>ARN:</strong> {mockClaimData.arn}
                  </p>
                  <p>
                    <strong>Original Amount:</strong> {mockClaimData.originalAmount} {mockClaimData.originalCurrency}
                  </p>
                  <p>
                    <strong>Billing Amount:</strong> {mockClaimData.billingAmount} {mockClaimData.billingCurrency}
                  </p>
                  <p>
                    <strong>Transaction Date:</strong> {mockClaimData.transactionDate}
                  </p>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <p className="font-bold">CLASSIFICATION:</p>
                  <p className={fraudClassification === "fraud" ? "text-red-600" : "text-blue-600"}>
                    <strong>Type:</strong> {fraudClassification === "fraud" ? "FRAUD" : "NON-FRAUD"}
                  </p>
                  <p>
                    <strong>Reviewed By:</strong> {chbOfficerName} ({chbOfficerId})
                  </p>
                  <p>
                    <strong>Review Date:</strong> {new Date().toISOString().split("T")[0]}
                  </p>
                </div>

                {officerNotes && (
                  <div className="border-t pt-4">
                    <p className="font-bold mb-2">OFFICER NOTES:</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{officerNotes}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <p className="font-bold">SUBMISSION TARGET:</p>
                  <p>
                    <strong>Card Network:</strong> {mockClaimData.cardNumber.includes("4") ? "VISA" : "MasterCard"}
                  </p>
                  <p>
                    <strong>Status:</strong> Ready for Submission
                  </p>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => setCurrentScreen("chb-officer-claim-lookup")}
              >
                Edit Classification
              </Button>
              <Button
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                size="lg"
                onClick={() => setCurrentScreen("chb-officer-submit")}
              >
                <Send className="w-4 h-4 mr-2" />
                Submit to VISA/MasterCard
              </Button>
            </div>
          </div>
        )}

        {currentScreen === "chb-officer-submit" && (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <Card className="p-12 text-center shadow-sm">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                <Send className="w-10 h-10 text-green-600" />
              </div>

              <h2 className="text-3xl font-bold text-black mb-4">Submitting to Card Network...</h2>
              <p className="text-lg text-gray-600 mb-8">
                Your claim is being transmitted to {mockClaimData.cardNumber.includes("4") ? "VISA" : "MasterCard"}
              </p>

              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Validating claim data...</span>
                    <CheckCheck className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Encrypting transmission...</span>
                    <CheckCheck className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Sending to card network...</span>
                    <div className="w-5 h-5 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                </div>
              </div>

              <Button
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                size="lg"
                onClick={() => {
                  setMcvcResponse("approved")
                  setCurrentScreen("chb-officer-response")
                }}
              >
                Simulate Response Received
              </Button>

              <p className="text-xs text-gray-500 mt-4">
                In production, this would wait for actual VISA/MasterCard response
              </p>
            </Card>
          </div>
        )}

        {currentScreen === "chb-officer-response" && (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <button
              onClick={() => setCurrentScreen("chb-officer-dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-black mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>

            <Card className="p-12 text-center shadow-sm mb-6">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                  mcvcResponse === "approved" ? "bg-green-100" : "bg-red-100"
                }`}
              >
                {mcvcResponse === "approved" ? (
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                ) : (
                  <X className="w-10 h-10 text-red-600" />
                )}
              </div>

              <h2 className="text-3xl font-bold text-black mb-4">
                {mcvcResponse === "approved" ? "Claim Approved by Card Network" : "Claim Rejected by Card Network"}
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                {mockClaimData.cardNumber.includes("4") ? "VISA" : "MasterCard"} has reviewed and{" "}
                {mcvcResponse === "approved" ? "approved" : "rejected"} the chargeback claim
              </p>

              <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-bold text-lg mb-4">Response Details</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Claim ID:</span>
                    <span className="text-sm font-mono font-semibold">{mockClaimData.claimId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Card Network:</span>
                    <span className="text-sm font-semibold">
                      {mockClaimData.cardNumber.includes("4") ? "VISA" : "MasterCard"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Decision:</span>
                    <span
                      className={`text-sm font-bold ${mcvcResponse === "approved" ? "text-green-600" : "text-red-600"}`}
                    >
                      {mcvcResponse === "approved" ? "APPROVED" : "REJECTED"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Amount:</span>
                    <span className="text-sm font-semibold">
                      {mockClaimData.billingAmount} {mockClaimData.billingCurrency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Response Date:</span>
                    <span className="text-sm font-semibold">{new Date().toISOString().split("T")[0]}</span>
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card className="p-6 shadow-sm bg-blue-50 border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <Bell className="w-6 h-6 text-blue-600" />
                  <h3 className="font-bold text-lg">Client Notification</h3>
                </div>
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-gray-600 mb-2">Email sent to client:</p>
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    "Your chargeback claim {mockClaimData.claimId} has been{" "}
                    {mcvcResponse === "approved" ? "approved" : "rejected"} by{" "}
                    {mockClaimData.cardNumber.includes("4") ? "VISA" : "MasterCard"}."
                  </p>
                  <p className="text-xs text-gray-500">
                    Status: <span className="text-green-600 font-semibold">Sent</span>
                  </p>
                </div>
              </Card>

              <Card className="p-6 shadow-sm bg-yellow-50 border-yellow-200">
                <div className="flex items-center gap-3 mb-4">
                  <Bell className="w-6 h-6 text-yellow-600" />
                  <h3 className="font-bold text-lg">Officer Notification</h3>
                </div>
                <div className="bg-white rounded-lg p-4 border border-yellow-200">
                  <p className="text-sm text-gray-600 mb-2">System notification:</p>
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    "MC/VC Decision Received for claim {mockClaimData.claimId}. Status:{" "}
                    {mcvcResponse === "approved" ? "APPROVED" : "REJECTED"}"
                  </p>
                  <p className="text-xs text-gray-500">
                    Status: <span className="text-green-600 font-semibold">Delivered</span>
                  </p>
                </div>
              </Card>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => {
                  setFraudClassification("")
                  setOfficerNotes("")
                  setClaimLookupId("")
                  setCurrentScreen("chb-officer-dashboard")
                }}
              >
                Process Another Claim
              </Button>
              <Button
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                onClick={() => setCurrentScreen("chb-officer-dashboard")}
              >
                Return to Dashboard
              </Button>
            </div>
          </div>
        )}

        {/* Employee Screens - removed obsolete client-facing screens */}
        {currentScreen === "employee-login" && (
          <div className="max-w-md mx-auto animate-in fade-in duration-500">
            <Card className="p-8 shadow-sm">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-black mb-2">Employee Portal</h2>
                <p className="text-sm text-gray-600">Sign in to access the chargeback system</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="employee-id">Employee ID</Label>
                  <Input id="employee-id" placeholder="Enter your employee ID" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" placeholder="Enter your password" className="mt-1" />
                </div>
              </div>

              <Button
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                size="lg"
                onClick={() => setCurrentScreen("employee-dashboard")}
              >
                Sign In
              </Button>

              <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                <p className="text-xs text-gray-600">For demo purposes, click Sign In to continue</p>
              </div>
            </Card>
          </div>
        )}

        {/* Obsolete Employee Dashboard - replaced by updated version */}
        {/* {currentScreen === "employee-dashboard" && ( ... )} */}

        {/* Obsolete Client lookup and case form - replaced by NRP lookup */}
        {/* {currentScreen === "employee-client-lookup" && ( ... )} */}
        {/* {currentScreen === "employee-case-form" && ( ... )} */}

        {/* Obsolete Client-facing screens - removed */}
        {/* {currentScreen === "entry" && ( ... )} */}
        {/* {currentScreen === "call-center-info" && ( ... )} */}
        {/* {currentScreen === "start" && ( ... )} */}
        {/* {currentScreen === "select-transaction" && ( ... )} */}
        {/* {currentScreen === "reason" && ( ... )} */}
        {/* {currentScreen === "upload" && ( ... )} */}
        {/* {currentScreen === "confirmation" && ( ... )} */}
        {/* {currentScreen === "dashboard" && ( ... )} */}
        {/* {showStatusDetails && selectedStatusStep !== null && ( ... )} */}
        {/* {currentScreen === "notifications" && ( ... )} */}
      </main>
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 sm:mt-16 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs sm:text-sm text-gray-600">
          <p>© 2025 Digital Banking. All rights reserved.</p>
          <p className="mt-2">For assistance, contact our support team or visit our Help Center</p>
        </div>
      </footer>
    </div>
  )
}
