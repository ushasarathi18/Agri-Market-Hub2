import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Sun, Moon, Menu, X, Leaf, Bot, ChevronDown, User, LogOut, LayoutDashboard, Package } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useLang, LANGUAGES, type Lang } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { lang, setLang, t } = useLang();
  const { count } = useCart();
  const [, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/products", label: t("products") },
    { href: "/schemes", label: t("schemes") },
    { href: "/disease-detect", label: t("disease") },
    { href: "/chatbot", label: t("chatbot") },
  ];

  const handleLogout = () => { logout(); setLocation("/"); };

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-['Poppins'] hidden sm:block">AgriMarket</span>
            <span className="text-xs text-muted-foreground hidden sm:block font-normal">2026</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="px-3 py-2 rounded-md text-sm font-medium text-foreground/80 hover:text-primary hover:bg-accent transition-colors">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Language selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden sm:flex gap-1 text-xs font-medium" data-testid="language-selector">
                  {LANGUAGES.find((l) => l.code === lang)?.native}
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {LANGUAGES.map((l) => (
                  <DropdownMenuItem key={l.code} onClick={() => setLang(l.code as Lang)} className={lang === l.code ? "bg-accent text-primary font-semibold" : ""}>
                    <span className="text-base mr-2">{l.native}</span>
                    <span className="text-xs text-muted-foreground">{l.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme toggle */}
            <Button variant="ghost" size="icon" onClick={toggle} data-testid="theme-toggle" className="rounded-full">
              {theme === "dark" ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
            </Button>

            {/* Cart */}
            {user?.role === "user" && (
              <Button variant="ghost" size="icon" onClick={() => setLocation("/cart")} className="relative rounded-full" data-testid="cart-button">
                <ShoppingCart className="w-5 h-5" />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Button>
            )}

            {/* User menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2 rounded-full" data-testid="user-menu">
                    <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:block text-sm max-w-[100px] truncate">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">{user.role}</span>
                  </div>
                  {user.role === "user" && (
                    <>
                      <DropdownMenuItem onClick={() => setLocation("/orders")}><Package className="w-4 h-4 mr-2" />{t("orders")}</DropdownMenuItem>
                    </>
                  )}
                  {user.role === "seller" && (
                    <DropdownMenuItem onClick={() => setLocation("/seller")}><LayoutDashboard className="w-4 h-4 mr-2" />{t("sellerDashboard")}</DropdownMenuItem>
                  )}
                  {user.role === "admin" && (
                    <DropdownMenuItem onClick={() => setLocation("/admin")}><LayoutDashboard className="w-4 h-4 mr-2" />{t("adminDashboard")}</DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />{t("logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setLocation("/login")} data-testid="login-button">{t("login")}</Button>
                <Button size="sm" onClick={() => setLocation("/register")} data-testid="register-button">{t("register")}</Button>
              </div>
            )}

            {/* Mobile menu */}
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-card/98 px-4 py-3 space-y-1">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md text-sm font-medium text-foreground/80 hover:text-primary hover:bg-accent transition-colors">
              {l.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-border flex items-center gap-2 flex-wrap">
            {LANGUAGES.map((l) => (
              <button key={l.code} onClick={() => { setLang(l.code as Lang); setMobileOpen(false); }}
                className={`text-xs px-2 py-1 rounded-md transition-colors ${lang === l.code ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                {l.native}
              </button>
            ))}
          </div>
          {!user && (
            <div className="pt-2 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { setLocation("/login"); setMobileOpen(false); }}>{t("login")}</Button>
              <Button size="sm" className="flex-1" onClick={() => { setLocation("/register"); setMobileOpen(false); }}>{t("register")}</Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
