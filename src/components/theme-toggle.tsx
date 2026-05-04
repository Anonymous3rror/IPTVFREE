import { Moon, Sun, Smartphone } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-full border border-border">
      <Button
        variant="ghost"
        size="icon-xs"
        className={theme === "light" ? "bg-background shadow-sm" : ""}
        onClick={() => setTheme("light")}
        aria-label="Light mode"
      >
        <Sun className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        className={theme === "system" ? "bg-background shadow-sm" : ""}
        onClick={() => setTheme("system")}
        aria-label="System mode"
      >
        <Smartphone className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        className={theme === "dark" ? "bg-background shadow-sm" : ""}
        onClick={() => setTheme("dark")}
        aria-label="Dark mode"
      >
        <Moon className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}
