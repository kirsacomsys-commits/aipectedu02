import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  Calendar,
  CreditCard,
  Fingerprint,
  QrCode,
  BookOpen,
  Video,
  Shield,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  School,
  Star,
  Globe,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description: "Complete student lifecycle management from enrollment to graduation with digital records.",
  },
  {
    icon: Calendar,
    title: "Smart Attendance",
    description: "Biometric, QR code, and facial recognition powered attendance tracking in real-time.",
  },
  {
    icon: CreditCard,
    title: "Fee Collection",
    description: "Seamless payment gateway integration with UPI, cards, wallets, and net banking.",
  },
  {
    icon: BookOpen,
    title: "Learning Management",
    description: "Comprehensive LMS with courses, assessments, live classes, and progress tracking.",
  },
  {
    icon: GraduationCap,
    title: "Parent Portal",
    description: "Keep parents informed with grades, attendance, communication, and fee updates.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Data-driven insights with predictive analytics and customizable reports.",
  },
];

const stats = [
  { value: "50K+", label: "Students Managed" },
  { value: "1000+", label: "Institutions" },
  { value: "99.9%", label: "Uptime" },
  { value: "4.9/5", label: "User Rating" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <School className="w-6 h-6 text-accent-foreground" />
            </div>
            <span className="font-bold text-xl">EduManager</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#modules" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Modules
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
            <a href="#contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </a>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/dashboard">Login</Link>
            </Button>
            <Button variant="gradient" asChild>
              <Link to="/dashboard">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto text-center max-w-4xl">
          <Badge className="mb-6 bg-accent/10 text-accent border-accent/20 py-1.5 px-4">
            <Star className="w-3.5 h-3.5 mr-1" />
            Trusted by 1000+ Educational Institutions
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Complete Educational
            <span className="block mt-2 bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent">
              Management Platform
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Transform your institution with our all-in-one solution for student management, 
            attendance tracking, fee collection, and comprehensive learning management.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" variant="hero" className="gap-2" asChild>
              <Link to="/dashboard">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" className="gap-2">
              <Video className="w-5 h-5" />
              Watch Demo
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-16 border-t border-border">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl sm:text-4xl font-bold text-accent">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-accent/10 text-accent border-accent/20">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive suite of tools designed specifically for educational institutions
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-card rounded-xl p-6 shadow-sm border border-border hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Modules Section */}
      <section id="modules" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-accent/10 text-accent border-accent/20">Key Modules</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Advanced Biometric & Device Integration
              </h2>
              <p className="text-muted-foreground mb-8">
                Our platform seamlessly integrates with various hardware devices for secure authentication 
                and automated attendance tracking.
              </p>
              
              <div className="space-y-4">
                {[
                  { icon: Fingerprint, title: "Fingerprint Scanners", desc: "Multi-vendor biometric device support" },
                  { icon: QrCode, title: "QR/Barcode Readers", desc: "Fast student identification and check-ins" },
                  { icon: Shield, title: "Facial Recognition", desc: "AI-powered contactless verification" },
                  { icon: Smartphone, title: "Mobile Integration", desc: "Native apps for iOS and Android" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-medium">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-accent/20 to-primary/10 rounded-2xl flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4 p-8">
                  {[Fingerprint, QrCode, Shield, Globe].map((Icon, index) => (
                    <div
                      key={index}
                      className="w-24 h-24 bg-card rounded-xl shadow-lg flex items-center justify-center animate-float"
                      style={{ animationDelay: `${index * 0.5}s` }}
                    >
                      <Icon className="w-10 h-10 text-accent" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Transform Your Institution?
          </h2>
          <p className="text-primary-foreground/80 mb-8">
            Join thousands of schools and colleges already using EduManager to streamline 
            their operations and enhance student success.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" variant="hero" className="bg-accent text-accent-foreground" asChild>
              <Link to="/dashboard">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button size="xl" variant="hero-outline" className="border-primary-foreground/30 text-primary-foreground">
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                <School className="w-6 h-6 text-accent-foreground" />
              </div>
              <span className="font-bold text-xl">EduManager</span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              © 2025 EduManager. All rights reserved.
            </p>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
