import Link from "next/link"
import Wrapper from "./wrapper"
import { Button } from "./ui/button"

export default function Nav() {
  const navLinks = [
    { name: "sign in", href: "/auth/signin" },
    { name: "log out", href: "/auth/signout" }
  ]

  return (
    <Wrapper>
      <nav className="flex items-center justify-between py-4">
        <h1 className="text-xl font-bold">name</h1>
        <div className="flex gap-4">
          {navLinks.map(link => (
            <Button key={link.href} asChild>
              <Link href={link.href}>{link.name}</Link>
            </Button>
          ))}
        </div>
      </nav>
    </Wrapper>
  )
}
